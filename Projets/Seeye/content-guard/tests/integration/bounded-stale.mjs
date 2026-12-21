// Isolated fault-injection extension runs the production content bundle. This is
// explicitly a content lifecycle test, not a substitute native isolation test.
import {chromium} from 'playwright';
import {mkdir,copyFile,writeFile,readFile,rm} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {startFixtures} from '../../scripts/fixtures.mjs';
const tag=`bounded-stale-${Date.now()}`,folder=resolve('work',tag),profile=resolve('work',tag+'-profile');await mkdir(folder,{recursive:true});
await copyFile('dist/extension/content.js',folder+'/content.js');
const bytes=await readFile('tests/fixtures/images/allow.png'),hash=createHash('sha256').update(bytes).digest('hex');
await writeFile(folder+'/manifest.json',JSON.stringify({manifest_version:3,name:'Bounded stale reply regression',version:'1.0',background:{service_worker:'background.js'},content_scripts:[{matches:['http://127.0.0.1/*'],js:['content.js'],run_at:'document_start'}]}));
await writeFile(folder+'/background.js',`
let state={state:'ACTIVE',epoch:1};globalThis.jobs=[];
chrome.runtime.onMessage.addListener((m,s,reply)=>{if(m.type==='STATUS')reply(state);if(m.type==='CLASSIFY_BOUND'){jobs.push({m,reply});return true;}if(m.type==='CANCEL')reply({ok:true});});
globalThis.change=async(s,e)=>{state={state:s,epoch:e};for(const t of await chrome.tabs.query({}))await chrome.tabs.sendMessage(t.id,{type:'STATE',...state}).catch(()=>{});};
globalThis.answer=(i,bad=false)=>{const {m,reply}=jobs[i];reply({status:'allow',simulation:true,mime:'image/png',display_bytes:bad?'AAAA':${JSON.stringify(bytes.toString('base64'))},identity:{sha256:${JSON.stringify(hash)},document:m.document,generation:m.generation,epoch:m.epoch,model:'simulated-colors-1',model_digest:'simulated-colors-1',preprocessing:'rgb256-center224-jpeg75-bgr-means-v1',policy:'policy-2.3-score-only-abstain-v1'}});};
globalThis.unavailable=i=>jobs[i].reply({status:'error',reason:'native_unavailable'});`);
const server=await startFixtures();let context;const report={tag,checks:[],passed:false,error:null,renderer_busy_ms_per_frame:process.argv.includes('--load')?20:0};
try{
 context=await chromium.launchPersistentContext(profile,{executablePath:resolve('work/browser-stable/chrome-win64/chrome.exe'),channel:'chromium',headless:true,chromiumSandbox:true,args:[`--disable-extensions-except=${folder}`,`--load-extension=${folder}`]});
 const worker=context.serviceWorkers()[0]||await context.waitForEvent('serviceworker'),page=await context.newPage();await page.goto('http://127.0.0.1:8765/bounded');
 if(report.renderer_busy_ms_per_frame)await page.evaluate(()=>{function load(){const end=performance.now()+20;while(performance.now()<end){}requestAnimationFrame(load)}load()});
 async function job(after=-1){for(let n=0;n<200;n++){const i=await worker.evaluate(after=>jobs.findIndex((j,i)=>i>after&&j.m.asset==='allow'),after);if(i>=0)return i;await page.waitForTimeout(20);}throw Error('No request');}
 let i=await job();await worker.evaluate(()=>change('PAUSED',2));await page.waitForFunction(()=>document.querySelector('#probe').dataset.state==='paused');
 await worker.evaluate(i=>answer(i),i);await page.waitForTimeout(100);assert.equal(await page.locator('img').count(),0);report.checks.push('late allow after pause rejected');
 await worker.evaluate(()=>change('ACTIVE',2));let next=await job(i);i=next;
 await page.locator('#replace').click();await worker.evaluate(i=>answer(i),i);await page.waitForTimeout(100);assert.equal(await page.locator('img').count(),0);report.checks.push('obsolete source generation rejected');
 await page.locator('#replace').click();next=await job(i);i=next;await worker.evaluate(i=>answer(i,true),i);
 await page.waitForFunction(()=>document.querySelector('#probe').dataset.state==='error');assert.equal(await page.locator('img').count(),0);report.checks.push('corrupt display bytes rejected');
 await page.locator('#revision').click();next=await job(i);i=next;await worker.evaluate(i=>answer(i),i);
 await page.waitForFunction(()=>document.querySelector('#probe').dataset.state==='allow');assert.match(await page.locator('#probe img').getAttribute('src'),/^blob:/);report.checks.push('fresh bound bytes display');
 await page.screenshot({path:folder+'/fresh.png'});
 await page.locator('#revision').click();next=await job(i);i=next;await worker.evaluate(i=>unavailable(i),i);
 await page.waitForFunction(()=>document.querySelector('#probe').dataset.state==='error');assert.equal(await page.locator('img').count(),0);report.checks.push('unavailable worker stays empty');
 await worker.evaluate(()=>change('PAUSED',3));await page.waitForFunction(()=>document.querySelector('#probe').dataset.state==='paused');
 await worker.evaluate(()=>change('ACTIVE',2));await page.waitForTimeout(100);assert.equal(await page.locator('img').count(),0);report.checks.push('regressive privacy epoch rejected');
 await page.screenshot({path:folder+'/paused.png'});
 const pixels=file=>Number(execFileSync(resolve('.venv/Scripts/python.exe'),['-c',"from PIL import Image;import sys;im=Image.open(sys.argv[1]).convert('RGB');print(sum(n for n,(r,g,b) in im.getcolors(im.width*im.height) if (r,g,b)==(48,112,207)))",file],{encoding:'utf8',windowsHide:true}));
 report.rendered_blue_pixels={fresh:pixels(folder+'/fresh.png'),paused:pixels(folder+'/paused.png')};
 assert.ok(report.rendered_blue_pixels.fresh>1000);assert.equal(report.rendered_blue_pixels.paused,0);report.passed=true;
}catch(e){report.error=String(e);throw e;}finally{
 await context?.close();await new Promise(r=>server.close(r));if(dirname(profile)!==resolve('work'))throw Error('profile escape');await rm(profile,{recursive:true,force:true,maxRetries:3});
 await writeFile(`docs/milestone2.4/${tag}.json`,JSON.stringify(report,null,2));console.log(JSON.stringify(report));
}

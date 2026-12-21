// Test the production content bundle with deterministic delayed/cancelled messages.
// No classifier or native-host substitution in the normal lab.
import {chromium} from 'playwright';
import {mkdir,copyFile,writeFile,rm} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {startFixtures} from '../../scripts/fixtures.mjs';
const folder=resolve('work/content-guard-test');await mkdir(folder,{recursive:true});
for(const f of ['content.js','conceal.css'])await copyFile(`dist/extension/${f}`,`${folder}/${f}`);
await writeFile(`${folder}/manifest.json`,JSON.stringify({manifest_version:3,name:'Seeye deterministic content regression',version:'1.0',background:{service_worker:'background.js'},content_scripts:[{matches:['http://127.0.0.1/*'],js:['content.js'],css:['conceal.css'],run_at:'document_start'}]}));
await writeFile(`${folder}/background.js`,"let release;chrome.runtime.onMessage.addListener((m,s,reply)=>{if(m.type==='STATUS'){release=()=>reply({state:'ACTIVE',epoch:1});return true;}if(m.type==='CLASSIFY')reply({status:'privacy-paused',reason:'cancelled'});});globalThis.releaseStatus=()=>release();globalThis.broadcast=async(state,epoch)=>{for(const t of await chrome.tabs.query({}))await chrome.tabs.sendMessage(t.id,{type:'STATE',state,epoch}).catch(()=>{});};");
const server=await startFixtures();const profile=resolve('work/content-guard-test-profile');let context;
try{
 context=await chromium.launchPersistentContext(profile,{executablePath:resolve('work/browser-stable/chrome-win64/chrome.exe'),channel:'chromium',headless:true,chromiumSandbox:true,args:[`--disable-extensions-except=${folder}`,`--load-extension=${folder}`],viewport:{width:480,height:400}});
 const worker=context.serviceWorkers()[0]||await context.waitForEvent('serviceworker');const page=await context.newPage();await page.goto('http://127.0.0.1:8765/exposure');
 await page.waitForFunction(()=>document.querySelector('#probe').dataset.seeyeReason==='privacy_state_pending');
 const shots=[];async function snap(name,visible){const path=`work/${name}.png`;await page.screenshot({path});const pixels=Number(execFileSync(resolve('.venv/Scripts/python.exe'),['-c',"from PIL import Image;import sys;im=Image.open(sys.argv[1]).convert('RGB');print(sum(n for n,c in im.getcolors(im.width*im.height) if c==(222,51,51)))",path],{encoding:'utf8',windowsHide:true}));assert.equal(pixels>1000,visible,name);shots.push({name,red_pixels:pixels,expected_visible:visible});}
 await snap('guard-unknown',false);
 await worker.evaluate(()=>globalThis.releaseStatus());await page.waitForFunction(()=>document.querySelector('#probe').dataset.seeyeState==='uncertain');await snap('guard-cancelled-active',false);
 await worker.evaluate(()=>globalThis.broadcast('PAUSED',2));await page.waitForFunction(()=>document.querySelector('#probe').dataset.seeyeState==='privacy-paused');await snap('guard-confirmed-pause',true);
 await worker.evaluate(()=>globalThis.broadcast('ACTIVE',1));await page.waitForTimeout(100);assert.equal(await page.locator('#probe').getAttribute('data-seeye-state'),'privacy-paused');
 await worker.evaluate(()=>globalThis.broadcast('ACTIVE',2));await page.waitForFunction(()=>document.querySelector('#probe').dataset.seeyeState==='uncertain');
 await worker.evaluate(()=>globalThis.broadcast('PAUSED',2));await page.waitForTimeout(100);await snap('guard-stale-pause',false);
 await writeFile('docs/milestone2.2/content-guard-regression.json',JSON.stringify({checks:5,shots},null,2));console.log('PASS 5 deterministic privacy/content regression checks');
}finally{await context?.close();await new Promise(r=>server.close(r));if(dirname(profile)!==resolve('work'))throw Error('profile escape');await rm(profile,{recursive:true,force:true,maxRetries:3});}

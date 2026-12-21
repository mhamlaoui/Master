import {launchLab} from './browser-harness.mjs';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const tag=process.argv[2]||'baseline';if(!/^[a-z0-9-]+$/.test(tag))throw Error('invalid tag');
const out=`work/exposure-${tag}`;await mkdir(out);
const lab=await launchLab();const panel=await lab.context.newPage();const page=await lab.context.newPage();
const cdp=await lab.context.newCDPSession(page);const frames=[];const jobs=[];const cases=[];const setupFailures=[];const cacheHits=[];let current=null;
cdp.on('Page.screencastFrame',e=>{void cdp.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(()=>{});if(current&&frames.length<12000){const name=`frame-${String(frames.length).padStart(5,'0')}.png`;frames.push({case:current.name,file:name,timestamp:e.metadata.timestamp,received_ms:Date.now()});jobs.push(writeFile(`${out}/${name}`,Buffer.from(e.data,'base64')));}});
const status=()=>panel.evaluate(()=>chrome.runtime.sendMessage({type:'STATUS'}));
async function until(fn,ms=15000){const end=Date.now()+ms;while(Date.now()<end){if(await fn())return;await page.waitForTimeout(20);}throw Error('deadline');}
async function run(name,action,expected='concealed',duration=1000){console.log(name);current={name,expected,start_ms:Date.now()};cases.push(current);await action();await page.waitForTimeout(duration);current.end_ms=Date.now();current.dom=await page.evaluate(()=>[...document.images].map(x=>({source:x.currentSrc,state:x.dataset.seeyeState,visibility:getComputedStyle(x).visibility})));current.status=await status();current=null;}
async function blue(url){await page.goto(url+'blue=1');await until(async()=>['allow','error','uncertain'].includes(await page.locator('#probe').getAttribute('data-seeye-state')));if(await page.locator('#probe').getAttribute('data-seeye-state')!=='allow'){setupFailures.push({url,dom:await page.locator('#probe').evaluate(x=>({...x.dataset})),status:await status()});await page.locator('#probe').evaluate(x=>x.src='/images/allow.jpg');await until(async()=>await page.locator('#probe').getAttribute('data-seeye-state')==='allow');}}
const cfg='target/debug/native-config.json';const original=await readFile(cfg,'utf8');
try{
 await panel.goto(`chrome-extension://${lab.id}/popup.html`);await panel.waitForFunction(()=>document.querySelector('#bridge').textContent.includes('connected'));
 await cdp.send('Network.enable');cdp.on('Network.requestServedFromCache',e=>cacheHits.push({requestId:e.requestId,case:current?.name||'setup'}));await cdp.send('Page.enable');await cdp.send('Page.startScreencast',{format:'png',everyNthFrame:1});
 await page.goto('http://127.0.0.1:8765/exposure');
 await run('intentional-initial-pause',async()=>{},'visible');
 await panel.locator('#toggle').click();await until(async()=>(await status()).state==='ACTIVE');await page.waitForTimeout(300);
 for(const load of [false,true])for(let rep=0;rep<3;rep++){
  const suffix=`${load?'load':'idle'}-${rep}`;const url=`http://127.0.0.1:8765/exposure?${load?'load=1&':''}`;
  await page.goto('about:blank');
  await run(`initial-${suffix}`,()=>page.goto(url));
  await run(`cached-navigation-${suffix}`,()=>page.reload());
  await blue(url);
  await run(`src-${suffix}`,()=>page.locator('#probe').evaluate(x=>x.src='/images/restricted.png'));
  await blue(url);
  await run(`srcset-${suffix}`,()=>page.locator('#probe').evaluate(x=>x.srcset='/images/restricted.png 1x'));
  await blue(url);
  await run(`replacement-${suffix}`,()=>page.locator('#probe').evaluate(x=>{const n=new Image();n.id='probe';n.src='/images/restricted.png';x.replaceWith(n);}));
  await page.goto(url+'lazy=1');await run(`lazy-scroll-${suffix}`,()=>page.evaluate(()=>scrollTo(0,2350)));
 }
 await panel.locator('#toggle').click();await page.goto('http://127.0.0.1:8765/exposure');
 await run('intentional-manual-pause',async()=>{},'visible');
 await panel.locator('#toggle').click();await until(async()=>(await status()).state==='ACTIVE');await run('resume-after-active',async()=>{},'concealed');
 await panel.locator('#toggle').click();await writeFile(cfg,JSON.stringify({...JSON.parse(original),mode:'real',runtime:'C:\\nonexistent-seeye-fixture-runtime'}));
 await panel.evaluate(()=>chrome.runtime.sendMessage({type:'HEALTH'}));
 await panel.locator('#toggle').click();await until(async()=>(await status()).state==='ACTIVE');await page.waitForTimeout(500);
 await run('worker-unavailable',()=>page.reload());
 await panel.locator('#toggle').click();
 await cdp.send('Page.stopScreencast');await Promise.all(jobs);
 const evidence={browser:lab.context.browser()?.version(),method:'CDP compositor screencast PNG everyNthFrame=1; test tab only; not physical scanout proof',load:'20ms renderer main-thread busy loop per animation frame',cases,frames,setupFailures,cacheHits};
 await writeFile(`${out}/evidence.json`,JSON.stringify(evidence,null,2));console.log('Recorded',frames.length,'frames',cases.length,'cases',out);
}catch(e){console.log('failed',await status(),await page.evaluate(()=>[...document.images].map(x=>({src:x.src,state:x.dataset.seeyeState,reason:x.dataset.seeyeReason}))));await Promise.all(jobs);await writeFile(`${out}/evidence.json`,JSON.stringify({browser:lab.context.browser()?.version(),method:'CDP PNG; incomplete run',load:'20ms/rAF',cases:cases.filter(x=>x.end_ms),frames,setupFailures,cacheHits,error:String(e)},null,2));throw e;}finally{await writeFile(cfg,original);await lab.cleanup();}

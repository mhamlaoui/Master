import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {launchLab} from '../../scripts/browser-harness.mjs';
const mode=process.argv.includes('--real')?'real':'mock';
const tag=`bounded-${mode}-${Date.now()}`, folder=`work/${tag}`;
await mkdir(folder,{recursive:true});await mkdir('docs/milestone2.4',{recursive:true});
const overrides=new Map(), lab=await launchLab(true,mode,overrides);
const report={tag,mode,checks:[],cases:[],frames:[],metrics:[],error:null,cleanup:false};
let page,panel,cdp,caseName='setup',pending=[];
const until=async(fn,timeout=45000)=>{const end=performance.now()+timeout;while(performance.now()<end){if(await fn())return;await new Promise(r=>setTimeout(r,25));}throw Error('bounded condition deadline');};
try {
 panel=await lab.context.newPage();await panel.goto(`chrome-extension://${lab.id}/popup.html`);
 await until(async()=> (await panel.evaluate(()=>chrome.runtime.sendMessage({type:'STATUS'}))).simulation===(mode==='mock'));
 const state=()=>panel.evaluate(()=>chrome.runtime.sendMessage({type:'STATUS'}));
 const command=type=>panel.evaluate(type=>chrome.runtime.sendMessage({type}),type);
 const metrics=()=>panel.evaluate(()=>chrome.runtime.sendMessage({type:'MEASUREMENTS'}));
 page=await lab.context.newPage();cdp=await lab.context.newCDPSession(page);
 await cdp.send('Page.enable');
 cdp.on('Page.screencastFrame',event=>{
  void cdp.send('Page.screencastFrameAck',{sessionId:event.sessionId}).catch(()=>{});
  if(report.frames.length>=6000)return;
  const file=`frame-${String(report.frames.length).padStart(5,'0')}.png`;
  report.frames.push({file,case:caseName,timestamp:event.metadata.timestamp,received_ms:Date.now()});
  pending.push(writeFile(`${folder}/${file}`,Buffer.from(event.data,'base64')));
 });
 await cdp.send('Page.startScreencast',{format:'png',everyNthFrame:1});
 async function marker(){await page.evaluate(()=>{let n=0;const d=document.createElement('div');d.style='position:fixed;right:0;top:0;width:16px;height:16px';document.body.append(d);function frame(){d.style.background=n++%2?'black':'white';requestAnimationFrame(frame)}frame()});}
 async function run(name,action){caseName=name;const start_ms=Date.now(),t=performance.now();await action();await page.waitForTimeout(180);report.cases.push({name,start_ms,end_ms:Date.now(),elapsed_ms:performance.now()-t});report.checks.push(name);caseName='setup';}
 const expected=mode==='mock'?'allow':'uncertain';
 const settled=()=>page.waitForFunction(expected=>document.querySelector('#probe')?.dataset.state===expected,expected,{timeout:45000});
 await run('initial-paused',async()=>{await page.goto('http://127.0.0.1:8765/bounded');await marker();await page.waitForFunction(()=>document.querySelector('#probe').dataset.state==='paused');assert.equal(await page.locator('img').count(),0);});
 await run('resume',async()=>{await command('RESUME');await settled();});
 if(mode==='mock')assert.match(await page.locator('#probe img').getAttribute('src'),/^blob:/);
 else {assert.equal(await page.locator('img').count(),0);assert.ok((await metrics()).every(m=>m.metrics?.sandbox==='windows-appcontainer-job-v1'));}
 assert.equal(await page.locator('#lazy img').count(),0);
 await run('cached-reload',async()=>{await page.reload();await marker();await settled();});
 await run('source-replacement',async()=>{await page.locator('#replace').click();await page.waitForFunction(mode=>document.querySelector('#probe').dataset.state===(mode==='mock'?'restricted':'uncertain'),mode);assert.equal(await page.locator('#probe img').count(),0);});
 await run('dom-replacement',async()=>{await page.locator('#swap').click();await settled();});
 await run('same-source-invalidation',async()=>{const count=(await metrics()).length;await page.locator('#revision').click();await settled();await until(async()=>(await metrics()).length>count);});
 await run('lazy-scroll',async()=>{await page.locator('#lazy').scrollIntoViewIfNeeded();await page.waitForFunction(expected=>document.querySelector('#lazy').dataset.state===expected,expected);});
 await page.evaluate(()=>scrollTo(0,0));
 await run('changed-bytes-same-url',async()=>{
  overrides.set('/images/allow.png',await readFile('tests/fixtures/images/restricted.png'));
  await page.locator('#revision').click();await page.waitForFunction(()=>document.querySelector('#probe').dataset.state==='error');
  assert.match(await page.locator('#probe output').textContent(),/identity_mismatch/);assert.equal(await page.locator('#probe img').count(),0);overrides.clear();
 });
 await run('restore-owned-bytes',async()=>{await page.locator('#revision').click();await settled();});
 await run('navigation',async()=>{await page.goto('http://127.0.0.1:8765/bounded?navigation=1');await marker();await settled();});
 await run('pause-clears-display',async()=>{
  const last=(await metrics()).at(-1),pid=last?.metrics?.pid;await command('PAUSE');
  await page.waitForFunction(()=>document.querySelector('#probe').dataset.state==='paused');assert.equal(await page.locator('img').count(),0);
  if(pid)await until(()=>{try{process.kill(pid,0);return false}catch{return true}},10000);
  const before=await state();await page.locator('#swap').click();await page.waitForTimeout(250);const after=await state();
  assert.equal(after.acquisitions,before.acquisitions);assert.equal(after.submissions,before.submissions);
 });
 await run('resume-again',async()=>{await command('RESUME');await settled();});
 await run('cancel-obsolete-source',async()=>{
  const before=await state();await page.locator('#probe').evaluate(el=>el.dataset.asset='timeout');
  await until(async()=>(await state()).submissions>before.submissions);
  await page.locator('#probe').evaluate(el=>el.dataset.asset='allow');await settled();
 });
 await run('pause-inflight',async()=>{
  const before=await state();await page.locator('#probe').evaluate(el=>el.dataset.asset='timeout');
  await until(async()=>(await state()).submissions>before.submissions);await command('PAUSE');
  await page.waitForFunction(()=>document.querySelector('#probe').dataset.state==='paused');
  await page.waitForTimeout(350);assert.equal(await page.locator('img').count(),0);
 });
 // Excluded legacy page intentionally reveals its own originals. It is outside
 // the bounded-gallery rendering windows; separately assert zero acquisition.
 const excludedBefore=await state();await page.goto('http://127.0.0.1:8765/private');await page.waitForTimeout(200);
 assert.equal((await state()).acquisitions,excludedBefore.acquisitions);report.excluded_page_no_acquisition=true;
 report.metrics=await metrics();report.final_state=await state();report.browser=lab.context.browser()?.version();
 await cdp.send('Page.stopScreencast');
}catch(error){report.error=String(error);
 report.diagnostic={state:await panel?.evaluate(()=>chrome.runtime.sendMessage({type:'STATUS'})).catch(()=>null),
  elements:await page?.evaluate(()=>[...document.querySelectorAll('[data-bound]')].map(e=>({id:e.id,state:e.dataset.state,text:e.textContent}))).catch(()=>null)};
 report.metrics=await panel?.evaluate(()=>chrome.runtime.sendMessage({type:'MEASUREMENTS'})).catch(()=>[])||[];
 throw error;
}finally{
 await Promise.all(pending);await lab.cleanup();report.cleanup=true;
 await writeFile(`${folder}/evidence.json`,JSON.stringify(report,null,2));
 await writeFile(`docs/milestone2.4/${tag}.json`,JSON.stringify({...report,frames:report.frames.length,raw:folder},null,2));
 console.log(JSON.stringify({tag,checks:report.checks.length,error:report.error,frames:report.frames.length,cleanup:report.cleanup}));
}

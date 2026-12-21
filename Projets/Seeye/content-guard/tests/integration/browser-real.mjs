import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { launchLab } from '../../scripts/browser-harness.mjs';
const lab=await launchLab(true,'real');
const checks=[];
async function until(check,timeout=45000){const end=performance.now()+timeout;while(performance.now()<end){if(await check())return;await new Promise(r=>setTimeout(r,20));}throw new Error('Explicit condition deadline');}
let panel,page;
try {
  panel=await lab.context.newPage();await panel.setViewportSize({width:360,height:650});
  await panel.goto(`chrome-extension://${lab.id}/popup.html`);
  await panel.waitForFunction(()=>document.querySelector('#mode').textContent==='Real local inference');
  page=await lab.context.newPage();await page.goto('http://127.0.0.1:8765');
  const state=()=>panel.evaluate(()=>chrome.runtime.sendMessage({type:'STATUS'}));
  const metrics=()=>panel.evaluate(()=>chrome.runtime.sendMessage({type:'MEASUREMENTS'}));
  const waitImage=()=>page.waitForFunction(()=>document.querySelector('#allow').dataset.seeyeReason==='model_content_signal',{},{timeout:45000});
  await panel.locator('#toggle').click();await waitImage();
  await page.waitForFunction(()=>[...document.images].every(i=>i.dataset.seeyeReason==='model_content_signal'));
  assert.match(await page.locator('.notice').textContent(),/accuracy unvalidated/);checks.push('real model labeled in browser and status panel');
  assert.equal((await metrics())[0].cold,true);assert.equal((await metrics())[1].cold,false);checks.push('cold and warm inference through persistent native host');
  for(let i=0;i<20;i++){
    const count=(await metrics()).length;
    await page.locator('#allow').evaluate((x,i)=>x.src=i%2?'/images/allow.png':'/images/allow.jpg',i);
    await until(async ()=>(await metrics()).length>count);
    await waitImage();
  }
  const steady=await metrics();
  assert.ok(steady.every(r=>r.metrics?.sandbox==='windows-appcontainer-job-v1'));checks.push('20 timed warm requests without browser polling in recorded pipeline timing');
  const workerPid=steady.at(-1).metrics.pid;assert.ok(Number.isSafeInteger(workerPid)&&workerPid>0);
  process.kill(workerPid);
  await page.locator('#allow').evaluate(x=>x.src='/images/restricted.png');
  await page.waitForFunction(()=>document.querySelector('#allow').dataset.seeyeState==='error');
  await page.locator('#allow').evaluate(x=>x.src='/images/allow.png');await waitImage();checks.push('worker crash reports error then clean restart succeeds');
  const races=[];
  for(let i=0;i<3;i++){
    await panel.locator('#toggle').click();
    const before=await state();await panel.locator('#toggle').click();
    await until(async ()=>(await state()).worker==='starting');
    assert.equal((await state()).acquisitions,before.acquisitions);
    const t=performance.now();await panel.locator('#toggle').click();
    const pauseClickMs=performance.now()-t;
    const paused=await state();const count=(await metrics()).length;
    await page.locator('#add').click();await new Promise(r=>setTimeout(r,400));
    const after=await state();assert.equal(after.acquisitions,paused.acquisitions);assert.equal(after.submissions,paused.submissions);
    assert.equal((await metrics()).length,count);
    races.push({automation_pause_click_ms:pauseClickMs,acquisitions_after_gate:after.acquisitions-paused.acquisitions,submissions_after_gate:after.submissions-paused.submissions,late_results_accepted:(await metrics()).length-count});
    if(i<2){await panel.locator('#toggle').click();await waitImage();}
  }
  checks.push('three cold-start pause races: zero post-gate acquisition/submission or accepted late results');
  const beforePrivate=await state();await page.goto('http://127.0.0.1:8765/private');
  await panel.locator('#toggle').click();await panel.waitForFunction(()=>document.querySelector('#state').textContent==='Fixture inspection active');
  assert.equal((await state()).acquisitions,beforePrivate.acquisitions);checks.push('private fixture remains excluded in real mode');
  await page.goto('http://127.0.0.1:8765');await waitImage();
  await page.waitForFunction(()=>[...document.images].every(i=>i.dataset.seeyeReason==='model_content_signal'));
  await page.screenshot({path:'work/real-fixture-lab.png',fullPage:true});await panel.screenshot({path:'work/real-status-panel.png'});
  await writeFile('docs/real-browser-results.json',JSON.stringify({browser:lab.context.browser()?.version(),checks,steady_samples:steady,pause_races:races,accuracy_validated:false},null,2));
  console.log(`PASS ${checks.length} real-browser checks; ${steady.length} pipeline timing records.`);
}catch(error){
  console.log('Diagnostic state',await panel?.evaluate(()=>chrome.runtime.sendMessage({type:'STATUS'})));
  console.log('Diagnostic measurements', (await panel?.evaluate(()=>chrome.runtime.sendMessage({type:'MEASUREMENTS'})))?.slice(-3));
  console.log('Fixture states',await page?.evaluate(()=>[...document.images].map(i=>({id:i.id,state:i.dataset.seeyeState,reason:i.dataset.seeyeReason}))));
  throw error;
}finally{await lab.cleanup();}

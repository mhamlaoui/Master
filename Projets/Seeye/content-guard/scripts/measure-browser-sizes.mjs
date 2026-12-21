import {launchLab} from './browser-harness.mjs';
import {writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const lab=await launchLab(true,'real');const rows=[];
try{
 const panel=await lab.context.newPage();await panel.goto(`chrome-extension://${lab.id}/popup.html`);await panel.waitForFunction(()=>document.querySelector('#mode').textContent==='Real local inference');
 const page=await lab.context.newPage();await page.goto('http://127.0.0.1:8765/exposure?blue=1');await panel.locator('#toggle').click();
 const metrics=()=>panel.evaluate(()=>chrome.runtime.sendMessage({type:'MEASUREMENTS'}));
 async function until(fn){const end=Date.now()+45000;while(Date.now()<end){if(await fn())return;await page.waitForTimeout(20);}throw Error('deadline');}
 await until(async()=>(await metrics()).length>0);
 for(let i=0;i<30;i++){
  const name=['perfsmall','perfmedium','perflarge'][i%3];const count=(await metrics()).length;const start=performance.now();
  await page.locator('#probe').evaluate((x,name)=>x.src=`/images/${name}.jpg`,name);
  await until(async()=>(await metrics()).length>count);
  const r=(await metrics()).at(-1);assert.equal(r.status,'allow');rows.push({input:name,automation_observed_ms:performance.now()-start,...r});
 }
 const before=await panel.evaluate(()=>chrome.runtime.sendMessage({type:'STATUS'}));await panel.locator('#toggle').click();await page.waitForTimeout(200);const after=await panel.evaluate(()=>chrome.runtime.sendMessage({type:'STATUS'}));assert.equal(after.acquisitions,before.acquisitions);
 await writeFile('docs/milestone2.2/browser-sizes.json',JSON.stringify({browser:lab.context.browser()?.version(),note:'30 warm samples; actual extension pipeline separated from automation polling. One licensed art image at three sizes; no accuracy claim.',rows},null,2));console.log('PASS 30 warm browser size samples');
}finally{await lab.cleanup();}

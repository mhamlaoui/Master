import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {launchLab} from './browser-harness.mjs';
const count=Number(process.argv[2]||30), output=process.argv[3]||'browser-restarts.json';
const lab=await launchLab(true,'real');const rows=[];
try{
 const panel=await lab.context.newPage();await panel.goto(`chrome-extension://${lab.id}/popup.html`);
 await panel.waitForFunction(()=>document.querySelector('#mode').textContent==='Real local inference');
 const page=await lab.context.newPage();await page.goto('http://127.0.0.1:8765');
 const send=m=>panel.evaluate(m=>chrome.runtime.sendMessage(m),m);
 for(let i=0;i<count;i++){
  const before=(await send({type:'MEASUREMENTS'})).length;const t=performance.now();
  await send({type:'RESUME'});
  let result={},error=null;
  try{
   const deadline=performance.now()+40000;let records=[];
   while(performance.now()<deadline){records=await send({type:'MEASUREMENTS'});if(records.length>before)break;await new Promise(r=>setTimeout(r,50));}
   result=records[before]||{};
   assert.ok(result.metrics,'No classification record before deadline');
   assert.equal(result.cold,true);assert.equal(result.status,'allow');
  }catch(e){error=e.message.split('\n')[0];}
  const end=performance.now();await send({type:'PAUSE'});
  const pid=result.metrics?.pid;let exited=pid?false:null;const until=performance.now()+3000;
  while(pid&&performance.now()<until){try{process.kill(pid,0);}catch{exited=true;break;}await new Promise(r=>setTimeout(r,20));}
  const paused=await send({type:'STATUS'});
  await page.locator('#add').click();await new Promise(r=>setTimeout(r,100));
  const after=await send({type:'STATUS'});
  const row={index:i,elapsed_with_5s_grace_ms:end-t,result,error,worker_exited:exited,post_pause_acquisitions:after.acquisitions-paused.acquisitions,post_pause_submissions:after.submissions-paused.submissions};rows.push(row);
  // Remove added fixtures while paused, preserving the four original images.
  await page.evaluate(()=>[...document.images].filter(x=>!x.id).forEach(x=>x.closest('figure').remove()));
  await writeFile(`docs/${output}`,JSON.stringify({browser:lab.context.browser().version(),rows},null,2));
  console.log(JSON.stringify({n:i+1,error,exited,ms:Math.round(end-t)}));
  // Ring-buffer length cannot be used as a cursor once full; this run is bounded to 30 x 4.
 }
}finally{await lab.cleanup();}
if(rows.some(x=>x.error||!x.worker_exited||x.post_pause_acquisitions||x.post_pause_submissions))process.exitCode=1;

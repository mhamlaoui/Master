import assert from 'node:assert/strict';
import {launchLab} from './browser-harness.mjs';
import {writeFile,mkdir} from 'node:fs/promises';
const headed=process.argv.includes('--headed');const lab=await launchLab(!headed);
try {
 const fixture=await lab.context.newPage();await fixture.goto('http://127.0.0.1:8765/exposure');
 const page=await lab.context.newPage();
 await page.goto('chrome://version'); const version=await page.locator('body').innerText();
 await page.goto('chrome://sandbox'); await page.waitForTimeout(2000);
 const sandbox=await page.locator('body').innerText();
 await mkdir('docs/milestone2.2',{recursive:true});
 assert.ok(!version.includes('--no-sandbox'));
 const policies=JSON.parse(sandbox.slice(sandbox.indexOf('policies: ')+10));
 const renderers=policies.filter(p=>p.tag==='renderer!kRenderer');
 assert.ok(renderers.length>0);assert.ok(renderers.every(p=>p.lockdownLevel==='Lockdown'&&p.jobLevel==='Lockdown'&&p.desiredIntegrityLevel==='S-1-16-0 Untrusted'&&p.platformMitigations));
 await writeFile(`docs/milestone2.2/browser-sandbox-${headed?'headed':'headless'}.json`,JSON.stringify({version,sandbox,checks:{no_no_sandbox_flag:true,renderer_count:renderers.length,all_renderer_lockdown_untrusted:true},policies},null,2));
 console.log('PASS sandbox',headed?'headed':'headless','renderers',renderers.length);
} finally {await lab.cleanup();}

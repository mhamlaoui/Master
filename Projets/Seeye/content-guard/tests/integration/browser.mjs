import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { launchLab } from '../../scripts/browser-harness.mjs';

const lab = await launchLab();
const checks = [], latencies = [];
const start = Date.now();
const { context, id } = lab;
const popup = await context.newPage();
async function state() { return popup.evaluate(() => chrome.runtime.sendMessage({ type: 'STATUS' })); }
async function waitFor(page, selector, status) { await page.waitForFunction(({selector,status}) => document.querySelector(selector)?.dataset.seeyeState === status, {selector,status}, {timeout:15000}); }
async function check(name, fn) { await fn(); checks.push(name); console.log(`PASS ${name}`); }
try {
  await popup.goto(`chrome-extension://${id}/popup.html`);
  await check('actual browser native messaging', async () => {
    await popup.waitForFunction(() => document.querySelector('#bridge').textContent.includes('connected'));
    assert.equal((await state()).bridge, 'connected');
  });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:8765');
  await check('initial privacy pause acquires nothing', async () => {
    await waitFor(page,'#allow','privacy-paused'); assert.equal((await state()).acquisitions,0);
  });
  await popup.locator('#toggle').click();
  await check('allow restricted uncertain timeout via real native framing', async () => {
    for (const [selector,status] of [['#allow','allow'],['#restricted','restricted'],['#uncertain','uncertain'],['#timeout','uncertain']]) await waitFor(page,selector,status);
    assert.equal(await page.locator('#timeout').getAttribute('data-seeye-reason'),'timeout');
    assert.equal(await page.locator('#restricted').evaluate(x => getComputedStyle(x).visibility),'hidden');
    assert.equal(await page.locator('#allow').evaluate(x => getComputedStyle(x).visibility),'visible');
  });
  await check('native policy blocks domain and ignores secrets', async () => {
    const result = await popup.evaluate(async () => {
      return await new Promise((resolve,reject) => {
        const p = chrome.runtime.connectNative('org.seeye.fixture');
        p.onMessage.addListener(r => {p.disconnect();resolve(r);});
        p.onDisconnect.addListener(() => { if(chrome.runtime.lastError) reject(new Error(chrome.runtime.lastError.message)); });
        p.postMessage({version:1,id:'policy-check',generation:0,epoch:0,model_version:'simulated-colors-1',policy_version:'fixture-policy-1',op:'policy',url:'https://adult:secret@sub.blocked.example/?q=secret'});
      });
    });
    assert.equal(result.status,'restricted'); assert.equal(result.url_risk,0);
  });
  await check('dynamic JPEG and changed source invalidate decisions', async () => {
    await page.locator('#add').click(); await waitFor(page,'figure:last-child img','allow');
    await page.locator('#swap').click(); await waitFor(page,'#allow','restricted');
  });
  await check('malformed and oversized inputs remain concealed', async () => {
    await page.locator('#allow').evaluate(x => x.src='/images/invalid.png'); await waitFor(page,'#allow','error');
    await page.locator('#allow').evaluate(x => x.src='/images/large.png'); await waitFor(page,'#allow','error');
    assert.equal(await page.locator('#allow').getAttribute('data-seeye-reason'),'encoded_limit');
  });
  await check('pause cancels in-flight work and rejects late results', async () => {
    const before = await state();
    await page.locator('#allow').evaluate(x => x.src='/images/timeout.png');
    await waitFor(page,'#allow','pending');
    await popup.waitForFunction(async count => (await chrome.runtime.sendMessage({type:'STATUS'})).submissions > count, before.submissions);
    await popup.locator('#toggle').click();
    await waitFor(page,'#allow','privacy-paused'); const paused = await state();
    await page.locator('#add').click();
    await new Promise(r => setTimeout(r,2300));
    assert.equal((await state()).submissions,paused.submissions); assert.equal((await state()).acquisitions,paused.acquisitions);
    await waitFor(page,'#allow','privacy-paused');
  });
  await check('DNR domain blocking remains active while paused', async () => {
    const blocked = await context.newPage();
    await assert.rejects(blocked.goto('https://sub.blocked.example'), /ERR_BLOCKED_BY_CLIENT/);
    await blocked.close();
    const allowed = await context.newPage();
    await context.route('https://allowed.blocked.example/**',route => route.fulfill({body:'Allowed fixture domain exception'}));
    await allowed.goto('https://allowed.blocked.example/'); assert.match(await allowed.textContent('body'),/Allowed fixture/); await allowed.close();
  });
  await popup.locator('#toggle').click(); await popup.waitForFunction(() => document.querySelector('#state').textContent === 'Fixture inspection active');
  await page.goto('http://127.0.0.1:8765/private');
  await check('excluded page acquires nothing', async () => {
    await waitFor(page,'#allow','privacy-paused'); const before=await state(); await page.locator('#add').click();
    await new Promise(r=>setTimeout(r,250)); assert.equal((await state()).acquisitions,before.acquisitions);
  });
  await check('navigation discards pending jobs', async () => {
    await page.goto('http://127.0.0.1:8765'); await waitFor(page,'#timeout','pending');
    await page.goto('http://127.0.0.1:8765/private'); await waitFor(page,'#allow','privacy-paused');
    assert.equal((await state()).queued,0);
  });
  await page.goto('http://127.0.0.1:8765'); await waitFor(page,'#timeout','uncertain');
  await check('bounded queue overload stays uncertain', async () => {
    await page.setViewportSize({width:1280,height:4000}); await page.locator('#grid').click();
    await page.waitForFunction(() => [...document.images].some(x=>x.dataset.seeyeReason==='queue_full'));
    assert.ok((await state()).queued <= 16);
  });
  await page.goto('http://127.0.0.1:8765'); await waitFor(page,'#timeout','uncertain');
  await check('light-load fixture timing samples', async () => {
    for(let i=0;i<10;i++) {
      const t=performance.now(); await page.locator('#allow').evaluate((x,i)=>x.src=i%2?'/images/allow.png':'/images/allow.jpg',i);
      await waitFor(page,'#allow','allow'); latencies.push(performance.now()-t);
    }
  });
  await page.setViewportSize({width:1280,height:960});
  await popup.setViewportSize({width:360,height:620});
  await page.screenshot({path:'work/fixture-lab.png',fullPage:true});
  await popup.screenshot({path:'work/status-panel.png'});
  await writeFile('work/browser-results.json',JSON.stringify({browser:context.browser()?.version(),checks,elapsed_ms:Date.now()-start,light_load_roundtrip_ms:latencies,notes:'Wall time includes Playwright polling, Python process startup and native framing; simulated model only.'},null,2));
  console.log(`Passed ${checks.length} browser checks.`);
} finally { await lab.cleanup(); }

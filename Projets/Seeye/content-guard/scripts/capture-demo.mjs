import { launchLab } from './browser-harness.mjs';
const lab = await launchLab();
try {
  const panel = await lab.context.newPage();
  await panel.setViewportSize({width:360,height:620});
  await panel.goto(`chrome-extension://${lab.id}/popup.html`);
  await panel.waitForFunction(() => !document.querySelector('#toggle').disabled);
  const page = await lab.context.newPage();
  await page.setViewportSize({width:1280,height:960});
  await page.goto('http://127.0.0.1:8765');
  await panel.locator('#toggle').click();
  await page.waitForFunction(() => document.querySelector('#timeout').dataset.seeyeReason==='timeout',{},{timeout:20000});
  await page.screenshot({path:'work/fixture-lab.png',fullPage:true});
  await panel.screenshot({path:'work/status-panel.png'});
} finally { await lab.cleanup(); }

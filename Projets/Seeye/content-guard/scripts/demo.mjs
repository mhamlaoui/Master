import { launchLab } from './browser-harness.mjs';
const lab = await launchLab(false, process.argv.includes('--real') ? 'real' : 'mock');
let closing = false;
async function close() { if (closing) return; closing = true; await lab.cleanup(); process.exit(0); }
process.on('SIGINT', close); process.on('SIGTERM', close);
lab.context.on('close', close);
const page = await lab.context.newPage(); await page.goto('http://127.0.0.1:8765' + (process.argv.includes('--bounded') ? '/bounded' : ''));
const popup = await lab.context.newPage(); await popup.goto(`chrome-extension://${lab.id}/popup.html`);
console.log('Demo opened in a separate temporary Chromium profile. Close that browser or press Ctrl+C to remove the temporary native-host registration.');

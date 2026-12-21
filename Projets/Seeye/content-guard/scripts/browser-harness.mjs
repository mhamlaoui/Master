import { chromium } from 'playwright';
import { mkdir, writeFile, rm } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { startFixtures } from './fixtures.mjs';

export async function launchLab(headless = true, mode = 'mock', fixtureOverrides = new Map()) {
  if (!['mock','real'].includes(mode)) throw new Error('Unknown lab mode');
  const extension = resolve('dist/extension');
  const work = resolve('work'); await mkdir(work, { recursive: true });
  const profile = resolve('work', `profile-${Date.now()}`);
  const server = await startFixtures(8765, fixtureOverrides);
  let context, registered = false;
  const manifest = resolve('work/native-host.json');
  const receipt = resolve('work/native-registration.json');
  const registration = mode => execFileSync('powershell.exe', ['-NoProfile','-ExecutionPolicy','Bypass','-File',resolve('scripts/native-registration.ps1'),'-Mode',mode,'-ManifestPath',manifest,'-ReceiptPath',receipt], { stdio: 'pipe', windowsHide: true });
  async function cleanup() {
    await context?.close().catch(() => {});
    if (registered) { registration('remove'); registered = false; }
    await new Promise(r => server.close(r));
    // Remove only the exact dedicated profile created by this run.
    if (dirname(profile) !== work) throw new Error('Profile cleanup escaped work directory');
    await rm(profile, { recursive: true, force: true, maxRetries: 3 }).catch(() => {});
  }
  try {
    const localBrowser = resolve('work/browser-stable/chrome-win64/chrome.exe');
    if (!existsSync(localBrowser)) throw new Error('Install the pinned Stable fixture browser with scripts/install-test-browser.py');
    context = await chromium.launchPersistentContext(profile, { channel: 'chromium', headless, chromiumSandbox: true,
      executablePath: localBrowser,
      args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`], viewport: { width: 1280, height: 1000 } });
    const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
    const id = new URL(worker.url()).host;
    const origin = `chrome-extension://${id}/`;
    await writeFile(resolve('target/debug/native-config.json'), JSON.stringify({ origin, python: resolve('.venv/Scripts/python.exe'), worker: resolve('ml/worker/mock_worker.py'), mode, runtime: resolve('work/isolated-runtime') }));
    await writeFile(manifest, JSON.stringify({ name:'org.seeye.fixture',description:'Temporary Seeye fixture bridge',path:resolve('target/debug/native-bridge.exe'),type:'stdio',allowed_origins:[origin] }));
    registration('install'); registered = true;
    return { context, worker, id, cleanup, profile };
  } catch (e) { await cleanup(); throw e; }
}

import { BoundedQueue, PrivacyGate } from './pipeline';
import { assets, BOUNDED_POLICY, MODEL_DIGEST, PREPROCESSING } from './bounded-manifest';
import { MODEL, REAL_MODEL, ORIGIN, MAX_BYTES, fixtureImage, request, validResponse, type Correlation, type Result } from '../../packages/protocol';

const queue = new BoundedQueue();
let active: { tab: number; key: string; controller: AbortController } | undefined;
let bridge = 'unverified';
let model = MODEL;
let workerReady = false;
let workerPhase = 'idle';
let port: chrome.runtime.Port | undefined;
const pending = new Map<string, { token: Correlation; model: string; connection: chrome.runtime.Port; finish: (result?: any) => void }>();
const measurements: any[] = []; // Bounded timing/score metadata, no URLs or media.
let acquisitions = 0, submissions = 0;
function disconnectNative() {
  workerReady = false; workerPhase = 'idle';
  const previous = port; port = undefined; previous?.disconnect();
  for (const entry of [...pending.values()]) entry.finish();
}
const gate = new PrivacyGate(broadcast, () => { active?.controller.abort(); disconnectNative(); queue.cancel(() => true); });
function state() { return { state: gate.state, epoch: gate.epoch, bridge, worker: gate.state !== 'ACTIVE' ? 'paused' : workerPhase, simulation: model === MODEL, model, queued: queue.size, acquisitions, submissions }; }
function broadcast() {
  void chrome.tabs.query({}).then(tabs => Promise.all(tabs.filter(t => t.id !== undefined).map(t =>
    chrome.tabs.sendMessage(t.id!, { type: 'STATE', ...state() }).catch(() => {}))));
}
function native(op: string, token: Correlation, data: object, signal?: AbortSignal): Promise<any> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) { reject(new Error('cancelled')); return; }
    if (!port) {
      port = chrome.runtime.connectNative('org.seeye.fixture');
      const connected = port;
      connected.onMessage.addListener(value => { const entry = pending.get(value?.id); if (entry?.connection === connected) entry.finish(value); });
      connected.onDisconnect.addListener(() => {
        void chrome.runtime.lastError;
        if (port === connected) { port = undefined; workerReady = false; workerPhase = 'unavailable'; }
        for (const entry of [...pending.values()]) if (entry.connection === connected) entry.finish();
      });
    }
    const connection = port;
    const expectedModel = op === 'status' ? MODEL : model;
    let done = false;
    const finish = (result?: any) => {
      if (done) return; done = true; clearTimeout(timer); signal?.removeEventListener('abort', abort);
      pending.delete(token.id);
      if (result && validResponse(result, token, expectedModel)) { bridge = 'connected'; resolve(result); }
      else { if (!signal?.aborted) bridge = 'unavailable'; reject(new Error('native_unavailable')); }
    };
    const abort = () => { if (port === connection) disconnectNative(); else connection.disconnect(); finish(); };
    const timer = setTimeout(abort, model === REAL_MODEL ? 35000 : 3000);
    signal?.addEventListener('abort', abort, { once: true });
    pending.set(token.id, { token, model: expectedModel, connection, finish });
    try { connection.postMessage(request(op, token, data, expectedModel)); } catch { abort(); }
  });
}
async function acquire(url: string, signal: AbortSignal): Promise<string> {
  const response = await fetch(url, { credentials: 'omit', redirect: 'error', cache: 'no-store', signal });
  if (!response.ok || !/^image\/(png|jpeg)(;|$)/.test(response.headers.get('content-type') || '')) throw new Error('unsupported');
  if (Number(response.headers.get('content-length')) > MAX_BYTES) throw new Error('encoded_limit');
  const reader = response.body!.getReader(); const parts: Uint8Array[] = []; let count = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read(); if (done) break;
      count += value.length; if (count > MAX_BYTES) throw new Error('encoded_limit'); parts.push(value);
    }
  } finally { await reader.cancel(); }
  const bytes = new Uint8Array(count); let offset = 0;
  for (const part of parts) { bytes.set(part, offset); offset += part.length; }
  let binary = ''; for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}
function cancelTab(tab: number) {
  queue.cancel(j => j.tab === tab); if (active?.tab === tab) active.controller.abort();
}
chrome.tabs.onRemoved.addListener(cancelTab);
chrome.tabs.onUpdated.addListener((id, info) => { if (info.status === 'loading') cancelTab(id); });
chrome.runtime.onMessage.addListener((m, sender, respond) => {
  if (sender.id !== chrome.runtime.id || !m || typeof m !== 'object') return;
  const popup = sender.url === chrome.runtime.getURL('popup.html');
  let page = false, privatePage = false;
  try { const u = new URL(sender.url || ''); page = u.origin === ORIGIN && sender.frameId === 0; privatePage = u.pathname.startsWith('/private'); } catch {}
  if (!popup && !page) return;
  if (m.type === 'STATUS') { respond(state()); return; }
  if (popup && m.type === 'MEASUREMENTS') { respond(measurements); return; }
  if (popup && m.type === 'HEALTH') {
    // Do not put a status frame into the native stream during classification.
    if (active) { respond(state()); return; }
    native('status', { id: crypto.randomUUID(), generation: 0, epoch: gate.epoch }, {}).then(r => {
      if (r.active_model === MODEL || r.active_model === REAL_MODEL) model = r.active_model;
    }).catch(() => {}).then(() => respond(state())); return true;
  }
  if (popup && m.type === 'PAUSE') { gate.pause(); respond(state()); return; }
  if (popup && m.type === 'RESUME') { gate.resume(); respond(state()); return; }
  if (!page || sender.tab?.id === undefined) return;
  const tab = sender.tab.id;
  if (m.type === 'CANCEL' && typeof m.id === 'string' && m.id.length <= 80) {
    const key = `${tab}:${m.id}`; queue.cancel(j => j.key === key); if (active?.key === key) active.controller.abort(); respond({ ok: true }); return;
  }
  const bounded = m.type === 'CLASSIFY_BOUND';
  if ((!bounded && m.type !== 'CLASSIFY') || typeof m.id !== 'string' || !/^[a-z0-9-]{1,80}$/i.test(m.id)
    || !Number.isSafeInteger(m.generation) || m.generation < 0) return;
  const asset = bounded && typeof m.asset === 'string' && Object.hasOwn(assets, m.asset) ? assets[m.asset] : undefined;
  if (bounded && (sender.tab?.incognito || new URL(sender.url!).pathname !== '/bounded' || !asset || typeof m.document !== 'string' || !/^[a-z0-9-]{1,80}$/i.test(m.document))) {
    respond({ status: 'unsupported', reason: 'bounded_scope' }); return;
  }
  const image = bounded ? asset!.url : fixtureImage(m.url);
  if (privatePage || !gate.permits(m.epoch)) { respond({ status: 'privacy-paused', reason: 'privacy_gate' }); return; }
  if (!image) { respond({ status: 'unsupported', reason: 'fixture_images_only' }); return; }
  const token = { id: m.id, generation: m.generation, epoch: m.epoch };
  const key = `${tab}:${m.id}`;
  const enqueued = performance.now();
  queue.add(key, tab, async (): Promise<Result> => {
    if (!gate.permits(token.epoch)) return { status: 'privacy-paused', reason: 'privacy_gate' };
    const controller = new AbortController(); active = { tab, key, controller };
    const queueMs = performance.now() - enqueued;
    const deadline = setTimeout(() => controller.abort(), model === REAL_MODEL ? 40000 : 5000);
    try {
      const readyStart = performance.now();
      let readyMs = 0;
      if (model === REAL_MODEL && !workerReady) {
        workerPhase = 'starting';
        const ready = await native('prepare', { ...token, id: crypto.randomUUID() }, {}, controller.signal);
        readyMs = performance.now() - readyStart;
        if (!gate.permits(token.epoch) || controller.signal.aborted) return { status: 'privacy-paused', reason: 'privacy_gate' };
        if (ready.reason !== 'worker_ready') { workerPhase = 'unavailable'; return { status: 'uncertain', reason: ready.reason || 'startup_unavailable' }; }
        workerReady = true;
      }
      workerPhase = 'pending';
      const acquireStart = performance.now();
      ++acquisitions;
      const bytes = await acquire(image, controller.signal);
      let identity: object | undefined;
      if (bounded) {
        const data = Uint8Array.from(atob(bytes), c => c.charCodeAt(0));
        const hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', data))].map(x => x.toString(16).padStart(2, '0')).join('');
        if (hash !== asset!.sha256) throw new Error('identity_mismatch');
        identity = { sha256: hash, model, model_digest: model === REAL_MODEL ? MODEL_DIGEST : MODEL, preprocessing: PREPROCESSING,
          policy: BOUNDED_POLICY, document: m.document, generation: token.generation, epoch: token.epoch };
      }
      const acquisitionMs = performance.now() - acquireStart;
      if (!gate.permits(token.epoch) || controller.signal.aborted) return { status: 'privacy-paused', reason: 'privacy_gate' };
      ++submissions;
      const nativeStart = performance.now();
      const result = await native('classify', token, { image: bytes }, controller.signal);
      if (gate.permits(token.epoch) && !controller.signal.aborted) {
        measurements.push({ status: result.status, model, cold: result.cold,
          ...(bounded ? { model_output: { status: result.status, score: result.nsfw_score ?? null }, policy_decision: model === MODEL ? result.status : ['allow','restricted','uncertain'].includes(result.status) ? 'uncertain' : result.status, contextual_capability: false } : {}),
          timings: { ...result.timings, queue_ms: queueMs, readiness_ms: readyMs, acquisition_ms: acquisitionMs, native_ms: performance.now() - nativeStart, pipeline_ms: performance.now() - enqueued }, metrics: result.metrics });
        if (measurements.length > 128) measurements.shift();
      }
      workerPhase = result.reason === 'model_content_signal' || model === MODEL ? 'ready' : 'unavailable';
      if (workerPhase === 'unavailable') workerReady = false;
      if (!gate.permits(token.epoch) || controller.signal.aborted) return { status: 'privacy-paused', reason: 'stale_result' };
      if (bounded) {
        // A scalar NSFW score cannot resolve the contextual policy. Mock outcomes
        // exercise plumbing only; real successful scores conservatively abstain.
        const status = model === MODEL ? result.status : ['allow', 'restricted', 'uncertain'].includes(result.status) ? 'uncertain' : result.status;
        return { ...result, status, reason: model === MODEL ? result.reason : status === 'uncertain' ? 'context_unsupported' : result.reason,
          model_output: { status: result.status, nsfw_score: result.nsfw_score ?? null }, policy_decision: status === 'restricted' ? 'conceal' : status,
          contextual_capability: false, simulation: model === MODEL, identity,
          // These are precisely the bytes sent to native classify. No second fetch.
          ...(status === 'allow' ? { display_bytes: bytes, mime: asset!.mime } : {}) };
      }
      return result;
    } catch (e) {
      workerReady = false; workerPhase = 'unavailable';
      if (!gate.permits(token.epoch)) return { status: 'privacy-paused', reason: 'privacy_gate' };
      return { status: 'error', reason: e instanceof Error && ['encoded_limit','unsupported','identity_mismatch'].includes(e.message) ? e.message : 'visual_protection_unavailable' };
    } finally { clearTimeout(deadline); active = undefined; }
  }).then(respond); return true;
});

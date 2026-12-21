import { assets, BOUNDED_POLICY, MODEL_DIGEST, PREPROCESSING } from './bounded-manifest';
import { MAX_BYTES, MODEL, REAL_MODEL } from '../../packages/protocol';

export function startBounded() {
  let epoch = -1, active = false, known = false, serial = 0;
  const documentId = crypto.randomUUID();
  type Item = { id: string; generation: number; asset: string; revision: string; objectURL?: string };
  const tracked = new Map<HTMLElement, Item>();
  function label(el: HTMLElement, state: string, reason = '') {
    el.dataset.state = state;
    const output = el.querySelector('output'); if (output) output.textContent = `${state} ${reason}`;
  }
  function clear(el: HTMLElement) {
    const old = tracked.get(el);
    if (old) { void chrome.runtime.sendMessage({ type: 'CANCEL', id: old.id }).catch(() => {}); if (old.objectURL) URL.revokeObjectURL(old.objectURL); }
    // Cooperative owner never supplies an original URL. Removing this output is
    // synchronous at observed invalidation; hostile page mutation is out of scope.
    el.querySelector('img')?.remove(); visibility.unobserve(el); tracked.delete(el);
  }
  function discover(el: HTMLElement) {
    clear(el);
    if (tracked.size >= 256) { label(el, 'unsupported', 'element_limit'); return; }
    const item = { id: crypto.randomUUID(), generation: ++serial, asset: el.dataset.asset || '', revision: el.dataset.revision || '' };
    tracked.set(el, item);
    if (!Object.hasOwn(assets, item.asset)) { label(el, 'unsupported', 'asset_not_in_manifest'); return; }
    if (!known) { label(el, 'starting'); return; }
    if (!active) { label(el, 'paused'); return; }
    label(el, 'pending'); visibility.observe(el);
  }
  function current(el: HTMLElement, item: Item, localEpoch: number) {
    return active && epoch === localEpoch && el.isConnected && tracked.get(el) === item
      && el.dataset.asset === item.asset && (el.dataset.revision || '') === item.revision;
  }
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target as HTMLElement, item = tracked.get(el); visibility.unobserve(el);
      if (!item || !active) continue;
      const localEpoch = epoch;
      void chrome.runtime.sendMessage({ type: 'CLASSIFY_BOUND', id: item.id, generation: item.generation, epoch, document: documentId, asset: item.asset }).then(async result => {
        if (!current(el, item, localEpoch)) return;
        if (result?.status !== 'allow') {
          const score = result?.model_output?.nsfw_score;
          label(el, result?.status === 'privacy-paused' ? 'uncertain' : result?.status || 'unavailable',
            `${result?.reason || ''}${typeof score === 'number' ? `; score ${score.toFixed(4)} (uncalibrated)` : ''}`); return;
        }
        const identity = result.identity;
        if (!identity || identity.sha256 !== assets[item.asset].sha256 || identity.document !== documentId || identity.generation !== item.generation
          || identity.epoch !== localEpoch || identity.policy !== BOUNDED_POLICY || ![MODEL, REAL_MODEL].includes(identity.model)
          || identity.model_digest !== (identity.model === REAL_MODEL ? MODEL_DIGEST : MODEL) || identity.preprocessing !== PREPROCESSING
          || typeof result.display_bytes !== 'string' || result.display_bytes.length > 4 * Math.ceil(MAX_BYTES / 3) || result.mime !== assets[item.asset].mime) {
          label(el, 'error', 'identity_invalid'); return;
        }
        const bytes = Uint8Array.from(atob(result.display_bytes), c => c.charCodeAt(0));
        const hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(x => x.toString(16).padStart(2, '0')).join('');
        if (!current(el, item, localEpoch)) return;
        if (hash !== identity.sha256) { label(el, 'error', 'display_identity_mismatch'); return; }
        const url = URL.createObjectURL(new Blob([bytes], { type: result.mime })); item.objectURL = url;
        const img = new Image(); img.width = 256; img.height = 192; img.alt = 'Owned harmless fixture'; img.src = url;
        try { await img.decode(); } catch { URL.revokeObjectURL(url); if (current(el, item, localEpoch)) label(el, 'error', 'decode_failed'); return; }
        if (!current(el, item, localEpoch)) { URL.revokeObjectURL(url); return; }
        if (img.naturalWidth * img.naturalHeight > 16000000) { URL.revokeObjectURL(url); label(el, 'error', 'decoded_limit'); return; }
        el.prepend(img); label(el, 'allow', result.simulation ? 'MOCK fixture decision' : 'policy decision');
      }).catch(() => { if (current(el, item, localEpoch)) label(el, 'unavailable'); });
    }
  });
  function update(s: any) {
    if (!s || !['ACTIVE','PAUSED','PAUSING','RESUME_GRACE'].includes(s.state) || !Number.isSafeInteger(s.epoch)) return;
    if (known && (s.epoch < epoch || (s.epoch === epoch && active && s.state !== 'ACTIVE'))) return;
    const next = s.state === 'ACTIVE'; if (known && epoch === s.epoch && next === active) return;
    known = true; epoch = s.epoch; active = next;
    for (const el of [...tracked.keys()]) if (el.isConnected) discover(el); else clear(el);
  }
  chrome.runtime.onMessage.addListener(m => { if (m.type === 'STATE') update(m); });
  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'attributes' && record.target instanceof HTMLElement && record.target.matches('[data-bound]')) discover(record.target);
      for (const node of record.removedNodes) if (node instanceof Element) for (const el of [...tracked.keys()]) if (node === el || node.contains(el)) clear(el);
      for (const node of record.addedNodes) if (node instanceof HTMLElement) {
        if (node.matches('[data-bound]')) discover(node);
        for (const el of node.querySelectorAll<HTMLElement>('[data-bound]')) discover(el);
      }
    }
  });
  function start() {
    observer.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-asset','data-revision'] });
    for (const el of document.querySelectorAll<HTMLElement>('[data-bound]')) discover(el);
    void chrome.runtime.sendMessage({ type: 'STATUS' }).then(update).catch(() => {});
  }
  if (document.documentElement) start(); else document.addEventListener('DOMContentLoaded', start, { once: true });
  addEventListener('pagehide', () => { active = false; observer.disconnect(); visibility.disconnect(); for (const el of [...tracked.keys()]) clear(el); });
  // BFCache restoration must obtain fresh privacy state and new identities.
  addEventListener('pageshow', e => { if (e.persisted) { known = false; epoch = -1; start(); } });
}

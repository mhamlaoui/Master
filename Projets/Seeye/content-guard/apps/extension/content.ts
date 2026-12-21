import { ORIGIN } from '../../packages/protocol';
import { startBounded } from './bounded';
if (location.origin === ORIGIN && location.pathname === '/bounded') startBounded();
if (location.origin === ORIGIN && location.pathname !== '/bounded') {
  let generation = 0, epoch = -1, running = false, stateKnown = false;
  const privatePage = location.pathname.startsWith('/private');
  const tracked = new Map<HTMLImageElement, { id: string; source: string; generation: number }>();
  const sourceOf = (img: HTMLImageElement) => img.srcset ? img.currentSrc || img.src : img.src;
  function label(img: HTMLImageElement, state: string, reason = '') {
    img.dataset.seeyeState = state;
    img.dataset.seeyeReason = reason;
    // Fixture captions are harmless demo UI; authoritative decisions stay in this isolated world.
    const caption = img.closest('figure')?.querySelector('output');
    if (caption) caption.textContent = `${state}${reason ? ` — ${reason}` : ''}`;
  }
  function cancel(img: HTMLImageElement) {
    const item = tracked.get(img);
    if (item) void chrome.runtime.sendMessage({ type: 'CANCEL', id: item.id }).catch(() => {});
    tracked.delete(img);
  }
  function discover(img: HTMLImageElement) {
    cancel(img);
    if (tracked.size >= 256) { label(img, 'uncertain', 'element_limit'); return; }
    const item = { id: crypto.randomUUID(), source: sourceOf(img), generation: ++generation };
    tracked.set(img, item);
    // A new document has not received the privacy epoch yet. Unknown is not paused:
    // revealing cached images here can paint them before STATUS arrives.
    if (!stateKnown && !privatePage) { label(img, 'pending', 'privacy_state_pending'); return; }
    if (!running || privatePage) { label(img, 'privacy-paused', privatePage ? 'private_site' : 'privacy_gate'); return; }
    label(img, 'pending'); visibility.observe(img);
  }
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const img = entry.target as HTMLImageElement; visibility.unobserve(img);
      const item = tracked.get(img); if (!item || !running || privatePage) continue;
      const localEpoch = epoch;
      void chrome.runtime.sendMessage({ type: 'CLASSIFY', ...item, url: item.source, epoch }).then(result => {
        if (tracked.get(img) !== item || !img.isConnected || !running || epoch !== localEpoch || sourceOf(img) !== item.source) return;
        // Only a confirmed gate update may reveal paused content. Cancellation of
        // an obsolete job can also return privacy-paused while this page is ACTIVE.
        label(img, result?.status === 'privacy-paused' ? 'uncertain' : result?.status || 'error', result?.reason || 'bridge_unavailable');
        if (typeof result?.nsfw_score === 'number') {
          const output = img.closest('figure')?.querySelector('output');
          if (output) output.textContent = `${result.status} — model score ${result.nsfw_score.toFixed(4)} (uncalibrated)`;
        }
      }).catch(() => { if (tracked.get(img) === item && running && epoch === localEpoch) label(img, 'error', 'extension_unavailable'); });
    }
  });
  function update(s: any) {
    if (!s || !['ACTIVE', 'PAUSED', 'PAUSING', 'RESUME_GRACE'].includes(s.state) || !Number.isSafeInteger(s.epoch)) return;
    // A delayed STATUS reply must not undo a newer privacy transition. Pause
    // increments the epoch; within one epoch ACTIVE follows the resume grace.
    if (stateKnown && (s.epoch < epoch || (s.epoch === epoch && running && s.state !== 'ACTIVE'))) return;
    stateKnown = true;
    if (s.simulation === false) {
      const notice = document.querySelector('.notice');
      if (notice) notice.textContent = 'Real local inference, accuracy unvalidated. These harmless colors test the pipeline; their scores do not validate NSFW detection. Nudity is not equivalent to pornography.';
      const help = document.querySelector('#run-help');
      if (help) help.textContent = 'Resume fixture inspection in the extension. The local model scores each color fixture inside a Windows AppContainer. Mock expected outcomes do not apply in real mode.';
      const footer = document.querySelector('footer');
      if (footer) footer.textContent = 'Coverage: local PNG/JPEG fixtures with experimental real inference. Accuracy is unvalidated. No screen capture, guardian controls, notifications or system enforcement.';
      document.querySelectorAll('figcaption').forEach((c, i) => { c.textContent = `Harmless test image ${i + 1}`; });
    }
    const nextRunning = s.state === 'ACTIVE';
    if (epoch === s.epoch && running === nextRunning) return;
    epoch = s.epoch; running = nextRunning; visibility.disconnect();
    for (const img of [...tracked.keys()]) { if (img.isConnected) discover(img); else cancel(img); }
  }
  chrome.runtime.onMessage.addListener(m => { if (m.type === 'STATE') update(m); });
  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'attributes' && record.target instanceof HTMLImageElement) discover(record.target);
      for (const node of record.addedNodes) if (node instanceof Element) {
        if (node instanceof HTMLImageElement) discover(node);
        for (const img of node.querySelectorAll('img')) discover(img);
      }
      for (const node of record.removedNodes) if (node instanceof Element) {
        if (node instanceof HTMLImageElement) { visibility.unobserve(node); cancel(node); }
        for (const img of node.querySelectorAll('img')) { visibility.unobserve(img); cancel(img); }
      }
    }
  });
  function start() {
    document.documentElement.dataset.seeyeFixture = '';
    observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'srcset', 'sizes'] });
    for (const img of document.images) discover(img);
    void chrome.runtime.sendMessage({ type: 'STATUS' }).then(update).catch(() => {});
  }
  if (document.documentElement) start(); else new MutationObserver((_, obs) => { if (document.documentElement) { obs.disconnect(); start(); } }).observe(document, { childList: true });
  // Re-evaluate responsive-image source selection after load and resize.
  document.addEventListener('load', e => { const img = e.target; if (img instanceof HTMLImageElement && tracked.get(img)?.source !== sourceOf(img)) discover(img); }, true);
  addEventListener('resize', () => { for (const img of tracked.keys()) if (tracked.get(img)?.source !== sourceOf(img)) discover(img); });
  addEventListener('pagehide', () => { running = false; visibility.disconnect(); for (const img of [...tracked.keys()]) cancel(img); });
}

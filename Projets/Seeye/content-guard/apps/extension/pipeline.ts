import type { Result } from '../../packages/protocol';
export class PrivacyGate {
  state: 'ACTIVE' | 'PAUSING' | 'PAUSED' | 'RESUME_GRACE' = 'PAUSED';
  epoch = Date.now();
  private timer?: ReturnType<typeof setTimeout>;
  constructor(private changed: () => void, private cancel: () => void, private grace = 5000) {}
  permits(epoch: number) { return this.state === 'ACTIVE' && epoch === this.epoch; }
  pause() {
    clearTimeout(this.timer); this.state = 'PAUSING'; ++this.epoch;
    this.cancel(); this.state = 'PAUSED'; this.changed();
  }
  resume() {
    if (this.state === 'ACTIVE' || this.state === 'RESUME_GRACE') return;
    this.state = 'RESUME_GRACE'; this.changed();
    this.timer = setTimeout(() => { this.state = 'ACTIVE'; this.changed(); }, this.grace);
  }
}
type Job = { key: string; tab: number; run: () => Promise<Result>; resolve: (r: Result) => void };
export class BoundedQueue {
  private jobs: Job[] = [];
  private busy = false;
  constructor(private limit = 16) {}
  get size() { return this.jobs.length; }
  add(key: string, tab: number, run: Job['run']): Promise<Result> {
    if (this.jobs.length >= this.limit) return Promise.resolve({ status: 'uncertain', reason: 'queue_full' });
    return new Promise(resolve => { this.jobs.push({ key, tab, run, resolve }); void this.drain(); });
  }
  cancel(predicate: (job: {key: string; tab: number}) => boolean) {
    this.jobs = this.jobs.filter(j => {
      if (!predicate(j)) return true;
      j.resolve({ status: 'privacy-paused', reason: 'cancelled' }); return false;
    });
  }
  private async drain() {
    if (this.busy) return; this.busy = true;
    try {
      while (this.jobs.length) {
        const j = this.jobs.shift()!;
        try { j.resolve(await j.run()); } catch { j.resolve({ status: 'error', reason: 'pipeline_failed' }); }
      }
    } finally { this.busy = false; }
  }
}

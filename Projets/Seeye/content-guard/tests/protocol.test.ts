import { describe, it, expect, vi } from 'vitest';
import { fixtureImage, request, validResponse } from '../packages/protocol';
import { BoundedQueue, PrivacyGate } from '../apps/extension/pipeline';
describe('trust boundaries', () => {
  it('rejects arbitrary fetches, credentials and tokens', () => {
    for (const u of ['file:///x','http://localhost:8765/images/allow.png','http://127.0.0.1:8765/images/allow.png?token=a','http://user@127.0.0.1:8765/images/allow.png','https://evil.test/images/allow.png']) expect(fixtureImage(u)).toBeNull();
    expect(fixtureImage('http://127.0.0.1:8765/images/allow.png')).not.toBeNull();
  });
  it('rejects stale generations, epochs and versions', () => {
    const t = {id:'a',generation:3,epoch:4}; const v = {...request('classify',t),status:'allow',reason:'mock',timing_ms:1};
    expect(validResponse(v,t)).toBe(true);
    for (const diff of [{epoch:3},{generation:2},{version:2},{model_version:'real'},{status:'safe'},{timing_ms:NaN}]) expect(validResponse({...v,...diff},t)).toBe(false);
  });
  it('closes privacy gate synchronously and never resumes through a new pause', () => {
    vi.useFakeTimers(); const cancel = vi.fn(); const g = new PrivacyGate(() => {},cancel);
    g.resume(); vi.advanceTimersByTime(5000); const old = g.epoch; expect(g.permits(old)).toBe(true);
    g.pause(); expect(g.permits(old)).toBe(false); expect(cancel).toHaveBeenCalledOnce();
    g.resume(); vi.advanceTimersByTime(4999); expect(g.permits(g.epoch)).toBe(false);
    g.pause(); vi.advanceTimersByTime(5001); expect(g.state).toBe('PAUSED'); vi.useRealTimers();
  });
  it('bounds queue and settles cancelled jobs without running them', async () => {
    const q = new BoundedQueue(2); let release!: (x: any) => void;
    const first = q.add('a',1,() => new Promise(r => release=r)); const run = vi.fn();
    const second = q.add('b',1,run); const third = q.add('c',2,run);
    expect((await q.add('d',3,run)).reason).toBe('queue_full');
    q.cancel(() => true); expect((await second).reason).toBe('cancelled'); await third;
    release({status:'allow',reason:'mock'}); await first; expect(run).not.toHaveBeenCalled();
  });
});

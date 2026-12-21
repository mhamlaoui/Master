export const MODEL = 'simulated-colors-1';
export const REAL_MODEL = 'opennsfw-864bb37b-pre1';
export const POLICY = 'fixture-policy-1';
export const ORIGIN = 'http://127.0.0.1:8765';
export const MAX_BYTES = 256 * 1024;
export const statuses = ['allow','restricted','uncertain','unsupported','error','privacy-paused','simulation'] as const;
export type Status = typeof statuses[number];
export type Result = { status: Status; reason: string };
export type Correlation = { id: string; generation: number; epoch: number };
export function request(op: string, token: Correlation, data: object = {}, model = MODEL) {
  return { version: 1, ...token, model_version: model, policy_version: POLICY, op, ...data };
}
export function validResponse(value: any, token: Correlation, model = MODEL): boolean {
  return value?.version === 1 && value.id === token.id && value.epoch === token.epoch && value.generation === token.generation
    && value.model_version === model && value.policy_version === POLICY
    && statuses.includes(value.status) && typeof value.reason === 'string' && value.reason.length <= 100
    && typeof value.timing_ms === 'number' && Number.isFinite(value.timing_ms) && value.timing_ms >= 0;
}
export function fixtureImage(raw: unknown): string | null {
  if (typeof raw !== 'string' || raw.length > 1024) return null;
  try {
    const u = new URL(raw);
    return u.origin === ORIGIN && !u.username && !u.password && !u.search && !u.hash
      && /^\/images\/(allow\.png|allow\.jpg|restricted\.png|uncertain\.png|timeout\.png|invalid\.png|large\.png|perfsmall\.jpg|perfmedium\.jpg|perflarge\.jpg)$/.test(u.pathname) ? u.href : null;
  } catch { return null; }
}

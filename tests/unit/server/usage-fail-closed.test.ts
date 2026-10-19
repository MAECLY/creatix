import { beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * The YouTube daily limits fail closed (503 `service_unavailable`) when the
 * usage store is misconfigured or unavailable, except in local development on
 * the per-process memory store.
 */

function analysisRequest(ip = '9.9.9.9') {
  return new Request('http://localhost:3000/api/youtube', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-real-ip': ip },
    body: JSON.stringify({ url: 'https://www.youtube.com/@creatix' }),
  });
}

beforeEach(() => {
  vi.resetModules();
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

describe('usageFailsOpen', () => {
  it('fails closed on Vercel, in production builds, with Firestore and on a misconfigured backend', async () => {
    const { usageFailsOpen } = await import('@/server/usageLimit');
    const { DataBackendMisconfiguredError } = await import('@/server/data');
    const down = new Error('UNAVAILABLE');
    expect(usageFailsOpen(new DataBackendMisconfiguredError(), { DATA_BACKEND: 'memory' })).toBe(false);
    expect(usageFailsOpen(down, { VERCEL: '1', DATA_BACKEND: 'memory' })).toBe(false);
    expect(usageFailsOpen(down, { NODE_ENV: 'production', DATA_BACKEND: 'memory' })).toBe(false);
    expect(usageFailsOpen(down, { NODE_ENV: 'development', FIREBASE_PROJECT_ID: 'demo-creatix', FIRESTORE_EMULATOR_HOST: '127.0.0.1:8080' })).toBe(false);
    expect(usageFailsOpen(down, { NODE_ENV: 'development', DATA_BACKEND: 'firestore' })).toBe(false);
  });

  it('fails open only for local development on the memory store', async () => {
    const { usageFailsOpen } = await import('@/server/usageLimit');
    expect(usageFailsOpen(new Error('x'), { NODE_ENV: 'development' })).toBe(true);
    expect(usageFailsOpen(new Error('x'), { NODE_ENV: 'test', DATA_BACKEND: 'memory' })).toBe(true);
  });
});

describe('enforceDailyLimit when the usage store fails', () => {
  it('answers 503 service_unavailable on Vercel when the data backend is misconfigured', async () => {
    vi.stubEnv('VERCEL', '1');
    const data = await import('@/server/data');
    vi.spyOn(data.usage, 'checkAndIncrement').mockRejectedValue(new data.DataBackendMisconfiguredError());
    const { enforceDailyLimit } = await import('@/server/usageLimit');
    const { response } = await enforceDailyLimit(analysisRequest(), 'analysis');
    expect(response?.status).toBe(503);
    expect(response?.headers.get('retry-after')).toBe('60');
    expect(await response?.json()).toMatchObject({ error: 'service_unavailable' });
  });

  it('answers 503 in production when Firestore is unavailable', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    const data = await import('@/server/data');
    vi.spyOn(data.usage, 'checkAndIncrement').mockRejectedValue(new Error('14 UNAVAILABLE'));
    const { withDailyLimit } = await import('@/server/usageLimit');
    const handler = vi.fn(async () => Response.json({ ok: true }));
    const res = await withDailyLimit('api', handler)(analysisRequest());
    expect(res.status).toBe(503);
    expect(handler).not.toHaveBeenCalled();
  });

  it('lets the request through in local development on the memory store', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('VERCEL', '');
    const data = await import('@/server/data');
    vi.spyOn(data.usage, 'checkAndIncrement').mockRejectedValue(new Error('boom'));
    const { enforceDailyLimit } = await import('@/server/usageLimit');
    const { response } = await enforceDailyLimit(analysisRequest(), 'analysis');
    expect(response).toBeNull();
  });

  it('the SSE analyzer route returns the 503 before streaming', async () => {
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('YOUTUBE_API_KEY', 'k');
    const data = await import('@/server/data');
    vi.spyOn(data.usage, 'checkAndIncrement').mockRejectedValue(new data.DataBackendMisconfiguredError());
    const { POST } = await import('@/app/api/youtube/route');
    const res = await POST(analysisRequest() as never);
    expect(res.status).toBe(503);
    expect(await res.json()).toMatchObject({ error: 'service_unavailable' });
  });
});

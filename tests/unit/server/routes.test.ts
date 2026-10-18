import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { ANONYMOUS_DAILY_ANALYSIS_LIMIT, FEEDBACK_HOURLY_LIMIT } from '@/config/limits';

// Keep the feedback route from talking to Resend.
vi.mock('@/lib/email', () => ({
  sendFeedbackNotification: vi.fn(async () => ({ success: true })),
}));

// The in-memory stores are module singletons: reload them for every test.
beforeEach(() => {
  vi.resetModules();
});

const request = (url: string, init?: { method?: string; body?: unknown; ip?: string }) =>
  new NextRequest(new URL(url, 'http://localhost'), {
    method: init?.method ?? 'GET',
    headers: {
      'content-type': 'application/json',
      ...(init?.ip ? { 'x-forwarded-for': init.ip } : {}),
    },
    body: init?.body === undefined ? undefined : JSON.stringify(init.body),
  });

describe('/api/history (anonymous until P3)', () => {
  it('rejects every method with 401', async () => {
    const route = await import('@/app/api/history/route');
    const responses = await Promise.all([
      route.GET(request('/api/history')),
      route.POST(request('/api/history', { method: 'POST', body: {} })),
      route.PATCH(request('/api/history', { method: 'PATCH', body: { id: 'x' } })),
      route.DELETE(request('/api/history?id=x', { method: 'DELETE' })),
    ]);
    expect(responses.map((r) => r.status)).toEqual([401, 401, 401, 401]);
  });
});

describe('/api/feedback', () => {
  const valid = {
    feature_category: 'other',
    desired_features: 'A feature request that is long enough',
    channel_goals: 'Grow the channel with better insights',
    locale: 'en',
  };

  it('accepts anonymous feedback and rate limits per IP', async () => {
    const { POST } = await import('@/app/api/feedback/route');

    for (let i = 0; i < FEEDBACK_HOURLY_LIMIT; i++) {
      const res = await POST(request('/api/feedback', { method: 'POST', body: valid, ip: '9.9.9.9' }));
      expect(res.status).toBe(200);
    }

    const limited = await POST(request('/api/feedback', { method: 'POST', body: valid, ip: '9.9.9.9' }));
    expect(limited.status).toBe(429);
    expect(await limited.json()).toMatchObject({ error: 'rate_limit_hourly' });

    const otherIp = await POST(request('/api/feedback', { method: 'POST', body: valid, ip: '8.8.8.8' }));
    expect(otherIp.status).toBe(200);
  });

  it('still validates the payload', async () => {
    const { POST } = await import('@/app/api/feedback/route');
    const res = await POST(request('/api/feedback', { method: 'POST', body: { ...valid, feature_category: 'nope' }, ip: '1.1.1.1' }));
    expect(res.status).toBe(400);
  });

  it('only lists history for signed-in users', async () => {
    const { GET } = await import('@/app/api/feedback/route');
    expect((await GET()).status).toBe(401);
  });
});

describe('/api/youtube daily limit', () => {
  it(`allows ${ANONYMOUS_DAILY_ANALYSIS_LIMIT} anonymous analyses per IP per day`, async () => {
    const { POST } = await import('@/app/api/youtube/route');
    const analyze = (ip: string) =>
      POST(request('/api/youtube', { method: 'POST', body: { url: 'https://www.youtube.com/@x' }, ip }));

    for (let i = 0; i < ANONYMOUS_DAILY_ANALYSIS_LIMIT; i++) {
      const res = await analyze('5.5.5.5');
      expect(res.headers.get('content-type')).toBe('text/event-stream');
      await res.body?.cancel();
    }

    const limited = await analyze('5.5.5.5');
    expect(limited.status).toBe(429);
    expect(await limited.json()).toMatchObject({ error: 'limit_reached', limit: ANONYMOUS_DAILY_ANALYSIS_LIMIT });

    const other = await analyze('6.6.6.6');
    expect(other.status).toBe(200);
    await other.body?.cancel();
  });
});

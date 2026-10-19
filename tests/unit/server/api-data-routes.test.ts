import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { FEEDBACK_DAILY_LIMIT, FEEDBACK_HOURLY_LIMIT } from '@/config/limits';

/**
 * API tests for /api/history and /api/feedback with the real session seam:
 * firebase-admin is mocked so that `session-<uid>` cookies verify as that
 * uid and anything else is rejected like a forged cookie.
 */

const auth = vi.hoisted(() => ({ verifySessionCookie: vi.fn() }));
const notify = vi.hoisted(() => ({ sendFeedbackNotification: vi.fn(async () => ({ success: true })) }));
const afterTasks = vi.hoisted(() => [] as Array<() => unknown>);

vi.mock('@/server/firebase/admin', () => ({
  getAdminAuth: () => auth,
  isAdminConfigured: () => true,
}));
vi.mock('@/lib/email', () => notify);
vi.mock('next/server', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/server')>()),
  after: (task: () => unknown) => {
    afterTasks.push(task);
  },
}));

const ORIGIN = 'http://localhost:3000';
const CSRF = 'c'.repeat(43);

interface Init {
  method?: string;
  body?: unknown;
  uid?: string;
  cookie?: string;
  origin?: string | null;
  csrf?: string | null;
  contentType?: string | null;
  ip?: string;
}

function request(path: string, init: Init = {}) {
  const headers: Record<string, string> = {};
  if (init.contentType !== null) headers['content-type'] = init.contentType ?? 'application/json';
  if (init.origin !== null) headers.origin = init.origin ?? ORIGIN;
  if (init.csrf !== null) headers['x-csrf-token'] = init.csrf ?? CSRF;
  const cookies = [`creatix_csrf=${CSRF}`];
  if (init.uid) cookies.push(`__session=session-${init.uid}`);
  if (init.cookie) cookies.push(`__session=${init.cookie}`);
  headers.cookie = cookies.join('; ');
  if (init.ip) headers['x-real-ip'] = init.ip;
  return new NextRequest(new URL(path, ORIGIN), {
    method: init.method ?? 'GET',
    headers,
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
}

const channel = (id: string) => ({
  channel_id: id,
  channel_title: `Channel ${id}`,
  channel_thumbnail_url: 'https://yt3.ggpht.com/x.jpg',
  subscriber_count: 1000,
  video_count: 10,
  search_url: `https://www.youtube.com/channel/${id}`,
});

beforeEach(async () => {
  vi.resetModules();
  afterTasks.length = 0;
  notify.sendFeedbackNotification.mockClear();
  auth.verifySessionCookie.mockReset().mockImplementation(async (cookie: string) => {
    const match = /^session-(.+)$/.exec(cookie);
    if (!match) throw Object.assign(new Error('forged'), { code: 'auth/argument-error' });
    return { uid: match[1], email: `${match[1]}@example.com`, email_verified: true, firebase: { sign_in_provider: 'password' } };
  });
});

describe('/api/history permissions', () => {
  it('answers 401 to every method without a session cookie', async () => {
    const route = await import('@/app/api/history/route');
    const responses = await Promise.all([
      route.GET(request('/api/history')),
      route.POST(request('/api/history', { method: 'POST', body: channel('UCa') })),
      route.PATCH(request('/api/history', { method: 'PATCH', body: { id: 'UCa' } })),
      route.DELETE(request('/api/history?id=UCa', { method: 'DELETE' })),
    ]);
    expect(responses.map((r) => r.status)).toEqual([401, 401, 401, 401]);
  });

  it('answers 401 to a forged session cookie', async () => {
    const route = await import('@/app/api/history/route');
    const forged = 'eyJhbGciOiJub25lIn0.eyJ1aWQiOiJ2aWN0aW0ifQ.';
    const responses = await Promise.all([
      route.GET(request('/api/history', { cookie: forged })),
      route.POST(request('/api/history', { method: 'POST', body: channel('UCa'), cookie: forged })),
      route.DELETE(request('/api/history', { method: 'DELETE', cookie: forged })),
    ]);
    expect(responses.map((r) => r.status)).toEqual([401, 401, 401]);
  });

  it('rejects cross-origin mutations with 403 before touching the session', async () => {
    const route = await import('@/app/api/history/route');
    const evil = { uid: 'u1', origin: 'https://evil.example' };
    const responses = await Promise.all([
      route.POST(request('/api/history', { method: 'POST', body: channel('UCa'), ...evil })),
      route.PATCH(request('/api/history', { method: 'PATCH', body: { id: 'UCa' }, ...evil })),
      route.DELETE(request('/api/history', { method: 'DELETE', ...evil })),
    ]);
    expect(responses.map((r) => r.status)).toEqual([403, 403, 403]);
    for (const res of responses) expect(await res.json()).toEqual({ error: 'cross_origin' });
    expect(auth.verifySessionCookie).not.toHaveBeenCalled();
  });

  it('requires the CSRF token and a JSON content type on mutations', async () => {
    const route = await import('@/app/api/history/route');
    const noToken = await route.DELETE(request('/api/history', { method: 'DELETE', uid: 'u1', csrf: null }));
    expect(noToken.status).toBe(403);
    expect(await noToken.json()).toEqual({ error: 'invalid_csrf' });

    const wrongToken = await route.POST(request('/api/history', { method: 'POST', body: channel('UCa'), uid: 'u1', csrf: 'x'.repeat(43) }));
    expect(wrongToken.status).toBe(403);

    const form = await route.POST(
      request('/api/history', { method: 'POST', body: channel('UCa'), uid: 'u1', contentType: 'application/x-www-form-urlencoded' }),
    );
    expect(form.status).toBe(415);
    expect(await form.json()).toEqual({ error: 'unsupported_media_type' });
  });

  it("keeps each user's history private", async () => {
    const route = await import('@/app/api/history/route');
    expect((await route.POST(request('/api/history', { method: 'POST', body: channel('UCa'), uid: 'alice' }))).status).toBe(200);

    const bobList = await route.GET(request('/api/history', { uid: 'bob' }));
    expect(await bobList.json()).toEqual({ history: [] });
    // Bob cannot bookmark or delete Alice's entry, even knowing its id.
    expect((await route.PATCH(request('/api/history', { method: 'PATCH', body: { id: 'UCa' }, uid: 'bob' }))).status).toBe(404);
    expect((await route.DELETE(request('/api/history?id=UCa', { method: 'DELETE', uid: 'bob' }))).status).toBe(404);
    // Clearing his own history leaves Alice's alone.
    expect((await route.DELETE(request('/api/history', { method: 'DELETE', uid: 'bob' }))).status).toBe(200);

    const aliceList = await (await route.GET(request('/api/history', { uid: 'alice' }))).json();
    expect(aliceList.history.map((e: { id: string }) => e.id)).toEqual(['UCa']);
  });
});

describe('/api/history behaviour', () => {
  it('adds, bookmarks, deletes and clears; never returns channel statistics', async () => {
    const route = await import('@/app/api/history/route');
    const added = await (await route.POST(request('/api/history', { method: 'POST', body: channel('UCa'), uid: 'u1' }))).json();
    expect(added.entry).toMatchObject({ id: 'UCa', subscriber_count: null, video_count: null, is_bookmarked: false });
    await route.POST(request('/api/history', { method: 'POST', body: channel('UCb'), uid: 'u1' }));

    const bookmarked = await (await route.PATCH(request('/api/history', { method: 'PATCH', body: { id: 'UCa' }, uid: 'u1' }))).json();
    expect(bookmarked.entry.is_bookmarked).toBe(true);

    expect((await route.DELETE(request('/api/history?id=UCb', { method: 'DELETE', uid: 'u1' }))).status).toBe(200);
    const list = await (await route.GET(request('/api/history?limit=500', { uid: 'u1' }))).json();
    expect(list.history.map((e: { id: string }) => e.id)).toEqual(['UCa']);

    expect((await route.DELETE(request('/api/history', { method: 'DELETE', uid: 'u1' }))).status).toBe(200);
    expect(await (await route.GET(request('/api/history', { uid: 'u1' }))).json()).toEqual({ history: [] });
  });

  it('validates the payload and ids', async () => {
    const route = await import('@/app/api/history/route');
    expect((await route.POST(request('/api/history', { method: 'POST', body: { channel_id: 'a/b', channel_title: 't', search_url: 'u' }, uid: 'u1' }))).status).toBe(400);
    expect((await route.POST(request('/api/history', { method: 'POST', body: {}, uid: 'u1' }))).status).toBe(400);
    expect((await route.PATCH(request('/api/history', { method: 'PATCH', body: { id: '../x' }, uid: 'u1' }))).status).toBe(400);
    expect((await route.DELETE(request('/api/history?id=..', { method: 'DELETE', uid: 'u1' }))).status).toBe(404);
  });

  it('drops non-https thumbnails', async () => {
    const route = await import('@/app/api/history/route');
    const res = await route.POST(
      request('/api/history', { method: 'POST', body: { ...channel('UCa'), channel_thumbnail_url: 'javascript:alert(1)' }, uid: 'u1' }),
    );
    expect((await res.json()).entry.channel_thumbnail_url).toBeNull();
  });

  it('answers 503 when the store fails', async () => {
    const data = await import('@/server/data');
    vi.spyOn(data.history, 'list').mockRejectedValue(new Error('firestore down'));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const route = await import('@/app/api/history/route');
    const res = await route.GET(request('/api/history', { uid: 'u1' }));
    expect(res.status).toBe(503);
  });

  it('re-verifies the cookie on every mutation (no verification cache)', async () => {
    const route = await import('@/app/api/history/route');
    await route.GET(request('/api/history', { uid: 'u1' }));
    await route.GET(request('/api/history', { uid: 'u1' }));
    expect(auth.verifySessionCookie).toHaveBeenCalledTimes(1);

    await route.POST(request('/api/history', { method: 'POST', body: channel('UCa'), uid: 'u1' }));
    await route.POST(request('/api/history', { method: 'POST', body: channel('UCb'), uid: 'u1' }));
    expect(auth.verifySessionCookie).toHaveBeenCalledTimes(3);
  });
});

describe('/api/feedback', () => {
  const valid = {
    feature_category: 'other',
    desired_features: 'A feature request that is long enough',
    channel_goals: 'Grow the channel with better insights',
    locale: 'en',
  };

  it('accepts anonymous feedback, stores no IP and notifies after the response', async () => {
    const { POST } = await import('@/app/api/feedback/route');
    const res = await POST(request('/api/feedback', { method: 'POST', body: valid, ip: '203.0.113.9' }));
    expect(res.status).toBe(200);
    expect(afterTasks).toHaveLength(1);
    await afterTasks[0]();
    expect(notify.sendFeedbackNotification).toHaveBeenCalledWith(expect.objectContaining({ email: 'Anonymous' }));
  });

  it('rejects non-string optional fields with 400 invalid_body (not 500)', async () => {
    const { POST } = await import('@/app/api/feedback/route');
    for (const extra of [{ channel_url: 123 }, { additional_context: { a: 1 } }, { channel_url: ['x'] }]) {
      const res = await POST(request('/api/feedback', { method: 'POST', body: { ...valid, ...extra }, ip: '203.0.113.20' }));
      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ error: 'invalid_body' });
    }
    expect(afterTasks).toHaveLength(0);
  });

  it('accepts only real YouTube https/http URLs as channel_url', async () => {
    const { POST } = await import('@/app/api/feedback/route');
    for (const channel_url of [
      'https://youtube.com.evil.example/x',
      'https://notyoutube.com/@x',
      'javascript://youtube.com/%0Aalert(1)',
      'data:text/html,youtube.com',
      'https://user@youtube.com/@x',
      `https://www.youtube.com/@${'a'.repeat(300)}`,
    ]) {
      const res = await POST(request('/api/feedback', { method: 'POST', body: { ...valid, channel_url }, ip: '203.0.113.21' }));
      expect(res.status, channel_url).toBe(400);
      expect(await res.json()).toEqual({ error: 'invalid_channel_url' });
    }
    const ok = await POST(
      request('/api/feedback', { method: 'POST', body: { ...valid, channel_url: 'https://www.youtube.com/@creator' }, ip: '203.0.113.22' }),
    );
    expect(ok.status).toBe(200);
  });

  it('records the uid and email of a signed-in user', async () => {
    const data = await import('@/server/data');
    const create = vi.spyOn(data.feedback, 'create');
    const { POST } = await import('@/app/api/feedback/route');
    const res = await POST(request('/api/feedback', { method: 'POST', body: valid, uid: 'u1' }));
    expect(res.status).toBe(200);
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({ uid: 'u1', email: 'u1@example.com', category: 'other', locale: 'en' }),
    );
    const stored = create.mock.calls[0][0] as unknown as Record<string, unknown>;
    expect(Object.values(stored)).not.toContain('203.0.113.9');
  });

  it(`rate limits per IP: ${FEEDBACK_HOURLY_LIMIT}/hour`, async () => {
    const { POST } = await import('@/app/api/feedback/route');
    for (let i = 0; i < FEEDBACK_HOURLY_LIMIT; i++) {
      expect((await POST(request('/api/feedback', { method: 'POST', body: valid, ip: '9.9.9.9' }))).status).toBe(200);
    }
    const limited = await POST(request('/api/feedback', { method: 'POST', body: valid, ip: '9.9.9.9' }));
    expect(limited.status).toBe(429);
    expect(await limited.json()).toMatchObject({ error: 'rate_limit_hourly', retryAfterMinutes: expect.any(Number) });
    expect((await POST(request('/api/feedback', { method: 'POST', body: valid, ip: '8.8.8.8' }))).status).toBe(200);
  });

  it(`rate limits per day: ${FEEDBACK_DAILY_LIMIT}/day`, async () => {
    const data = await import('@/server/data');
    for (let i = 0; i < FEEDBACK_DAILY_LIMIT; i++) {
      await data.usage.checkAndIncrement({ kind: 'uid', id: 'u9' }, FEEDBACK_DAILY_LIMIT, 'feedback');
    }
    const { POST } = await import('@/app/api/feedback/route');
    const limited = await POST(request('/api/feedback', { method: 'POST', body: valid, uid: 'u9' }));
    expect(limited.status).toBe(429);
    expect(await limited.json()).toMatchObject({ error: 'rate_limit_daily' });
  });

  it('is CSRF guarded: cross-origin 403, missing token 403, non-JSON 415', async () => {
    const { POST } = await import('@/app/api/feedback/route');
    expect((await POST(request('/api/feedback', { method: 'POST', body: valid, origin: 'https://evil.example' }))).status).toBe(403);
    expect((await POST(request('/api/feedback', { method: 'POST', body: valid, csrf: null }))).status).toBe(403);
    expect((await POST(request('/api/feedback', { method: 'POST', body: valid, contentType: 'text/plain' }))).status).toBe(415);
  });

  it('validates the payload without using the allowance', async () => {
    const { POST } = await import('@/app/api/feedback/route');
    const bad = await POST(request('/api/feedback', { method: 'POST', body: { ...valid, feature_category: 'nope' }, ip: '1.1.1.1' }));
    expect(bad.status).toBe(400);
    for (let i = 0; i < FEEDBACK_HOURLY_LIMIT; i++) {
      expect((await POST(request('/api/feedback', { method: 'POST', body: valid, ip: '1.1.1.1' }))).status).toBe(200);
    }
  });

  it('gives the allowance back when the store fails', async () => {
    const data = await import('@/server/data');
    vi.spyOn(data.feedback, 'create').mockRejectedValueOnce(new Error('down'));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { POST } = await import('@/app/api/feedback/route');
    expect((await POST(request('/api/feedback', { method: 'POST', body: valid, ip: '7.7.7.7' }))).status).toBe(500);
    for (let i = 0; i < FEEDBACK_HOURLY_LIMIT; i++) {
      expect((await POST(request('/api/feedback', { method: 'POST', body: valid, ip: '7.7.7.7' }))).status).toBe(200);
    }
  });

  it('no longer exposes a GET listing', async () => {
    const route = (await import('@/app/api/feedback/route')) as Record<string, unknown>;
    expect(route.GET).toBeUndefined();
  });
});

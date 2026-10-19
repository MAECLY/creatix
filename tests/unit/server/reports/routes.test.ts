import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { REPORTS_MAX_SUBSCRIPTIONS } from '@/config/limits';

/**
 * API permission tests for /api/reports, /api/reports/unsubscribe and the
 * cron routes, with the real session seam (firebase-admin mocked so
 * `session-<uid>` cookies verify as that uid) and the YouTube API stubbed.
 */

const auth = vi.hoisted(() => ({
  verifySessionCookie: vi.fn(),
  getUser: vi.fn(),
}));

vi.mock('@/server/firebase/admin', () => ({
  getAdminAuth: () => auth,
  isAdminConfigured: () => true,
}));

const ORIGIN = 'http://localhost:3000';
const CSRF = 'r'.repeat(43);
const CRON_SECRET = 'cron-secret-for-unit-tests-0123456789';

interface Init {
  method?: string;
  body?: unknown;
  uid?: string;
  origin?: string | null;
  csrf?: string | null;
  contentType?: string | null;
  headers?: Record<string, string>;
}

function request(path: string, init: Init = {}) {
  const headers: Record<string, string> = { ...init.headers };
  if (init.contentType !== null) headers['content-type'] = init.contentType ?? 'application/json';
  if (init.origin !== null) headers.origin = init.origin ?? ORIGIN;
  if (init.csrf !== null) headers['x-csrf-token'] = init.csrf ?? CSRF;
  const cookies = [`creatix_csrf=${CSRF}`];
  if (init.uid) cookies.push(`__session=session-${init.uid}`);
  headers.cookie = cookies.join('; ');
  return new NextRequest(new URL(path, ORIGIN), {
    method: init.method ?? 'GET',
    headers,
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
}

/** YouTube stub: every UC… id exists; @handles resolve to UC + padded handle. */
function stubYouTube() {
  const calls: string[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: URL | string) => {
      const url = new URL(String(input));
      const endpoint = url.pathname.split('/').pop()!;
      calls.push(endpoint);
      if (endpoint === 'search') {
        const q = url.searchParams.get('q')!.replace(/^@/, '');
        return Response.json({ items: [{ snippet: { channelId: `UC${q.padEnd(22, '0').slice(0, 22)}` } }] });
      }
      if (endpoint === 'channels') {
        const ids = (url.searchParams.get('id') ?? '').split(',').filter((id) => id.startsWith('UC') && !id.includes('missing'));
        return Response.json({
          items: ids.map((id) => ({ id, snippet: { title: `Title ${id}` }, statistics: { viewCount: '1', videoCount: '1', subscriberCount: '1' } })),
        });
      }
      return Response.json({ items: [] });
    }),
  );
  return calls;
}

beforeEach(() => {
  vi.resetModules();
  vi.stubEnv('YOUTUBE_API_KEY', 'test-key');
  vi.stubEnv('CRON_SECRET', CRON_SECRET);
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'info').mockImplementation(() => {});
  auth.verifySessionCookie.mockReset().mockImplementation(async (cookie: string) => {
    const match = /^session-(.+)$/.exec(cookie);
    if (!match) throw Object.assign(new Error('forged'), { code: 'auth/argument-error' });
    return { uid: match[1], email: `${match[1]}@example.com`, email_verified: true, firebase: { sign_in_provider: 'password' } };
  });
  auth.getUser.mockReset().mockImplementation(async (uid: string) => ({
    uid,
    email: `${uid}@example.com`,
    emailVerified: !uid.startsWith('unverified'),
    displayName: null,
    photoURL: null,
    providerData: [],
  }));
});

const add = (route: typeof import('@/app/api/reports/route'), uid: string, channel: string, frequency = 'weekly') =>
  route.POST(request('/api/reports', { method: 'POST', uid, body: { channel, frequency, locale: 'en' } }));

describe('/api/reports permissions', () => {
  it('answers 401 to every method without a session', async () => {
    const route = await import('@/app/api/reports/route');
    expect((await route.GET(request('/api/reports'))).status).toBe(401);
    expect((await route.POST(request('/api/reports', { method: 'POST', body: { channel: '@a', frequency: 'weekly' } }))).status).toBe(401);
    expect((await route.PATCH(request('/api/reports', { method: 'PATCH', body: { channelId: 'UCa', frequency: 'weekly' } }))).status).toBe(401);
    expect((await route.DELETE(request('/api/reports?channelId=UCa', { method: 'DELETE' }))).status).toBe(401);
  });

  it('rejects mutations without CSRF protection', async () => {
    const route = await import('@/app/api/reports/route');
    const body = { channel: '@abc', frequency: 'weekly' };
    expect((await route.POST(request('/api/reports', { method: 'POST', uid: 'u1', body, origin: 'https://evil.example' }))).status).toBe(403);
    expect((await route.POST(request('/api/reports', { method: 'POST', uid: 'u1', body, csrf: null }))).status).toBe(403);
    expect((await route.POST(request('/api/reports', { method: 'POST', uid: 'u1', body, contentType: 'text/plain' }))).status).toBe(415);
    expect((await route.DELETE(request('/api/reports?channelId=UCa', { method: 'DELETE', uid: 'u1', csrf: 'x'.repeat(43) }))).status).toBe(403);
  });

  it('adds, lists, updates and removes a subscription', async () => {
    const calls = stubYouTube();
    const route = await import('@/app/api/reports/route');
    const res = await add(route, 'u1', 'https://www.youtube.com/@creatixfixture');
    expect(res.status).toBe(201);
    const { subscription } = await res.json();
    expect(subscription).toMatchObject({ title: expect.stringContaining('Title UC'), frequency: 'weekly', locale: 'en', lastSentAt: null });
    expect(subscription).not.toHaveProperty('snapshot');
    expect(calls).toEqual(['search', 'channels']);

    const list = await (await route.GET(request('/api/reports', { uid: 'u1' }))).json();
    expect(list).toMatchObject({ limit: REPORTS_MAX_SUBSCRIPTIONS, subscriptions: [{ channelId: subscription.channelId }] });

    const patched = await route.PATCH(
      request('/api/reports', { method: 'PATCH', uid: 'u1', body: { channelId: subscription.channelId, frequency: 'monthly' } }),
    );
    expect(patched.status).toBe(200);
    expect((await patched.json()).subscription.frequency).toBe('monthly');

    const removed = await route.DELETE(request(`/api/reports?channelId=${subscription.channelId}`, { method: 'DELETE', uid: 'u1' }));
    expect(removed.status).toBe(200);
    expect((await (await route.GET(request('/api/reports', { uid: 'u1' }))).json()).subscriptions).toEqual([]);
  });

  it('keeps the regular cadence when the frequency is toggled', async () => {
    const route = await import('@/app/api/reports/route');
    const data = await import('@/server/data');
    const { firstSendAt, nextSendAfter } = await import('@/server/reports/schedule');
    await data.reports.add('u1', { channelId: 'UCa', title: 'A', frequency: 'weekly', locale: 'en', nextSendAt: new Date() });
    const sentAt = new Date();
    const regular = nextSendAfter(sentAt, 'weekly');
    await data.reports.markSent('u1', 'UCa', { lastSentAt: sentAt, nextSendAt: regular, snapshot: null });

    const patch = async (frequency: string, locale?: string) => {
      const res = await route.PATCH(
        request('/api/reports', { method: 'PATCH', uid: 'u1', body: { channelId: 'UCa', frequency, ...(locale ? { locale } : {}) } }),
      );
      expect(res.status).toBe(200);
      return (await res.json()).subscription as { nextSendAt: string; locale: string; frequency: string };
    };

    expect((await patch('weekly')).nextSendAt).toBe(regular.toISOString());
    const monthly = await patch('monthly');
    expect(monthly.nextSendAt).toBe(nextSendAfter(sentAt, 'monthly').toISOString());
    const weekly = await patch('weekly');
    expect(weekly.nextSendAt).toBe(regular.toISOString());
    expect(Date.parse(weekly.nextSendAt)).toBeGreaterThan(firstSendAt(new Date()).getTime());
    // The locale only changes when it is sent.
    expect(weekly.locale).toBe('en');
    expect((await patch('weekly', 'es')).locale).toBe('es');
  });

  it("never reaches another user's subscriptions", async () => {
    stubYouTube();
    const route = await import('@/app/api/reports/route');
    const { subscription } = await (await add(route, 'owner', 'UCownerChannel0000000001')).json();

    expect((await (await route.GET(request('/api/reports', { uid: 'intruder' }))).json()).subscriptions).toEqual([]);
    const del = await route.DELETE(request(`/api/reports?channelId=${subscription.channelId}`, { method: 'DELETE', uid: 'intruder' }));
    expect(del.status).toBe(404);
    const patch = await route.PATCH(
      request('/api/reports', { method: 'PATCH', uid: 'intruder', body: { channelId: subscription.channelId, frequency: 'monthly' } }),
    );
    expect(patch.status).toBe(404);
    expect((await (await route.GET(request('/api/reports', { uid: 'owner' }))).json()).subscriptions).toHaveLength(1);
  });

  it('requires a verified email', async () => {
    stubYouTube();
    const route = await import('@/app/api/reports/route');
    const res = await add(route, 'unverified-1', '@abcdef');
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: 'email_not_verified' });
  });

  it(`allows at most ${REPORTS_MAX_SUBSCRIPTIONS} subscriptions and one per channel`, async () => {
    stubYouTube();
    const route = await import('@/app/api/reports/route');
    expect((await add(route, 'u1', 'UCchannel000000000000001')).status).toBe(201);
    const dup = await add(route, 'u1', 'UCchannel000000000000001');
    expect(dup.status).toBe(409);
    expect(await dup.json()).toEqual({ error: 'already_subscribed' });
    for (let i = 2; i <= REPORTS_MAX_SUBSCRIPTIONS; i++) {
      expect((await add(route, 'u1', `UCchannel00000000000000${i}`)).status).toBe(201);
    }
    const over = await add(route, 'u1', 'UCchannel000000000000009');
    expect(over.status).toBe(409);
    expect((await over.json()).error).toBe('limit_reached');
  });

  it('validates the input and reports unknown channels', async () => {
    stubYouTube();
    const route = await import('@/app/api/reports/route');
    expect((await add(route, 'u1', 'not a channel!')).status).toBe(400);
    expect((await add(route, 'u1', '@abcdef', 'daily')).status).toBe(400);
    const missing = await add(route, 'u1', 'UCmissing000000000000000');
    expect(missing.status).toBe(404);
    expect(await missing.json()).toEqual({ error: 'channel_not_found' });
  });
});

describe('/api/reports/unsubscribe', () => {
  async function subscribedWithToken() {
    const data = await import('@/server/data');
    const { createUnsubscribeToken, hashUnsubscribeToken } = await import('@/server/reports/tokens');
    await data.reports.add('u1', { channelId: 'UCa', title: 'My <Channel>', frequency: 'weekly', locale: 'es', nextSendAt: new Date() });
    const token = createUnsubscribeToken();
    const [sub] = await data.reports.list('u1');
    await data.reports.claim('u1', 'UCa', sub.nextSendAt, new Date(), hashUnsubscribeToken(token));
    return { data, token };
  }

  it('GET shows a confirmation page and changes nothing', async () => {
    const { data, token } = await subscribedWithToken();
    const route = await import('@/app/api/reports/unsubscribe/route');
    const res = await route.GET(new Request(`${ORIGIN}/api/reports/unsubscribe?token=${token}&lang=es`));
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('text/html');
    const html = await res.text();
    expect(html).toContain('method="post"');
    expect(html).toContain('My &lt;Channel&gt;');
    expect(await data.reports.list('u1')).toHaveLength(1);
  });

  it('POST (one-click, no login, no CSRF) deletes the subscription', async () => {
    const { data, token } = await subscribedWithToken();
    const route = await import('@/app/api/reports/unsubscribe/route');
    const res = await route.POST(
      new Request(`${ORIGIN}/api/reports/unsubscribe?token=${token}`, {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: 'List-Unsubscribe=One-Click',
      }),
    );
    expect(res.status).toBe(200);
    expect(await data.reports.list('u1')).toEqual([]);
    // The link is single use.
    const again = await route.POST(new Request(`${ORIGIN}/api/reports/unsubscribe?token=${token}`, { method: 'POST' }));
    expect(again.status).toBe(404);
  });

  it('rejects malformed and unknown tokens', async () => {
    await subscribedWithToken();
    const route = await import('@/app/api/reports/unsubscribe/route');
    expect((await route.GET(new Request(`${ORIGIN}/api/reports/unsubscribe?token=short`))).status).toBe(404);
    expect((await route.GET(new Request(`${ORIGIN}/api/reports/unsubscribe`))).status).toBe(404);
    expect((await route.POST(new Request(`${ORIGIN}/api/reports/unsubscribe?token=${'a'.repeat(43)}`, { method: 'POST' }))).status).toBe(404);
  });
});

describe('cron routes', () => {
  const cronRequest = (path: string, authorization?: string) =>
    new Request(`${ORIGIN}${path}`, { headers: authorization ? { authorization } : {} });

  for (const path of ['/api/cron/reports', '/api/cron/cleanup']) {
    it(`${path}: 401 without or with a wrong secret`, async () => {
      const route = path.endsWith('reports') ? await import('@/app/api/cron/reports/route') : await import('@/app/api/cron/cleanup/route');
      expect((await route.GET(cronRequest(path))).status).toBe(401);
      expect((await route.GET(cronRequest(path, `Bearer ${CRON_SECRET}x`))).status).toBe(401);
      expect((await route.GET(cronRequest(path, CRON_SECRET))).status).toBe(401);
      expect((await route.GET(cronRequest(path, `bearer ${CRON_SECRET}`))).status).toBe(401);
    });

    it(`${path}: 503 when CRON_SECRET is not configured`, async () => {
      vi.stubEnv('CRON_SECRET', '');
      const route = path.endsWith('reports') ? await import('@/app/api/cron/reports/route') : await import('@/app/api/cron/cleanup/route');
      expect((await route.GET(cronRequest(path, 'Bearer '))).status).toBe(503);
    });

    it(`${path}: 200 with the right secret`, async () => {
      const route = path.endsWith('reports') ? await import('@/app/api/cron/reports/route') : await import('@/app/api/cron/cleanup/route');
      const res = await route.GET(cronRequest(path, `Bearer ${CRON_SECRET}`));
      expect(res.status).toBe(200);
      expect(await res.json()).toMatchObject({ ok: true });
    });
  }

  it('compares the secret in constant time over equal-length digests', async () => {
    const { isAuthorizedCronHeader, checkCronAuth } = await import('@/server/cron');
    expect(isAuthorizedCronHeader(`Bearer ${CRON_SECRET}`, CRON_SECRET)).toBe(true);
    expect(isAuthorizedCronHeader(`Bearer ${CRON_SECRET.slice(0, -1)}`, CRON_SECRET)).toBe(false);
    expect(isAuthorizedCronHeader(null, CRON_SECRET)).toBe(false);
    // A too-short secret is treated as not configured.
    expect(checkCronAuth(cronRequest('/x', 'Bearer short'), { CRON_SECRET: 'short' })?.status).toBe(503);
  });
});

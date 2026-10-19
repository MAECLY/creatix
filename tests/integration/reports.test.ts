import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { Timestamp, type Firestore } from 'firebase-admin/firestore';
import { EMAIL_REPORT_DAILY_LIMIT } from '@/config/limits';
import { clearFirestore, PROJECT_ID, signIn, signUp, uniqueEmail } from './emulator';

/**
 * Scheduled reports and the cleanup job against the Auth and Firestore
 * emulators: report API on real session cookies, the cron's due selection and
 * budget deferral, the cleanup of expired documents, one-click unsubscribe and
 * account deletion. The YouTube API is a local stub (YOUTUBE_API_BASE_URL).
 */

const afterTasks = vi.hoisted(() => [] as Array<() => unknown>);
vi.mock('next/server', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/server')>()),
  after: (task: () => unknown) => {
    afterTasks.push(task);
  },
}));

process.env.FIREBASE_PROJECT_ID = PROJECT_ID;
process.env.APP_URL = 'http://localhost:3000';
process.env.CRON_SECRET = 'integration-cron-secret-0123456789';

const ORIGIN = 'http://localhost:3000';
const CSRF = 'e'.repeat(43);
const PASSWORD = 'Sup3r-secret!';
const CHANNEL_ID = 'UCintegrationChannel0001';

let db: Firestore;
let youtube: Server;
let routes: {
  session: typeof import('@/app/api/auth/session/route');
  reports: typeof import('@/app/api/reports/route');
  unsubscribe: typeof import('@/app/api/reports/unsubscribe/route');
  cronReports: typeof import('@/app/api/cron/reports/route');
  cronCleanup: typeof import('@/app/api/cron/cleanup/route');
  remove: typeof import('@/app/api/auth/delete/route');
};

beforeAll(async () => {
  youtube = createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    const endpoint = url.pathname.split('/').pop();
    const ids = (url.searchParams.get('id') ?? '').split(',').filter(Boolean);
    const body =
      endpoint === 'channels'
        ? { items: ids.map((id) => ({ id, snippet: { title: `Title ${id}` }, statistics: { viewCount: '10', videoCount: '2', subscriberCount: '5' } })) }
        : { items: [] };
    res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(body));
  });
  await new Promise<void>((resolve) => youtube.listen(0, '127.0.0.1', resolve));
  process.env.YOUTUBE_API_KEY = 'integration-key';
  process.env.YOUTUBE_API_BASE_URL = `http://127.0.0.1:${(youtube.address() as AddressInfo).port}`;

  db = (await import('@/server/firebase/admin')).getAdminFirestore();
  routes = {
    session: await import('@/app/api/auth/session/route'),
    reports: await import('@/app/api/reports/route'),
    unsubscribe: await import('@/app/api/reports/unsubscribe/route'),
    cronReports: await import('@/app/api/cron/reports/route'),
    cronCleanup: await import('@/app/api/cron/cleanup/route'),
    remove: await import('@/app/api/auth/delete/route'),
  };
});

afterAll(async () => {
  await new Promise<void>((resolve) => youtube.close(() => resolve()));
});

beforeEach(async () => {
  afterTasks.length = 0;
  vi.spyOn(console, 'info').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  await clearFirestore();
});

function req(path: string, { method = 'GET', body, cookie = '' }: { method?: string; body?: unknown; cookie?: string } = {}) {
  return new NextRequest(`${ORIGIN}${path}`, {
    method,
    headers: {
      'content-type': 'application/json',
      origin: ORIGIN,
      'x-csrf-token': CSRF,
      cookie: [`creatix_csrf=${CSRF}`, cookie].filter(Boolean).join('; '),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

async function verifiedUser() {
  const email = uniqueEmail('reports');
  const { idToken, localId } = await signUp(email, PASSWORD);
  const { getAdminAuth } = await import('@/server/firebase/admin');
  await getAdminAuth().updateUser(localId, { emailVerified: true });
  const res = await routes.session.POST(req('/api/auth/session', { method: 'POST', body: { idToken } }));
  const cookie = res.headers.getSetCookie().find((c) => c.startsWith('__session='))!.split(';')[0];
  return { email, uid: localId, cookie };
}

const subscribe = (cookie: string, channel = CHANNEL_ID, frequency = 'weekly') =>
  routes.reports.POST(req('/api/reports', { method: 'POST', cookie, body: { channel, frequency, locale: 'en' } }));

describe('report subscriptions on Firestore', () => {
  it('stores reports/{uid}/channels/{channelId} with the schedule and no statistics', async () => {
    const { uid, cookie } = await verifiedUser();
    const res = await subscribe(cookie);
    expect(res.status).toBe(201);

    const doc = await db.doc(`reports/${uid}/channels/${CHANNEL_ID}`).get();
    expect(doc.exists).toBe(true);
    expect(doc.get('title')).toBe(`Title ${CHANNEL_ID}`);
    expect(doc.get('frequency')).toBe('weekly');
    expect(doc.get('locale')).toBe('en');
    expect(doc.get('nextSendAt')).toBeInstanceOf(Timestamp);
    expect(doc.get('snapshot')).toBeNull();
    expect(doc.get('unsubscribeTokenHashes')).toEqual([]);
    expect((await db.doc(`reports/${uid}`).get()).exists).toBe(true);

    const list = await (await routes.reports.GET(req('/api/reports', { cookie }))).json();
    expect(list.subscriptions).toHaveLength(1);
  });

  it("keeps users apart and refuses unverified emails", async () => {
    const owner = await verifiedUser();
    const other = await verifiedUser();
    await subscribe(owner.cookie);
    expect((await (await routes.reports.GET(req('/api/reports', { cookie: other.cookie }))).json()).subscriptions).toEqual([]);
    const del = await routes.reports.DELETE(req(`/api/reports?channelId=${CHANNEL_ID}`, { method: 'DELETE', cookie: other.cookie }));
    expect(del.status).toBe(404);
    expect((await db.doc(`reports/${owner.uid}/channels/${CHANNEL_ID}`).get()).exists).toBe(true);

    const email = uniqueEmail('unverified');
    const { idToken } = await signUp(email, PASSWORD);
    const session = await routes.session.POST(req('/api/auth/session', { method: 'POST', body: { idToken } }));
    const cookie = session.headers.getSetCookie().find((c) => c.startsWith('__session='))!.split(';')[0];
    expect((await subscribe(cookie)).status).toBe(403);
  });

  it('account deletion removes reports/{uid} with its channels', async () => {
    const { uid, email, cookie } = await verifiedUser();
    await subscribe(cookie);
    await subscribe(cookie, 'UCintegrationChannel0002', 'monthly');
    expect((await db.collection(`reports/${uid}/channels`).get()).size).toBe(2);

    const { idToken } = await signIn(email, PASSWORD);
    const res = await routes.remove.POST(req('/api/auth/delete', { method: 'POST', body: { idToken }, cookie }));
    expect(res.status).toBe(200);
    expect((await db.collection(`reports/${uid}/channels`).get()).size).toBe(0);
    expect((await db.doc(`reports/${uid}`).get()).exists).toBe(false);
  });
});

describe('report cron on Firestore', () => {
  const NOW = new Date('2026-10-19T14:00:00.000Z');

  async function seed(uid: string, channelId: string, nextSendAt: Date) {
    const { reports } = await import('@/server/data');
    await reports.add(uid, { channelId, title: channelId, frequency: 'weekly', locale: 'es', nextSendAt });
  }

  it('selects only due subscriptions (collection group by nextSendAt) and defers those over the budget', async () => {
    const data = await import('@/server/data');
    const { runReportCron } = await import('@/server/reports/cron');
    // Leave room for exactly 2 reports today.
    for (let i = 0; i < EMAIL_REPORT_DAILY_LIMIT - 2; i++) {
      await data.usage.checkAndIncrement({ kind: 'global', id: 'resend-report' }, EMAIL_REPORT_DAILY_LIMIT, 'emailReport');
    }
    await seed('a', 'UCdue00000000000000000001', new Date('2026-10-17T00:00:00Z'));
    await seed('b', 'UCdue00000000000000000002', new Date('2026-10-18T00:00:00Z'));
    await seed('c', 'UCdue00000000000000000003', new Date('2026-10-19T00:00:00Z'));
    await seed('d', 'UCnotdue0000000000000004', new Date('2026-10-20T00:00:00Z'));

    const send = vi.fn(async () => ({ ok: true as const, id: 'x', transport: 'resend' as const }));
    const summary = await runReportCron({
      now: NOW,
      send,
      lookupOwner: async (uid) => ({ email: `${uid}@example.com`, emailVerified: true }),
      fetchTopRecentVideos: async () => [],
      appUrl: ORIGIN,
    });
    expect(summary).toMatchObject({ budget: 2, due: 3, sent: 2, deferred: 1 });

    const doc = (uid: string, id: string) => db.doc(`reports/${uid}/channels/${id}`).get();
    // Oldest due first: a and b are sent, c waits for tomorrow, d was not due.
    const a = await doc('a', 'UCdue00000000000000000001');
    expect(a.get('lastSentAt').toDate().toISOString()).toBe(NOW.toISOString());
    expect(a.get('nextSendAt').toDate().toISOString()).toBe('2026-10-26T00:00:00.000Z');
    expect(a.get('snapshot')).toMatchObject({ subscriberCount: 5, viewCount: 10, videoCount: 2 });
    expect(a.get('unsubscribeTokenHashes')).toHaveLength(1);
    const c = await doc('c', 'UCdue00000000000000000003');
    expect(c.get('lastSentAt')).toBeNull();
    expect(c.get('nextSendAt').toDate().toISOString()).toBe('2026-10-20T00:00:00.000Z');
    const d = await doc('d', 'UCnotdue0000000000000004');
    expect(d.get('nextSendAt').toDate().toISOString()).toBe('2026-10-20T00:00:00.000Z');
    expect(d.get('lastSentAt')).toBeNull();
  });

  it('claims a subscription once: a second claim with the old nextSendAt fails', async () => {
    const { reports } = await import('@/server/data');
    await seed('a', 'UCclaim0000000000000000001', new Date('2026-10-19T00:00:00Z'));
    const [due] = await reports.listDue(NOW, 10);
    const lease = new Date(NOW.getTime() + 3_600_000);
    expect(await reports.claim('a', due.channelId, due.nextSendAt, lease, 'h1')).toBe(true);
    expect(await reports.claim('a', due.channelId, due.nextSendAt, lease, 'h2')).toBe(false);
    expect(await reports.listDue(NOW, 10)).toEqual([]);
  });

  it('a frequency toggle keeps the cadence and a sent report refreshes the title', async () => {
    const { reports } = await import('@/server/data');
    const { nextSendOnFrequencyChange } = await import('@/server/reports/schedule');
    await seed('t', 'UCtoggle00000000000000001', new Date('2026-10-19T00:00:00Z'));
    await reports.markSent('t', 'UCtoggle00000000000000001', {
      lastSentAt: NOW,
      nextSendAt: new Date('2026-10-26T00:00:00Z'),
      snapshot: null,
      title: 'Fresh title',
    });
    const ref = db.doc('reports/t/channels/UCtoggle00000000000000001');
    expect((await ref.get()).get('title')).toBe('Fresh title');

    const later = new Date('2026-10-20T10:00:00Z');
    const toMonthly = await reports.update('t', 'UCtoggle00000000000000001', {
      frequency: 'monthly',
      nextSendAt: (current) => nextSendOnFrequencyChange(current, 'monthly', later),
    });
    expect(toMonthly?.nextSendAt).toBe('2026-11-19T00:00:00.000Z');
    const toWeekly = await reports.update('t', 'UCtoggle00000000000000001', {
      frequency: 'weekly',
      nextSendAt: (current) => nextSendOnFrequencyChange(current, 'weekly', later),
    });
    expect(toWeekly?.nextSendAt).toBe('2026-10-26T00:00:00.000Z');
    const stored = await ref.get();
    expect(stored.get('nextSendAt').toDate().toISOString()).toBe('2026-10-26T00:00:00.000Z');
    expect(stored.get('frequency')).toBe('weekly');
    expect(stored.get('locale')).toBe('es');
  });

  it('the cron route runs with the secret and answers 401 without it', async () => {
    const bearer = { authorization: `Bearer ${process.env.CRON_SECRET}` };
    expect((await routes.cronReports.GET(new Request(`${ORIGIN}/api/cron/reports`))).status).toBe(401);
    const res = await routes.cronReports.GET(new Request(`${ORIGIN}/api/cron/reports`, { headers: bearer }));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true, due: 0, sent: 0 });
  });
});

describe('one-click unsubscribe on Firestore', () => {
  it('finds the subscription by token hash (collection group), confirms on GET and deletes on POST', async () => {
    const { reports } = await import('@/server/data');
    const { createUnsubscribeToken, hashUnsubscribeToken } = await import('@/server/reports/tokens');
    await reports.add('u1', { channelId: 'UCunsub0000000000000000001', title: 'Unsub', frequency: 'weekly', locale: 'en', nextSendAt: new Date() });
    const [sub] = await reports.list('u1');
    const token = createUnsubscribeToken();
    await reports.claim('u1', sub.channelId, sub.nextSendAt, new Date(), hashUnsubscribeToken(token));

    const stored = await db.doc(`reports/u1/channels/${sub.channelId}`).get();
    expect(JSON.stringify(stored.data())).not.toContain(token);

    const get = await routes.unsubscribe.GET(new Request(`${ORIGIN}/api/reports/unsubscribe?token=${token}`));
    expect(get.status).toBe(200);
    expect(await get.text()).toContain('Unsub');
    expect((await db.doc(`reports/u1/channels/${sub.channelId}`).get()).exists).toBe(true);

    const post = await routes.unsubscribe.POST(
      new Request(`${ORIGIN}/api/reports/unsubscribe?token=${token}`, {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: 'List-Unsubscribe=One-Click',
      }),
    );
    expect(post.status).toBe(200);
    expect((await db.doc(`reports/u1/channels/${sub.channelId}`).get()).exists).toBe(false);
  });
});

describe('cleanup cron on Firestore', () => {
  it('deletes only expired usage and handle cache docs and clears snapshots older than 30 days', async () => {
    const now = new Date('2026-10-19T04:00:00.000Z');
    const past = Timestamp.fromMillis(now.getTime() - 60_000);
    const future = Timestamp.fromMillis(now.getTime() + 60_000);
    await db.doc('usage/analysis_ip_old_20261016').set({ count: 3, expiresAt: past });
    await db.doc('usage/analysis_ip_new_20261019').set({ count: 1, expiresAt: future });
    await db.doc('channelHandleCache/old').set({ channelId: 'UCold', updatedAt: past, expiresAt: past });
    await db.doc('channelHandleCache/new').set({ channelId: 'UCnew', updatedAt: past, expiresAt: future });
    const snap = (days: number) => ({
      subscriberCount: 1,
      viewCount: 1,
      videoCount: 1,
      capturedAt: Timestamp.fromMillis(now.getTime() - days * 86_400_000),
    });
    await db.doc('reports/u1/channels/UCstale').set({ frequency: 'monthly', nextSendAt: future, snapshot: snap(31) });
    await db.doc('reports/u1/channels/UCfresh').set({ frequency: 'weekly', nextSendAt: future, snapshot: snap(7) });

    const { runCleanup } = await import('@/server/reports/cleanup');
    expect(await runCleanup(now)).toEqual({ usage: 1, channelHandleCache: 1, snapshots: 1, errors: [] });

    expect((await db.doc('usage/analysis_ip_old_20261016').get()).exists).toBe(false);
    expect((await db.doc('usage/analysis_ip_new_20261019').get()).exists).toBe(true);
    expect((await db.doc('channelHandleCache/old').get()).exists).toBe(false);
    expect((await db.doc('channelHandleCache/new').get()).exists).toBe(true);
    expect((await db.doc('reports/u1/channels/UCstale').get()).get('snapshot')).toBeNull();
    expect((await db.doc('reports/u1/channels/UCfresh').get()).get('snapshot')).not.toBeNull();
  });

  it('deletes in bounded batches', async () => {
    const now = new Date('2026-10-19T04:00:00.000Z');
    const past = Timestamp.fromMillis(now.getTime() - 60_000);
    const batch = db.batch();
    for (let i = 0; i < 7; i++) batch.set(db.doc(`usage/bulk_${i}`), { count: 1, expiresAt: past });
    await batch.commit();
    const { maintenance } = await import('@/server/data');
    expect(await maintenance.deleteExpired('usage', now, 3, 2)).toBe(6);
    expect((await db.collection('usage').get()).size).toBe(1);
    expect(await maintenance.deleteExpired('usage', now, 3, 2)).toBe(1);
  });

  it('the cleanup route needs the cron secret', async () => {
    expect((await routes.cronCleanup.GET(new Request(`${ORIGIN}/api/cron/cleanup`, { headers: { authorization: 'Bearer nope' } }))).status).toBe(401);
    const res = await routes.cronCleanup.GET(
      new Request(`${ORIGIN}/api/cron/cleanup`, { headers: { authorization: `Bearer ${process.env.CRON_SECRET}` } }),
    );
    expect(res.status).toBe(200);
  });
});

import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import type { Firestore } from 'firebase-admin/firestore';
import { FEEDBACK_HOURLY_LIMIT } from '@/config/limits';
import { clearFirestore, PROJECT_ID, signIn, signUp, uniqueEmail } from './emulator';

/**
 * /api/history, /api/feedback and account deletion against the Auth and
 * Firestore emulators: real session cookies, real documents.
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

const ORIGIN = 'http://localhost:3000';
const CSRF = 'd'.repeat(43);
const PASSWORD = 'Sup3r-secret!';

let db: Firestore;
let routes: {
  session: typeof import('@/app/api/auth/session/route');
  history: typeof import('@/app/api/history/route');
  feedback: typeof import('@/app/api/feedback/route');
  remove: typeof import('@/app/api/auth/delete/route');
};

beforeAll(async () => {
  db = (await import('@/server/firebase/admin')).getAdminFirestore();
  routes = {
    session: await import('@/app/api/auth/session/route'),
    history: await import('@/app/api/history/route'),
    feedback: await import('@/app/api/feedback/route'),
    remove: await import('@/app/api/auth/delete/route'),
  };
});

beforeEach(async () => {
  afterTasks.length = 0;
  vi.spyOn(console, 'info').mockImplementation(() => {});
  await clearFirestore();
});

function req(path: string, { method = 'GET', body, cookie = '', origin = ORIGIN, ip }: { method?: string; body?: unknown; cookie?: string; origin?: string; ip?: string } = {}) {
  return new NextRequest(`${ORIGIN}${path}`, {
    method,
    headers: {
      'content-type': 'application/json',
      origin,
      'x-csrf-token': CSRF,
      cookie: [`creatix_csrf=${CSRF}`, cookie].filter(Boolean).join('; '),
      ...(ip ? { 'x-real-ip': ip } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

async function signedInUser() {
  const email = uniqueEmail('data');
  const { idToken, localId } = await signUp(email, PASSWORD);
  const res = await routes.session.POST(req('/api/auth/session', { method: 'POST', body: { idToken } }));
  const cookie = res.headers.getSetCookie().find((c) => c.startsWith('__session='))!.split(';')[0];
  return { email, uid: localId, cookie };
}

const channel = (id: string) => ({
  channel_id: id,
  channel_title: `Channel ${id}`,
  channel_thumbnail_url: 'https://yt3.ggpht.com/a.jpg',
  subscriber_count: 5000,
  video_count: 12,
  search_url: `https://www.youtube.com/channel/${id}`,
});

describe('/api/history on Firestore', () => {
  it('adds, bookmarks and deletes entries in users/{uid}/history without statistics', async () => {
    const { uid, cookie } = await signedInUser();
    expect((await routes.history.POST(req('/api/history', { method: 'POST', body: channel('UCa'), cookie }))).status).toBe(200);
    expect((await routes.history.POST(req('/api/history', { method: 'POST', body: channel('UCb'), cookie }))).status).toBe(200);

    const doc = await db.doc(`users/${uid}/history/UCa`).get();
    expect(doc.get('title')).toBe('Channel UCa');
    expect(doc.data()).not.toHaveProperty('subscriber_count');
    // No field holds the statistics (the timestamp nanos may contain any digits).
    expect(Object.values(doc.data()!)).not.toContain(5000);
    expect(Object.values(doc.data()!)).not.toContain(12);

    const patched = await routes.history.PATCH(req('/api/history', { method: 'PATCH', body: { id: 'UCa' }, cookie }));
    expect((await patched.json()).entry.is_bookmarked).toBe(true);
    expect((await db.doc(`users/${uid}/history/UCa`).get()).get('bookmarked')).toBe(true);

    expect((await routes.history.DELETE(req('/api/history?id=UCb', { method: 'DELETE', cookie }))).status).toBe(200);
    const list = await (await routes.history.GET(req('/api/history', { cookie }))).json();
    expect(list.history.map((e: { id: string }) => e.id)).toEqual(['UCa']);

    expect((await routes.history.DELETE(req('/api/history', { method: 'DELETE', cookie }))).status).toBe(200);
    expect((await db.collection(`users/${uid}/history`).get()).size).toBe(0);
  });

  it('GET still returns a bookmark made before the 60 newest searches', async () => {
    const { cookie } = await signedInUser();
    expect((await routes.history.POST(req('/api/history', { method: 'POST', body: channel('UCold'), cookie }))).status).toBe(200);
    expect((await routes.history.PATCH(req('/api/history', { method: 'PATCH', body: { id: 'UCold' }, cookie }))).status).toBe(200);
    for (let i = 0; i < 60; i++) {
      await new Promise((resolve) => setTimeout(resolve, 2));
      expect((await routes.history.POST(req('/api/history', { method: 'POST', body: channel(`UCn${i}`), cookie }))).status).toBe(200);
    }
    const list = await (await routes.history.GET(req('/api/history', { cookie }))).json();
    expect(list.history).toHaveLength(51);
    expect(list.history.find((e: { id: string }) => e.id === 'UCold')).toMatchObject({ is_bookmarked: true });
  });

  it("never exposes or changes another user's history", async () => {
    const alice = await signedInUser();
    const bob = await signedInUser();
    await routes.history.POST(req('/api/history', { method: 'POST', body: channel('UCa'), cookie: alice.cookie }));

    expect(await (await routes.history.GET(req('/api/history', { cookie: bob.cookie }))).json()).toEqual({ history: [] });
    expect((await routes.history.PATCH(req('/api/history', { method: 'PATCH', body: { id: 'UCa' }, cookie: bob.cookie }))).status).toBe(404);
    expect((await routes.history.DELETE(req('/api/history?id=UCa', { method: 'DELETE', cookie: bob.cookie }))).status).toBe(404);
    expect((await db.doc(`users/${alice.uid}/history/UCa`).get()).get('bookmarked')).toBe(false);
  });

  it('rejects missing, forged and cross-origin requests', async () => {
    const { cookie } = await signedInUser();
    expect((await routes.history.GET(req('/api/history'))).status).toBe(401);
    expect((await routes.history.POST(req('/api/history', { method: 'POST', body: channel('UCa'), cookie: '__session=forged' }))).status).toBe(401);
    expect(
      (await routes.history.POST(req('/api/history', { method: 'POST', body: channel('UCa'), cookie, origin: 'https://evil.example' }))).status,
    ).toBe(403);
    expect((await db.collectionGroup('history').get()).size).toBe(0);
  });
});

describe('/api/feedback on Firestore', () => {
  const valid = {
    feature_category: 'other',
    desired_features: 'A feature request that is long enough',
    channel_goals: 'Grow the channel with better insights',
    locale: 'en',
  };

  it('writes feedback/{autoId} and counts in hashed usage docs (no raw IP anywhere)', async () => {
    const res = await routes.feedback.POST(req('/api/feedback', { method: 'POST', body: valid, ip: '198.51.100.23' }));
    expect(res.status).toBe(200);

    const feedback = await db.collection('feedback').get();
    expect(feedback.size).toBe(1);
    expect(feedback.docs[0].get('message')).toBe(valid.desired_features);
    expect(feedback.docs[0].get('uid')).toBeUndefined();

    const usageIds = (await db.collection('usage').get()).docs.map((d) => d.id).sort();
    expect(usageIds).toHaveLength(2);
    expect(usageIds[0]).toMatch(/^feedbackHour_ip_[0-9a-f]{32}_\d{10}$/);
    expect(usageIds[1]).toMatch(/^feedback_ip_[0-9a-f]{32}_\d{8}$/);
    const everything = JSON.stringify([...feedback.docs, ...(await db.collection('usage').get()).docs].map((d) => [d.id, d.data()]));
    expect(everything).not.toContain('198.51.100.23');
  });

  it('enforces the hourly limit with the Firestore counters', async () => {
    for (let i = 0; i < FEEDBACK_HOURLY_LIMIT; i++) {
      expect((await routes.feedback.POST(req('/api/feedback', { method: 'POST', body: valid, ip: '198.51.100.24' }))).status).toBe(200);
    }
    expect((await routes.feedback.POST(req('/api/feedback', { method: 'POST', body: valid, ip: '198.51.100.24' }))).status).toBe(429);
  });

  it('stores uid and email for signed-in users', async () => {
    const { uid, email, cookie } = await signedInUser();
    expect((await routes.feedback.POST(req('/api/feedback', { method: 'POST', body: valid, cookie }))).status).toBe(200);
    const doc = (await db.collection('feedback').where('uid', '==', uid).get()).docs[0];
    expect(doc.get('email')).toBe(email);
  });
});

describe('account deletion on Firestore', () => {
  it('removes users/{uid}, reports/{uid} and the feedback before deleting the Firebase user', async () => {
    const { uid, email, cookie } = await signedInUser();
    await routes.history.POST(req('/api/history', { method: 'POST', body: channel('UCa'), cookie }));
    await db.doc(`reports/${uid}`).set({ frequency: 'weekly' });
    await routes.feedback.POST(
      req('/api/feedback', {
        method: 'POST',
        cookie,
        body: { feature_category: 'other', desired_features: 'x'.repeat(25), channel_goals: 'y'.repeat(25) },
      }),
    );

    const { idToken } = await signIn(email, PASSWORD);
    const res = await routes.remove.POST(req('/api/auth/delete', { method: 'POST', body: { idToken }, cookie }));
    expect(res.status).toBe(200);

    expect((await db.collection(`users/${uid}/history`).get()).size).toBe(0);
    expect((await db.doc(`reports/${uid}`).get()).exists).toBe(false);
    expect((await db.collection('feedback').where('uid', '==', uid).get()).size).toBe(0);
    await expect(signIn(email, PASSWORD)).rejects.toThrow();
  });
});

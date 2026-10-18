import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { Timestamp, type Firestore } from 'firebase-admin/firestore';
import { YOUTUBE_DATA_RETENTION_MS } from '@/config/limits';
import { clearFirestore, PROJECT_ID } from './emulator';

/**
 * The Firestore stores against the Firestore emulator: document layout,
 * deterministic ids, transactions, expiry and deletes.
 */

process.env.FIREBASE_PROJECT_ID = PROJECT_ID;

let db: Firestore;
let mod: typeof import('@/server/data/firestore');

function clock(start: string) {
  let t = new Date(start).getTime();
  return { now: () => new Date(t), advance: (ms: number) => void (t += ms) };
}

beforeAll(async () => {
  const { getAdminFirestore } = await import('@/server/firebase/admin');
  db = getAdminFirestore();
  mod = await import('@/server/data/firestore');
});

beforeEach(async () => {
  await clearFirestore();
});

describe('factory', () => {
  it('selects Firestore when the emulator is running', async () => {
    const { resolveDataBackend } = await import('@/server/data');
    expect(resolveDataBackend()).toBe('firestore');
  });
});

describe('channelHandleCache', () => {
  it('stores only {channelId, updatedAt, expiresAt} under the lower-case handle', async () => {
    const c = clock('2026-10-18T10:00:00Z');
    const cache = mod.createFirestoreHandleCache(db, c.now);
    await cache.set({ handle: '@MrBeast', channelId: 'UC123' });

    const snap = await db.doc('channelHandleCache/mrbeast').get();
    expect(Object.keys(snap.data()!).sort()).toEqual(['channelId', 'expiresAt', 'updatedAt']);
    expect((snap.get('expiresAt') as Timestamp).toMillis() - (snap.get('updatedAt') as Timestamp).toMillis()).toBe(
      YOUTUBE_DATA_RETENTION_MS,
    );
    await expect(cache.get('MRBEAST')).resolves.toEqual({
      handle: 'mrbeast',
      channelId: 'UC123',
      updatedAt: '2026-10-18T10:00:00.000Z',
    });
  });

  it('treats entries past 30 days as misses (read-time expiry)', async () => {
    const c = clock('2026-10-18T10:00:00Z');
    const cache = mod.createFirestoreHandleCache(db, c.now);
    await cache.set({ handle: 'a', channelId: 'UC1' });
    c.advance(YOUTUBE_DATA_RETENTION_MS - 1);
    expect((await cache.get('a'))?.channelId).toBe('UC1');
    c.advance(1);
    await expect(cache.get('a')).resolves.toBeNull();
  });

  it('skips handles that cannot be document ids', async () => {
    const cache = mod.createFirestoreHandleCache(db);
    await cache.set({ handle: 'a/b', channelId: 'UC1' });
    await expect(cache.get('a/b')).resolves.toBeNull();
    expect((await db.collection('channelHandleCache').get()).size).toBe(0);
  });
});

describe('usage', () => {
  const secret = () => 'test-secret';

  it('counts atomically under concurrency and never stores the raw IP', async () => {
    const c = clock('2026-10-18T10:00:00Z');
    const usage = mod.createFirestoreUsageStore(db, secret, c.now);
    const ip = { kind: 'ip', id: '203.0.113.7' } as const;

    const results = await Promise.all(Array.from({ length: 8 }, () => usage.checkAndIncrement(ip, 5, 'analysis')));
    expect(results.filter((r) => r.allowed)).toHaveLength(5);
    expect(results.filter((r) => !r.allowed)).toHaveLength(3);

    const docs = (await db.collection('usage').get()).docs;
    expect(docs).toHaveLength(1);
    expect(docs[0].id).toMatch(/^analysis_ip_[0-9a-f]{32}_20261018$/);
    expect(docs[0].id).not.toContain('203.0.113.7');
    expect(JSON.stringify(docs[0].data())).not.toContain('203.0.113.7');
    expect(docs[0].get('count')).toBe(5);
    expect((docs[0].get('expiresAt') as Timestamp).toDate().toISOString()).toBe('2026-10-20T10:00:00.000Z');
  });

  it('release gives a unit back, never below zero', async () => {
    const usage = mod.createFirestoreUsageStore(db, secret);
    const uid = { kind: 'uid', id: 'u1' } as const;
    await usage.checkAndIncrement(uid, 2, 'api');
    await usage.checkAndIncrement(uid, 2, 'api');
    expect((await usage.checkAndIncrement(uid, 2, 'api')).allowed).toBe(false);
    await usage.release(uid, 'api');
    expect((await usage.checkAndIncrement(uid, 2, 'api')).allowed).toBe(true);
    await usage.release(uid, 'api');
    await usage.release(uid, 'api');
    await usage.release(uid, 'api');
    await usage.release({ kind: 'uid', id: 'never-counted' }, 'api');
    const counts = (await db.collection('usage').get()).docs.map((d) => d.get('count'));
    expect(counts).toEqual([0]);
  });

  it('keeps buckets, subjects and days apart; counters are shared across store instances', async () => {
    const c = clock('2026-10-18T23:30:00Z');
    const a = mod.createFirestoreUsageStore(db, secret, c.now);
    const b = mod.createFirestoreUsageStore(db, secret, c.now);
    const ip = { kind: 'ip', id: '1.1.1.1' } as const;
    await a.checkAndIncrement(ip, 1, 'analysis');
    // A second "instance" sees the same counter (global limits).
    expect((await b.checkAndIncrement(ip, 1, 'analysis')).allowed).toBe(false);
    expect((await b.checkAndIncrement(ip, 1, 'api')).allowed).toBe(true);
    expect((await b.checkAndIncrement({ kind: 'uid', id: '1.1.1.1' }, 1, 'analysis')).allowed).toBe(true);
    c.advance(60 * 60 * 1000);
    expect((await a.checkAndIncrement(ip, 1, 'analysis')).allowed).toBe(true);
  });
});

describe('users/{uid}/history', () => {
  const channel = (id: string) => ({
    channel_id: id,
    channel_title: `Channel ${id}`,
    channel_thumbnail_url: 'https://yt3.ggpht.com/a.jpg',
    subscriber_count: 123,
    video_count: 4,
    search_url: `https://www.youtube.com/channel/${id}`,
  });

  it('stores identity only (no statistics) and lists newest first', async () => {
    const c = clock('2026-10-18T10:00:00Z');
    const store = mod.createFirestoreHistoryStore(db, c.now);
    await store.upsert('u1', channel('UCa'));
    c.advance(1000);
    await store.upsert('u1', channel('UCb'));

    const doc = await db.doc('users/u1/history/UCa').get();
    expect(Object.keys(doc.data()!).sort()).toEqual(['bookmarked', 'channelId', 'lastSearchedAt', 'searchUrl', 'thumbnail', 'title']);
    const list = await store.list('u1');
    expect(list.map((e) => e.id)).toEqual(['UCb', 'UCa']);
    expect(list[0]).toMatchObject({ subscriber_count: null, video_count: null, channel_thumbnail_url: 'https://yt3.ggpht.com/a.jpg' });
  });

  it('keeps bookmarks across re-searches, toggles, deletes and isolates users', async () => {
    const store = mod.createFirestoreHistoryStore(db);
    await store.upsert('u1', channel('UCa'));
    expect((await store.toggleBookmark('u1', 'UCa'))?.is_bookmarked).toBe(true);
    expect((await store.upsert('u1', channel('UCa'))).is_bookmarked).toBe(true);

    await expect(store.toggleBookmark('u2', 'UCa')).resolves.toBeNull();
    await expect(store.delete('u2', 'UCa')).resolves.toBe(false);
    await expect(store.list('u2')).resolves.toEqual([]);

    await expect(store.delete('u1', 'UCa')).resolves.toBe(true);
    await expect(store.delete('u1', 'UCa')).resolves.toBe(false);
  });

  it('limits lists to 50 and trims the oldest non-bookmarked entries beyond the cap', async () => {
    const c = clock('2026-10-18T10:00:00Z');
    const store = mod.createFirestoreHistoryStore(db, c.now, 3);
    await store.upsert('u1', channel('UC0'));
    await store.toggleBookmark('u1', 'UC0');
    for (const id of ['UC1', 'UC2', 'UC3', 'UC4']) {
      c.advance(1000);
      await store.upsert('u1', channel(id));
    }
    expect((await store.list('u1')).map((e) => e.id).sort()).toEqual(['UC0', 'UC3', 'UC4']);

    const big = mod.createFirestoreHistoryStore(db, c.now, 100);
    const batch = db.batch();
    for (let i = 0; i < 60; i++) {
      batch.set(db.doc(`users/u9/history/UCx${i}`), {
        channelId: `UCx${i}`,
        title: 't',
        thumbnail: null,
        searchUrl: 'u',
        bookmarked: false,
        lastSearchedAt: Timestamp.fromMillis(Date.parse('2026-10-01T00:00:00Z') + i * 1000),
      });
    }
    await batch.commit();
    const page = await big.list('u9', { limit: 500 });
    expect(page).toHaveLength(50);
    expect(page[0].id).toBe('UCx59');
  });

  it('lists an old bookmark after 60 newer searches, without duplicates', async () => {
    const c = clock('2026-10-18T10:00:00Z');
    const store = mod.createFirestoreHistoryStore(db, c.now);
    await store.upsert('u1', channel('UCold'));
    await store.toggleBookmark('u1', 'UCold');
    for (let i = 0; i < 60; i++) {
      c.advance(1000);
      await store.upsert('u1', channel(`UCn${i}`));
    }
    await store.toggleBookmark('u1', 'UCn59');
    const list = await store.list('u1');
    expect(list).toHaveLength(51);
    expect(list[0]).toMatchObject({ id: 'UCn59', is_bookmarked: true });
    expect(list.at(-1)).toMatchObject({ id: 'UCold', is_bookmarked: true });
    expect(new Set(list.map((e) => e.id)).size).toBe(51);
  });

  it('clear deletes the whole subcollection', async () => {
    const store = mod.createFirestoreHistoryStore(db);
    await store.upsert('u1', channel('UCa'));
    await store.upsert('u1', channel('UCb'));
    await store.clear('u1');
    expect((await db.collection('users/u1/history').get()).size).toBe(0);
  });
});

describe('feedback and account deletion', () => {
  const input = (uid: string | null) => ({
    category: 'other',
    message: 'A long enough message',
    goals: 'Some goals here',
    channelUrl: null,
    context: null,
    uid,
    email: uid ? `${uid}@example.com` : null,
    locale: 'en' as const,
    source: 'modal',
  });

  it('writes feedback/{autoId} without empty optional fields', async () => {
    const store = mod.createFirestoreFeedbackStore(db);
    const record = await store.create(input(null));
    const doc = await db.doc(`feedback/${record.id}`).get();
    expect(doc.exists).toBe(true);
    expect(Object.keys(doc.data()!).sort()).toEqual(['category', 'createdAt', 'goals', 'locale', 'message', 'source', 'status']);
  });

  it('deletes users/{uid}, reports/{uid} and the user feedback; nothing else', async () => {
    const feedback = mod.createFirestoreFeedbackStore(db);
    const history = mod.createFirestoreHistoryStore(db);
    const account = mod.createFirestoreAccountDataStore(db, feedback);

    await history.upsert('u1', { channel_id: 'UCa', channel_title: 'A', search_url: 'u' });
    await history.upsert('u2', { channel_id: 'UCa', channel_title: 'A', search_url: 'u' });
    await db.doc('users/u1').set({ createdAt: Timestamp.now() });
    await db.doc('reports/u1').set({ frequency: 'weekly' });
    await db.doc('reports/u1/runs/r1').set({ at: Timestamp.now() });
    await feedback.create(input('u1'));
    await feedback.create(input('u2'));

    await account.deleteUserData('u1');

    expect((await db.doc('users/u1').get()).exists).toBe(false);
    expect((await db.collection('users/u1/history').get()).size).toBe(0);
    expect((await db.doc('reports/u1').get()).exists).toBe(false);
    expect((await db.collection('reports/u1/runs').get()).size).toBe(0);
    expect((await db.collection('feedback').where('uid', '==', 'u1').get()).size).toBe(0);
    expect((await db.collection('users/u2/history').get()).size).toBe(1);
    expect((await db.collection('feedback').where('uid', '==', 'u2').get()).size).toBe(1);
  });
});

import { describe, expect, it } from 'vitest';
import { YOUTUBE_DATA_RETENTION_DAYS, YOUTUBE_DATA_RETENTION_MS } from '@/config/limits';
import {
  createMemoryHandleCache,
  isCacheableHandle,
  isHandleCacheEntryExpired,
  normalizeHandle,
} from '@/server/data/handleCache';
import {
  createMemoryUsageStore,
  getUsageHashSecret,
  usageDay,
  usageDocId,
  usageKey,
  usagePeriod,
  usageSubjectHash,
  UsageHashSecretMissingError,
} from '@/server/data/usage';
import { createMemoryHistoryStore, historyListLimit, isValidHistoryId } from '@/server/data/history';
import { createMemoryFeedbackStore, type FeedbackInput } from '@/server/data/feedback';
import { createMemoryAccountDataStore } from '@/server/data/account';
import { getCurrentUser } from '@/server/auth/session';

function clock(start: string) {
  let t = new Date(start).getTime();
  return {
    now: () => new Date(t),
    advance: (ms: number) => {
      t += ms;
    },
  };
}

const HOUR = 60 * 60 * 1000;

describe('getCurrentUser', () => {
  it('returns null outside a request scope', async () => {
    await expect(getCurrentUser()).resolves.toBeNull();
  });
});

describe('handleCache (memory)', () => {
  it('normalizes handles', () => {
    expect(normalizeHandle('  @MrBeast ')).toBe('mrbeast');
    expect(normalizeHandle('foo@bar')).toBe('foo@bar');
  });

  it('misses, then hits case-insensitively with or without @', async () => {
    const c = clock('2026-10-18T10:00:00Z');
    const cache = createMemoryHandleCache(c.now);
    await expect(cache.get('mrbeast')).resolves.toBeNull();

    await cache.set({ handle: '@MrBeast', channelId: 'UC123' });
    await expect(cache.get('mrbeast')).resolves.toEqual({
      handle: 'mrbeast',
      channelId: 'UC123',
      updatedAt: '2026-10-18T10:00:00.000Z',
    });
    expect((await cache.get('@MRBEAST'))?.channelId).toBe('UC123');
  });

  it(`expires entries after ${YOUTUBE_DATA_RETENTION_DAYS} days (YouTube data retention)`, async () => {
    const c = clock('2026-10-18T10:00:00Z');
    const cache = createMemoryHandleCache(c.now);
    await cache.set({ handle: 'a', channelId: 'UC1' });

    c.advance(YOUTUBE_DATA_RETENTION_MS - 1);
    expect((await cache.get('a'))?.channelId).toBe('UC1');

    c.advance(1);
    await expect(cache.get('a')).resolves.toBeNull();

    // Writing again refreshes the entry.
    await cache.set({ handle: 'a', channelId: 'UC1' });
    expect((await cache.get('a'))?.updatedAt).toBe(c.now().toISOString());
  });

  it('only caches handles that are valid Firestore document ids', () => {
    expect(isCacheableHandle('mrbeast')).toBe(true);
    expect(isCacheableHandle('café.tv')).toBe(true);
    for (const bad of ['', 'a/b', '.', '..', '__x__', 'x'.repeat(201)]) expect(isCacheableHandle(bad)).toBe(false);
  });

  it('treats unparseable timestamps as expired', () => {
    expect(isHandleCacheEntryExpired('nope', new Date())).toBe(true);
  });

  it('overwrites an existing entry', async () => {
    const cache = createMemoryHandleCache();
    await cache.set({ handle: 'a', channelId: 'UC1' });
    await cache.set({ handle: 'A', channelId: 'UC2' });
    expect((await cache.get('a'))?.channelId).toBe('UC2');
  });
});

describe('usage keys and hashing', () => {
  it('builds UTC day and hour periods', () => {
    const d = new Date('2026-10-18T23:59:59Z');
    expect(usageDay(d)).toBe('2026-10-18');
    expect(usagePeriod(d)).toBe('20261018');
    expect(usagePeriod(d, 'feedbackHour')).toBe('2026101823');
    expect(usageKey({ kind: 'ip', id: '1.2.3.4' }, d)).toBe('20261018:analysis:ip:1.2.3.4');
    expect(usageKey({ kind: 'uid', id: 'u1' }, d, 'api')).toBe('20261018:api:uid:u1');
  });

  it('builds deterministic document ids that never contain the raw IP', () => {
    const d = new Date('2026-10-18T10:00:00Z');
    const id = usageDocId({ kind: 'ip', id: '203.0.113.7' }, d, 'analysis', 'secret-a');
    expect(id).toMatch(/^analysis_ip_[0-9a-f]{32}_20261018$/);
    expect(id).not.toContain('203.0.113.7');
    expect(usageDocId({ kind: 'ip', id: '203.0.113.7' }, d, 'analysis', 'secret-a')).toBe(id);
    // Another salt gives another id: the hash cannot be precomputed without the secret.
    expect(usageDocId({ kind: 'ip', id: '203.0.113.7' }, d, 'analysis', 'secret-b')).not.toBe(id);
    // Kinds are part of the hash input, so an IP and a uid with the same text differ.
    expect(usageSubjectHash({ kind: 'uid', id: 'x' }, 's')).not.toBe(usageSubjectHash({ kind: 'ip', id: 'x' }, 's'));
    expect(usageDocId({ kind: 'global', id: 'resend' }, d, 'email', 's')).toBe('email_global_resend_20261018');
    expect(usageSubjectHash({ kind: 'global', id: 'a/b c' }, 's')).toBe('a-b-c');
  });

  it('requires USAGE_HASH_SECRET with real credentials and allows the dev salt only without them', () => {
    expect(getUsageHashSecret({ USAGE_HASH_SECRET: 'abc' })).toBe('abc');
    expect(getUsageHashSecret({})).toBeTruthy();
    expect(getUsageHashSecret({ VERCEL: '1', FIRESTORE_EMULATOR_HOST: '127.0.0.1:8080' })).toBeTruthy();
    expect(() => getUsageHashSecret({ VERCEL: '1' })).toThrow(UsageHashSecretMissingError);
    // Self-hosted with a service account key (no VERCEL): real database, so no public salt.
    expect(() =>
      getUsageHashSecret({ FIREBASE_PROJECT_ID: 'p', FIREBASE_CLIENT_EMAIL: 'sa@p.iam.gserviceaccount.com', FIREBASE_PRIVATE_KEY: 'k' }),
    ).toThrow(UsageHashSecretMissingError);
    expect(
      getUsageHashSecret({ FIREBASE_CLIENT_EMAIL: 'sa@p.iam.gserviceaccount.com', FIREBASE_PRIVATE_KEY: 'k', USAGE_HASH_SECRET: 's' }),
    ).toBe('s');
    // The Auth emulator alone is not a real database.
    expect(getUsageHashSecret({ FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9099' })).toBeTruthy();
  });
});

describe('usage (memory)', () => {
  it('counts buckets independently', async () => {
    const store = createMemoryUsageStore();
    const ip = { kind: 'ip', id: '1.2.3.4' } as const;
    await store.checkAndIncrement(ip, 1, 'analysis');
    expect((await store.checkAndIncrement(ip, 1, 'analysis')).allowed).toBe(false);
    expect((await store.checkAndIncrement(ip, 1, 'api')).allowed).toBe(true);
  });

  it('release gives a unit back and never goes below zero', async () => {
    const store = createMemoryUsageStore();
    const ip = { kind: 'ip', id: '1.2.3.4' } as const;
    await store.checkAndIncrement(ip, 2);
    await store.checkAndIncrement(ip, 2);
    await store.release(ip);
    expect(await store.checkAndIncrement(ip, 2)).toMatchObject({ allowed: true, count: 2 });
    await store.release(ip);
    await store.release(ip);
    await store.release(ip);
    expect(await store.checkAndIncrement(ip, 2)).toMatchObject({ allowed: true, count: 1 });
  });

  it('allows up to the limit and rejects without incrementing', async () => {
    const store = createMemoryUsageStore(clock('2026-10-18T10:00:00Z').now);
    const ip = { kind: 'ip', id: '1.2.3.4' } as const;

    const results = [];
    for (let i = 0; i < 3; i++) results.push(await store.checkAndIncrement(ip, 3));
    expect(results.map((r) => [r.allowed, r.count, r.remaining])).toEqual([
      [true, 1, 2],
      [true, 2, 1],
      [true, 3, 0],
    ]);

    const rejected = await store.checkAndIncrement(ip, 3);
    expect(rejected).toEqual({ allowed: false, count: 3, limit: 3, remaining: 0 });
    expect((await store.checkAndIncrement(ip, 3)).count).toBe(3);
  });

  it('keeps ip and uid subjects separate', async () => {
    const store = createMemoryUsageStore();
    await store.checkAndIncrement({ kind: 'ip', id: 'x' }, 1);
    expect((await store.checkAndIncrement({ kind: 'uid', id: 'x' }, 1)).allowed).toBe(true);
    expect((await store.checkAndIncrement({ kind: 'ip', id: 'x' }, 1)).allowed).toBe(false);
  });

  it('resets on the next UTC day', async () => {
    const c = clock('2026-10-18T23:30:00Z');
    const store = createMemoryUsageStore(c.now);
    const uid = { kind: 'uid', id: 'u1' } as const;
    await store.checkAndIncrement(uid, 1);
    expect((await store.checkAndIncrement(uid, 1)).allowed).toBe(false);
    c.advance(HOUR);
    expect(await store.checkAndIncrement(uid, 1)).toMatchObject({ allowed: true, count: 1 });
  });
});

describe('history (memory)', () => {
  const channel = (id: string) => ({
    channel_id: id,
    channel_title: `Channel ${id}`,
    search_url: `https://youtube.com/channel/${id}`,
  });

  it('upserts one entry per channel and lists newest first', async () => {
    const c = clock('2026-10-18T10:00:00Z');
    const store = createMemoryHistoryStore(c.now);

    await store.upsert('u1', channel('A'));
    c.advance(1000);
    await store.upsert('u1', channel('B'));
    c.advance(1000);
    const again = await store.upsert('u1', { ...channel('A'), subscriber_count: 10, video_count: 3 });

    // Third-party statistics are never stored (YouTube API policy).
    expect(again).toMatchObject({ id: 'A', subscriber_count: null, video_count: null, is_bookmarked: false, channel_thumbnail_url: null });
    expect((await store.list('u1')).map((e) => e.id)).toEqual(['A', 'B']);
    expect((await store.list('u1', { limit: 1 })).map((e) => e.id)).toEqual(['A']);
  });

  it('clamps list sizes and validates channel ids', () => {
    expect(historyListLimit()).toBe(50);
    expect(historyListLimit(10)).toBe(10);
    expect(historyListLimit(500)).toBe(50);
    expect(historyListLimit(0)).toBe(50);
    expect(historyListLimit(Number.NaN)).toBe(50);
    expect(isValidHistoryId('UC_x-1')).toBe(true);
    for (const bad of ['', 'a/b', '..', 'x'.repeat(65), 'a b']) expect(isValidHistoryId(bad)).toBe(false);
  });

  it('lists at most 50 entries', async () => {
    const c = clock('2026-10-18T10:00:00Z');
    const store = createMemoryHistoryStore(c.now);
    for (let i = 0; i < 60; i++) {
      c.advance(1000);
      await store.upsert('u1', channel(`C${i}`));
    }
    const list = await store.list('u1', { limit: 1000 });
    expect(list).toHaveLength(50);
    expect(list[0].id).toBe('C59');
  });

  it('keeps an old bookmark visible after 60 newer searches', async () => {
    const c = clock('2026-10-18T10:00:00Z');
    const store = createMemoryHistoryStore(c.now);
    await store.upsert('u1', channel('OLD'));
    await store.toggleBookmark('u1', 'OLD');
    for (let i = 0; i < 60; i++) {
      c.advance(1000);
      await store.upsert('u1', channel(`C${i}`));
    }
    const list = await store.list('u1');
    expect(list).toHaveLength(51);
    expect(list[0].id).toBe('C59');
    expect(list.at(-1)).toMatchObject({ id: 'OLD', is_bookmarked: true });
    expect(new Set(list.map((e) => e.id)).size).toBe(list.length);
    // A recent bookmark is listed once, not twice.
    await store.toggleBookmark('u1', 'C59');
    expect((await store.list('u1')).filter((e) => e.id === 'C59')).toHaveLength(1);
  });

  it('isolates users', async () => {
    const store = createMemoryHistoryStore();
    await store.upsert('u1', channel('A'));
    await expect(store.list('u2')).resolves.toEqual([]);
    await expect(store.toggleBookmark('u2', 'A')).resolves.toBeNull();
    await expect(store.delete('u2', 'A')).resolves.toBe(false);
    expect(await store.list('u1')).toHaveLength(1);
  });

  it('toggles bookmarks and keeps them across re-searches', async () => {
    const store = createMemoryHistoryStore();
    await store.upsert('u1', channel('A'));
    expect((await store.toggleBookmark('u1', 'A'))?.is_bookmarked).toBe(true);
    expect((await store.upsert('u1', channel('A'))).is_bookmarked).toBe(true);
    expect((await store.toggleBookmark('u1', 'A'))?.is_bookmarked).toBe(false);
    await expect(store.toggleBookmark('u1', 'missing')).resolves.toBeNull();
  });

  it('deletes and clears', async () => {
    const store = createMemoryHistoryStore();
    await store.upsert('u1', channel('A'));
    await store.upsert('u1', channel('B'));
    await expect(store.delete('u1', 'A')).resolves.toBe(true);
    expect((await store.list('u1')).map((e) => e.id)).toEqual(['B']);
    await store.clear('u1');
    await expect(store.list('u1')).resolves.toEqual([]);
  });

  it('trims the oldest non-bookmarked entries beyond the cap', async () => {
    const c = clock('2026-10-18T10:00:00Z');
    const store = createMemoryHistoryStore(c.now, 2);
    await store.upsert('u1', channel('A'));
    await store.toggleBookmark('u1', 'A');
    for (const id of ['B', 'C', 'D']) {
      c.advance(1000);
      await store.upsert('u1', channel(id));
    }
    expect((await store.list('u1')).map((e) => e.id).sort()).toEqual(['A', 'C', 'D']);
  });
});

describe('feedback (memory)', () => {
  const input = (uid: string | null = null): FeedbackInput => ({
    category: 'other',
    message: 'x'.repeat(20),
    goals: 'y'.repeat(20),
    channelUrl: null,
    context: null,
    uid,
    email: null,
    locale: 'en',
    source: 'modal',
  });

  it('creates records and deletes a user\'s records', async () => {
    const c = clock('2026-10-18T10:00:00Z');
    const store = createMemoryFeedbackStore(c.now);

    const first = await store.create(input('u1'));
    expect(first).toMatchObject({ id: 'fb_1', status: 'new', createdAt: '2026-10-18T10:00:00.000Z', uid: 'u1' });
    await store.create(input('u1'));
    await store.create(input(null));

    await expect(store.deleteByUser('u1')).resolves.toBe(2);
    expect(store.all().map((r) => r.uid)).toEqual([null]);
  });
});

describe('account data (memory)', () => {
  it('deletes the history and feedback of one user only', async () => {
    const history = createMemoryHistoryStore();
    const feedback = createMemoryFeedbackStore();
    const account = createMemoryAccountDataStore(history, feedback);
    await history.upsert('u1', { channel_id: 'A', channel_title: 'A', search_url: 'u' });
    await history.upsert('u2', { channel_id: 'A', channel_title: 'A', search_url: 'u' });
    await feedback.create({ category: 'other', message: 'm', goals: 'g', channelUrl: null, context: null, uid: 'u1', email: null, locale: 'es', source: 'modal' });

    await account.deleteUserData('u1');
    await expect(history.list('u1')).resolves.toEqual([]);
    expect(await history.list('u2')).toHaveLength(1);
    expect(feedback.all()).toEqual([]);
  });
});

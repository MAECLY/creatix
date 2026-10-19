import { YOUTUBE_DATA_RETENTION_MS } from '@/config/limits';

/**
 * Channel handle → channel id cache.
 *
 * Resolving an @handle costs a `search.list` call (100 quota units); a cache
 * hit costs nothing. Backed by Firestore `channelHandleCache/{handleLower}`
 * (`./firestore/handleCache.ts`) when it is configured, in memory otherwise.
 *
 * Retention: only the handle → id mapping is kept (no title, thumbnail or
 * statistics), and every entry expires after `YOUTUBE_DATA_RETENTION_DAYS`
 * (YouTube API policy). Implementations treat an older entry as a miss; the
 * Firestore documents also carry `expiresAt` for the TTL policy.
 */

export interface HandleCacheEntry {
  handle: string;
  channelId: string;
  updatedAt: string;
}

export interface HandleCacheStore {
  /** Returns `null` on a miss, including entries past the retention window. */
  get(handle: string): Promise<HandleCacheEntry | null>;
  set(entry: { handle: string; channelId: string }): Promise<void>;
}

/** Handles are case-insensitive and may come with or without the leading `@`. */
export function normalizeHandle(handle: string): string {
  return handle.trim().toLowerCase().replace(/^@/, '');
}

/**
 * Whether a normalized handle can be used as a Firestore document id
 * (no `/`, not `.`/`..`, not `__*__`, at most 200 chars). Anything else is
 * simply not cached.
 */
export function isCacheableHandle(handle: string): boolean {
  return (
    handle.length > 0 &&
    handle.length <= 200 &&
    !handle.includes('/') &&
    handle !== '.' &&
    handle !== '..' &&
    !/^__.*__$/.test(handle)
  );
}

/** True when an entry written at `updatedAt` is past the retention window. */
export function isHandleCacheEntryExpired(
  updatedAt: string,
  now: Date,
  retentionMs: number = YOUTUBE_DATA_RETENTION_MS,
): boolean {
  const written = Date.parse(updatedAt);
  return Number.isNaN(written) || now.getTime() - written >= retentionMs;
}

/** Process-local implementation for unit tests and local development without Firestore. */
export function createMemoryHandleCache(now: () => Date = () => new Date()): HandleCacheStore {
  const entries = new Map<string, HandleCacheEntry>();

  return {
    async get(handle) {
      const key = normalizeHandle(handle);
      const entry = entries.get(key);
      if (!entry) return null;
      if (isHandleCacheEntryExpired(entry.updatedAt, now())) {
        entries.delete(key);
        return null;
      }
      return entry;
    },
    async set(entry) {
      const handle = normalizeHandle(entry.handle);
      entries.set(handle, { handle, channelId: entry.channelId, updatedAt: now().toISOString() });
    },
  };
}

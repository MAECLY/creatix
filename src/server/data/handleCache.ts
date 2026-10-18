import { YOUTUBE_DATA_RETENTION_MS } from '@/config/limits';

/**
 * Channel handle → channel id cache.
 *
 * Resolving an @handle costs a `search.list` call (100 quota units); a cache
 * hit costs nothing. P4 backs this with the Firestore `channelHandleCache`
 * collection.
 *
 * Retention: entries hold YouTube API data (channel title, thumbnail), so they
 * expire after `YOUTUBE_DATA_RETENTION_DAYS`. Implementations must treat an
 * entry older than that as a miss. The Firestore implementation (P4) must also
 * write an `expiresAt` timestamp (`updatedAt` + retention) and enable a
 * Firestore TTL policy on that field so expired documents are deleted.
 */

export interface HandleCacheEntry {
  handle: string;
  channelId: string;
  channelTitle?: string | null;
  thumbnailUrl?: string | null;
  updatedAt: string;
}

export interface HandleCacheStore {
  /** Returns `null` on a miss, including entries past the retention window. */
  get(handle: string): Promise<HandleCacheEntry | null>;
  set(entry: Omit<HandleCacheEntry, 'updatedAt' | 'handle'> & { handle: string }): Promise<void>;
}

/** Handles are case-insensitive and may come with or without the leading `@`. */
export function normalizeHandle(handle: string): string {
  return handle.trim().toLowerCase().replace(/^@/, '');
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

/**
 * TODO(P4): replace with the Firestore implementation. Process-local and lost
 * on every cold start; good enough for local development only.
 */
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
      entries.set(handle, { ...entry, handle, updatedAt: now().toISOString() });
    },
  };
}

export const handleCache: HandleCacheStore = createMemoryHandleCache();

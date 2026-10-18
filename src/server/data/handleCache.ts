/**
 * Channel handle → channel id cache.
 *
 * Resolving an @handle costs a `search.list` call (100 quota units); a cache
 * hit costs nothing. P4 backs this with the Firestore `channelHandleCache`
 * collection.
 */

export interface HandleCacheEntry {
  handle: string;
  channelId: string;
  channelTitle?: string | null;
  thumbnailUrl?: string | null;
  updatedAt: string;
}

export interface HandleCacheStore {
  get(handle: string): Promise<HandleCacheEntry | null>;
  set(entry: Omit<HandleCacheEntry, 'updatedAt' | 'handle'> & { handle: string }): Promise<void>;
}

/** Handles are case-insensitive and may come with or without the leading `@`. */
export function normalizeHandle(handle: string): string {
  return handle.trim().toLowerCase().replace(/^@/, '');
}

/**
 * TODO(P4): replace with the Firestore implementation. Process-local and lost
 * on every cold start; good enough for local development only.
 */
export function createMemoryHandleCache(now: () => Date = () => new Date()): HandleCacheStore {
  const entries = new Map<string, HandleCacheEntry>();

  return {
    async get(handle) {
      return entries.get(normalizeHandle(handle)) ?? null;
    },
    async set(entry) {
      const handle = normalizeHandle(entry.handle);
      entries.set(handle, { ...entry, handle, updatedAt: now().toISOString() });
    },
  };
}

export const handleCache: HandleCacheStore = createMemoryHandleCache();

import { Timestamp, type Firestore } from 'firebase-admin/firestore';
import { YOUTUBE_DATA_RETENTION_MS } from '@/config/limits';
import {
  isCacheableHandle,
  isHandleCacheEntryExpired,
  normalizeHandle,
  type HandleCacheStore,
} from '../handleCache';

export const HANDLE_CACHE_COLLECTION = 'channelHandleCache';

/**
 * `channelHandleCache/{handleLower}`: `{ channelId, updatedAt, expiresAt }`.
 *
 * One read per lookup, one write per miss. Expired entries are misses on read
 * (no delete, which would cost a write); the daily cleanup cron
 * (`/api/cron/cleanup`) deletes them, since Spark has no TTL policies.
 */
export function createFirestoreHandleCache(
  db: Firestore,
  now: () => Date = () => new Date(),
  retentionMs: number = YOUTUBE_DATA_RETENTION_MS,
): HandleCacheStore {
  const collection = db.collection(HANDLE_CACHE_COLLECTION);

  return {
    async get(handle) {
      const key = normalizeHandle(handle);
      if (!isCacheableHandle(key)) return null;

      const snapshot = await collection.doc(key).get();
      if (!snapshot.exists) return null;

      const channelId = snapshot.get('channelId');
      const updatedAt = snapshot.get('updatedAt');
      const expiresAt = snapshot.get('expiresAt');
      if (typeof channelId !== 'string' || !(updatedAt instanceof Timestamp)) return null;

      const current = now();
      if (expiresAt instanceof Timestamp && expiresAt.toMillis() <= current.getTime()) return null;
      const updatedIso = updatedAt.toDate().toISOString();
      if (isHandleCacheEntryExpired(updatedIso, current, retentionMs)) return null;

      return { handle: key, channelId, updatedAt: updatedIso };
    },

    async set(entry) {
      const key = normalizeHandle(entry.handle);
      if (!isCacheableHandle(key)) return;
      const at = now();
      await collection.doc(key).set({
        channelId: entry.channelId,
        updatedAt: Timestamp.fromDate(at),
        expiresAt: Timestamp.fromMillis(at.getTime() + retentionMs),
      });
    },
  };
}

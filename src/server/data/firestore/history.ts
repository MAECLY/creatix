import { Timestamp, type DocumentSnapshot, type Firestore } from 'firebase-admin/firestore';
import { HISTORY_BOOKMARK_LIST_LIMIT, HISTORY_MAX_ENTRIES } from '@/config/limits';
import { historyListLimit, isValidHistoryId, mergeHistoryLists, type HistoryStore, type SearchHistoryEntry } from '../history';

export const USERS_COLLECTION = 'users';
export const HISTORY_SUBCOLLECTION = 'history';

/** Firestore NOT_FOUND (gRPC code 5), e.g. `delete({ exists: true })` on a missing doc. */
const NOT_FOUND = 5;

/**
 * `users/{uid}/history/{channelId}`:
 * `{ channelId, title, thumbnail, searchUrl, bookmarked, lastSearchedAt }`.
 *
 * Only the channel identity and the user's own data are stored; channel
 * statistics never are (YouTube API policy), so they are `null` on the wire.
 *
 * Costs: `list` runs two queries, the newest `HISTORY_LIST_LIMIT` docs and
 * the bookmarked docs (at most `HISTORY_BOOKMARK_LIST_LIMIT`, composite index
 * `bookmarked` + `lastSearchedAt` desc), so old bookmarks stay visible; `upsert` is one
 * transaction (1 read, 1 write) plus a `count()` aggregation and, only when
 * the user goes over `HISTORY_MAX_ENTRIES`, a trim of the oldest
 * non-bookmarked entries (composite index `bookmarked` + `lastSearchedAt`).
 */
export function createFirestoreHistoryStore(
  db: Firestore,
  now: () => Date = () => new Date(),
  maxEntries: number = HISTORY_MAX_ENTRIES,
): HistoryStore {
  const historyOf = (uid: string) => db.collection(USERS_COLLECTION).doc(uid).collection(HISTORY_SUBCOLLECTION);

  const toEntry = (snapshot: DocumentSnapshot): SearchHistoryEntry => {
    const lastSearchedAt = snapshot.get('lastSearchedAt');
    const thumbnail = snapshot.get('thumbnail');
    return {
      id: snapshot.id,
      channel_id: String(snapshot.get('channelId') ?? snapshot.id),
      channel_title: String(snapshot.get('title') ?? ''),
      channel_thumbnail_url: typeof thumbnail === 'string' ? thumbnail : null,
      subscriber_count: null,
      video_count: null,
      search_url: String(snapshot.get('searchUrl') ?? ''),
      searched_at: lastSearchedAt instanceof Timestamp ? lastSearchedAt.toDate().toISOString() : new Date(0).toISOString(),
      is_bookmarked: snapshot.get('bookmarked') === true,
    };
  };

  async function trim(uid: string, keepId: string) {
    const collection = historyOf(uid);
    const total = (await collection.count().get()).data().count;
    if (total <= maxEntries) return;

    const oldest = await collection
      .where('bookmarked', '==', false)
      .orderBy('lastSearchedAt', 'asc')
      .limit(total - maxEntries)
      .get();
    const batch = db.batch();
    for (const doc of oldest.docs) if (doc.id !== keepId) batch.delete(doc.ref);
    await batch.commit();
  }

  return {
    async list(uid, options) {
      const collection = historyOf(uid);
      const [recent, bookmarks] = await Promise.all([
        collection.orderBy('lastSearchedAt', 'desc').limit(historyListLimit(options?.limit)).get(),
        collection
          .where('bookmarked', '==', true)
          .orderBy('lastSearchedAt', 'desc')
          .limit(HISTORY_BOOKMARK_LIST_LIMIT)
          .get(),
      ]);
      return mergeHistoryLists(recent.docs.map(toEntry), bookmarks.docs.map(toEntry));
    },

    async upsert(uid, channel) {
      if (!isValidHistoryId(channel.channel_id)) throw new Error('invalid channel id');
      const ref = historyOf(uid).doc(channel.channel_id);
      const at = Timestamp.fromDate(now());

      const entry = await db.runTransaction(async (tx) => {
        const previous = await tx.get(ref);
        const data = {
          channelId: channel.channel_id,
          title: channel.channel_title,
          thumbnail: channel.channel_thumbnail_url ?? null,
          searchUrl: channel.search_url,
          bookmarked: previous.get('bookmarked') === true,
          lastSearchedAt: at,
        };
        tx.set(ref, data);
        return {
          id: ref.id,
          channel_id: data.channelId,
          channel_title: data.title,
          channel_thumbnail_url: data.thumbnail,
          subscriber_count: null,
          video_count: null,
          search_url: data.searchUrl,
          searched_at: at.toDate().toISOString(),
          is_bookmarked: data.bookmarked,
        } satisfies SearchHistoryEntry;
      });

      try {
        await trim(uid, ref.id);
      } catch (error) {
        // The entry is saved; trimming is retried on the next search.
        console.error('[history] trim failed:', (error as Error)?.message ?? error);
      }
      return entry;
    },

    async toggleBookmark(uid, id) {
      if (!isValidHistoryId(id)) return null;
      const ref = historyOf(uid).doc(id);
      return db.runTransaction(async (tx) => {
        const snapshot = await tx.get(ref);
        if (!snapshot.exists) return null;
        const bookmarked = snapshot.get('bookmarked') !== true;
        tx.update(ref, { bookmarked });
        return { ...toEntry(snapshot), is_bookmarked: bookmarked };
      });
    },

    async delete(uid, id) {
      if (!isValidHistoryId(id)) return false;
      try {
        await historyOf(uid).doc(id).delete({ exists: true });
        return true;
      } catch (error) {
        if ((error as { code?: number })?.code === NOT_FOUND) return false;
        throw error;
      }
    },

    async clear(uid) {
      await db.recursiveDelete(historyOf(uid));
    },
  };
}

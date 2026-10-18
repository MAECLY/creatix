import { HISTORY_BOOKMARK_LIST_LIMIT, HISTORY_LIST_LIMIT, HISTORY_MAX_ENTRIES } from '@/config/limits';
import type { ChannelData, SearchHistoryEntry } from '@/types/history';

export type { ChannelData, SearchHistoryEntry };

/**
 * Per-user search history and bookmarks. One entry per channel: searching the
 * same channel again refreshes it instead of duplicating it. Backed by
 * Firestore `users/{uid}/history/{channelId}` (`./firestore/history.ts`) when
 * it is configured, in memory otherwise.
 *
 * Retention: only the channel identity (id, title, thumbnail) and the user's
 * own data (search URL, bookmark, last search) are stored. Third-party channel
 * statistics are never persisted (YouTube API policy), so `subscriber_count`
 * and `video_count` are always `null` on the wire.
 */
export interface HistoryStore {
  /**
   * Newest first: the newest `limit` entries (at most `HISTORY_LIST_LIMIT`)
   * plus every bookmarked entry however old it is (up to
   * `HISTORY_BOOKMARK_LIST_LIMIT`), without duplicates.
   */
  list(uid: string, options?: { limit?: number }): Promise<SearchHistoryEntry[]>;
  upsert(uid: string, channel: ChannelData): Promise<SearchHistoryEntry>;
  /** Returns the updated entry, or `null` when it does not belong to `uid`. */
  toggleBookmark(uid: string, id: string): Promise<SearchHistoryEntry | null>;
  delete(uid: string, id: string): Promise<boolean>;
  clear(uid: string): Promise<void>;
}

/** Clamps a requested page size to `1..HISTORY_LIST_LIMIT`. */
export function historyListLimit(limit?: number): number {
  return limit && Number.isInteger(limit) && limit > 0 ? Math.min(limit, HISTORY_LIST_LIMIT) : HISTORY_LIST_LIMIT;
}

/** Merges recent entries and bookmarks: deduplicated by id, newest first. */
export function mergeHistoryLists(recent: SearchHistoryEntry[], bookmarks: SearchHistoryEntry[]): SearchHistoryEntry[] {
  const byId = new Map<string, SearchHistoryEntry>();
  for (const entry of [...recent, ...bookmarks]) if (!byId.has(entry.id)) byId.set(entry.id, entry);
  return [...byId.values()].sort((a, b) => b.searched_at.localeCompare(a.searched_at));
}

/** Channel ids become document ids: YouTube ids are `[A-Za-z0-9_-]`. */
export function isValidHistoryId(id: string): boolean {
  return /^[A-Za-z0-9_-]{1,64}$/.test(id);
}

/** Process-local implementation for unit tests and local development without Firestore. */
export function createMemoryHistoryStore(
  now: () => Date = () => new Date(),
  maxEntries: number = HISTORY_MAX_ENTRIES,
): HistoryStore {
  // uid -> (channelId -> entry). The channel id doubles as the entry id.
  const byUser = new Map<string, Map<string, SearchHistoryEntry>>();

  const bucket = (uid: string) => {
    let entries = byUser.get(uid);
    if (!entries) {
      entries = new Map();
      byUser.set(uid, entries);
    }
    return entries;
  };

  const sorted = (entries: Map<string, SearchHistoryEntry>) =>
    [...entries.values()].sort((a, b) => b.searched_at.localeCompare(a.searched_at));

  return {
    async list(uid, options) {
      const all = sorted(bucket(uid));
      const bookmarks = all.filter((e) => e.is_bookmarked).slice(0, HISTORY_BOOKMARK_LIST_LIMIT);
      return mergeHistoryLists(all.slice(0, historyListLimit(options?.limit)), bookmarks);
    },

    async upsert(uid, channel) {
      const entries = bucket(uid);
      const previous = entries.get(channel.channel_id);
      const entry: SearchHistoryEntry = {
        id: channel.channel_id,
        channel_id: channel.channel_id,
        channel_title: channel.channel_title,
        channel_thumbnail_url: channel.channel_thumbnail_url ?? null,
        subscriber_count: null,
        video_count: null,
        search_url: channel.search_url,
        searched_at: now().toISOString(),
        is_bookmarked: previous?.is_bookmarked ?? false,
      };
      entries.set(entry.id, entry);

      // Trim the oldest non-bookmarked entries beyond the cap.
      const overflow = sorted(entries).filter((e) => !e.is_bookmarked).slice(maxEntries);
      for (const old of overflow) entries.delete(old.id);

      return entry;
    },

    async toggleBookmark(uid, id) {
      const entries = bucket(uid);
      const entry = entries.get(id);
      if (!entry) return null;
      const updated = { ...entry, is_bookmarked: !entry.is_bookmarked };
      entries.set(id, updated);
      return updated;
    },

    async delete(uid, id) {
      return bucket(uid).delete(id);
    },

    async clear(uid) {
      byUser.delete(uid);
    },
  };
}

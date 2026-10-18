import { HISTORY_MAX_ENTRIES, YOUTUBE_DATA_RETENTION_MS } from '@/config/limits';
import type { ChannelData, SearchHistoryEntry } from '@/types/history';

export type { ChannelData, SearchHistoryEntry };

/**
 * Per-user search history and bookmarks. One entry per channel: searching the
 * same channel again refreshes it instead of duplicating it. P4 backs this
 * with `users/{uid}/history` in Firestore.
 *
 * Retention: `subscriber_count` and `video_count` are YouTube API statistics
 * about third-party channels and may not be kept longer than
 * `YOUTUBE_DATA_RETENTION_DAYS`. Every implementation must return them as
 * `null` once `searched_at` is older than that (see `applyHistoryRetention`)
 * and overwrite the stored values with `null` when it does (Spark has no
 * scheduled functions, so stripping happens on read). Searching the channel
 * again refreshes them. Bookmarks keep the entry, never stale statistics.
 */
export interface HistoryStore {
  /** Newest first, with statistics past the retention window removed. */
  list(uid: string, options?: { limit?: number }): Promise<SearchHistoryEntry[]>;
  upsert(uid: string, channel: ChannelData): Promise<SearchHistoryEntry>;
  /** Returns the updated entry, or `null` when it does not belong to `uid`. */
  toggleBookmark(uid: string, id: string): Promise<SearchHistoryEntry | null>;
  delete(uid: string, id: string): Promise<boolean>;
  clear(uid: string): Promise<void>;
}

/**
 * Drops channel statistics older than the retention window. Returns the same
 * object when nothing changes.
 */
export function applyHistoryRetention(
  entry: SearchHistoryEntry,
  now: Date,
  retentionMs: number = YOUTUBE_DATA_RETENTION_MS,
): SearchHistoryEntry {
  const searched = Date.parse(entry.searched_at);
  const expired = Number.isNaN(searched) || now.getTime() - searched >= retentionMs;
  if (!expired || (entry.subscriber_count == null && entry.video_count == null)) return entry;
  return { ...entry, subscriber_count: null, video_count: null };
}

/**
 * TODO(P4): replace with the Firestore implementation. Process-local and lost
 * on every cold start; local development only.
 */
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

  /** Strips expired statistics in place, so stale values are not kept. */
  const retain = (entries: Map<string, SearchHistoryEntry>, entry: SearchHistoryEntry) => {
    const kept = applyHistoryRetention(entry, now());
    if (kept !== entry) entries.set(kept.id, kept);
    return kept;
  };

  return {
    async list(uid, options) {
      const entries = bucket(uid);
      const all = sorted(entries).map((entry) => retain(entries, entry));
      return options?.limit ? all.slice(0, options.limit) : all;
    },

    async upsert(uid, channel) {
      const entries = bucket(uid);
      const previous = entries.get(channel.channel_id);
      const entry: SearchHistoryEntry = {
        id: channel.channel_id,
        channel_id: channel.channel_id,
        channel_title: channel.channel_title,
        channel_thumbnail_url: channel.channel_thumbnail_url ?? null,
        subscriber_count: channel.subscriber_count ?? null,
        video_count: channel.video_count ?? null,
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
      const updated = applyHistoryRetention({ ...entry, is_bookmarked: !entry.is_bookmarked }, now());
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

export const history: HistoryStore = createMemoryHistoryStore();

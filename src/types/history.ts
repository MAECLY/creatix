/** One channel in a user's search history (wire shape of `/api/history`). */
export interface SearchHistoryEntry {
  id: string;
  channel_id: string;
  channel_title: string;
  channel_thumbnail_url: string | null;
  subscriber_count: number | null;
  video_count: number | null;
  search_url: string;
  searched_at: string;
  is_bookmarked: boolean;
}

/** Payload to add (or refresh) a channel in the history. */
export interface ChannelData {
  channel_id: string;
  channel_title: string;
  channel_thumbnail_url?: string | null;
  subscriber_count?: number | null;
  video_count?: number | null;
  search_url: string;
}

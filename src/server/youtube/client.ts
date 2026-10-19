import { youtubeApiBase } from './apiBase';

/**
 * Minimal YouTube Data API v3 client for server code that is not a route
 * (report subscriptions and the report cron). Reads `YOUTUBE_API_KEY` and the
 * base URL at call time, so tests can stub them.
 */

export class YouTubeApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'YouTubeApiError';
  }
}

export class YouTubeNotConfiguredError extends Error {
  constructor() {
    super('YOUTUBE_API_KEY is not set');
    this.name = 'YouTubeNotConfiguredError';
  }
}

export function isYouTubeConfigured(env: Record<string, string | undefined> = process.env): boolean {
  return Boolean(env.YOUTUBE_API_KEY);
}

export async function fetchYouTube<T = unknown>(endpoint: string, params: Record<string, string>): Promise<T> {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) throw new YouTubeNotConfiguredError();
  const url = new URL(`${youtubeApiBase()}/${endpoint}`);
  url.searchParams.set('key', key);
  for (const [name, value] of Object.entries(params)) url.searchParams.set(name, value);

  const response = await fetch(url, { signal: AbortSignal.timeout(15_000) });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: { message?: string } } | null;
    throw new YouTubeApiError(body?.error?.message ?? `YouTube API error ${response.status}`, response.status);
  }
  return (await response.json()) as T;
}

export interface YouTubeChannel {
  id: string;
  title: string;
  thumbnail: string | null;
  uploadsPlaylistId: string | null;
  subscriberCount: number | null;
  viewCount: number;
  videoCount: number;
}

interface ChannelsResponse {
  items?: Array<{
    id: string;
    snippet?: { title?: string; thumbnails?: { default?: { url?: string }; medium?: { url?: string } } };
    statistics?: { subscriberCount?: string; hiddenSubscriberCount?: boolean; viewCount?: string; videoCount?: string };
    contentDetails?: { relatedPlaylists?: { uploads?: string } };
  }>;
}

const toInt = (value: string | undefined) => {
  const n = Number.parseInt(value ?? '0', 10);
  return Number.isFinite(n) ? n : 0;
};

/** `channels.list` for up to 50 ids per call (1 quota unit per call). Missing channels are absent from the map. */
export async function fetchChannels(ids: readonly string[]): Promise<Map<string, YouTubeChannel>> {
  const result = new Map<string, YouTubeChannel>();
  const unique = [...new Set(ids)];
  for (let i = 0; i < unique.length; i += 50) {
    const chunk = unique.slice(i, i + 50);
    const data = await fetchYouTube<ChannelsResponse>('channels', {
      part: 'snippet,statistics,contentDetails',
      id: chunk.join(','),
      maxResults: '50',
    });
    for (const item of data.items ?? []) {
      const stats = item.statistics ?? {};
      result.set(item.id, {
        id: item.id,
        title: item.snippet?.title ?? item.id,
        thumbnail: item.snippet?.thumbnails?.medium?.url ?? item.snippet?.thumbnails?.default?.url ?? null,
        uploadsPlaylistId: item.contentDetails?.relatedPlaylists?.uploads ?? null,
        subscriberCount: stats.hiddenSubscriberCount ? null : toInt(stats.subscriberCount),
        viewCount: toInt(stats.viewCount),
        videoCount: toInt(stats.videoCount),
      });
    }
  }
  return result;
}

export interface YouTubeVideoSummary {
  id: string;
  title: string;
  publishedAt: string | null;
  viewCount: number;
}

interface PlaylistItemsResponse {
  items?: Array<{ contentDetails?: { videoId?: string }; snippet?: { resourceId?: { videoId?: string } } }>;
}

interface VideosResponse {
  items?: Array<{ id: string; snippet?: { title?: string; publishedAt?: string }; statistics?: { viewCount?: string } }>;
}

/**
 * The most viewed of the channel's latest `recent` uploads (`playlistItems.list`
 * + `videos.list`, 2 quota units).
 */
export async function fetchTopRecentVideos(
  uploadsPlaylistId: string,
  recent: number,
  top: number,
): Promise<YouTubeVideoSummary[]> {
  const playlist = await fetchYouTube<PlaylistItemsResponse>('playlistItems', {
    part: 'contentDetails,snippet',
    playlistId: uploadsPlaylistId,
    maxResults: String(Math.min(50, recent)),
  });
  const ids = (playlist.items ?? [])
    .map((item) => item.contentDetails?.videoId ?? item.snippet?.resourceId?.videoId)
    .filter((id): id is string => typeof id === 'string' && id.length > 0);
  if (ids.length === 0) return [];

  const videos = await fetchYouTube<VideosResponse>('videos', { part: 'snippet,statistics', id: ids.join(',') });
  return (videos.items ?? [])
    .map((v) => ({
      id: v.id,
      title: v.snippet?.title ?? v.id,
      publishedAt: v.snippet?.publishedAt ?? null,
      viewCount: toInt(v.statistics?.viewCount),
    }))
    .sort((a, b) => b.viewCount - a.viewCount)
    .slice(0, top);
}

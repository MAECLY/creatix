import { handleCache, normalizeHandle } from '@/server/data/handleCache';

interface SearchResponse {
  items?: Array<{
    snippet: { channelId: string; title?: string; thumbnails?: { default?: { url?: string } } };
  }>;
}

type YouTubeFetcher = (endpoint: string, params: Record<string, string>) => Promise<unknown>;

/**
 * Resolves an @handle to a channel id through the handle cache seam.
 * A cache hit costs 0 quota units; a miss costs one `search.list` (100 units)
 * and is written back. Cache failures never fail the request.
 */
export async function resolveChannelIdByHandle(
  handle: string,
  fetchFromYouTube: YouTubeFetcher,
  notFoundMessage = 'Channel not found',
): Promise<string> {
  const normalized = normalizeHandle(handle);

  try {
    const cached = await handleCache.get(normalized);
    if (cached) return cached.channelId;
  } catch (error) {
    console.error(`[handleCache] read failed for @${normalized}:`, error);
  }

  const data = (await fetchFromYouTube('search', {
    part: 'snippet',
    q: handle,
    type: 'channel',
    maxResults: '1',
  })) as SearchResponse;

  const first = data.items?.[0];
  if (!first) throw new Error(notFoundMessage);

  try {
    await handleCache.set({
      handle: normalized,
      channelId: first.snippet.channelId,
      channelTitle: first.snippet.title ?? null,
      thumbnailUrl: first.snippet.thumbnails?.default?.url ?? null,
    });
  } catch (error) {
    console.error(`[handleCache] write failed for @${normalized}:`, error);
  }

  return first.snippet.channelId;
}

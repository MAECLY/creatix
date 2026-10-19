import { NextRequest } from 'next/server';
import {
  extractChannelId,
  parseDuration,
  generateAnalytics,
  YouTubeVideo,
  ChannelInfo,
} from '@/lib/youtube';
import { enforceDailyLimit } from '@/server/usageLimit';
import { resolveChannelIdByHandle } from '@/server/youtube/resolveHandle';
import { youtubeApiBase } from '@/server/youtube/apiBase';

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;

/**
 * Machine-readable error codes for the analyzer client, which maps them to
 * localized messages (`errors.*`). `error` keeps a human-readable text for
 * API consumers; the UI never shows it.
 */
export type AnalyzerErrorCode = 'empty_url' | 'invalid_url' | 'not_configured' | 'channel_not_found' | 'youtube_unavailable';
const CHANNEL_NOT_FOUND = 'Canal no encontrado';
const YOUTUBE_API_BASE = youtubeApiBase();

async function fetchFromYouTube(endpoint: string, params: Record<string, string>) {
  const url = new URL(`${YOUTUBE_API_BASE}/${endpoint}`);
  url.searchParams.append('key', YOUTUBE_API_KEY || '');
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.append(key, value);
  });

  const response = await fetch(url.toString());
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'YouTube API error');
  }
  return response.json();
}

async function getChannelInfo(channelId: string): Promise<ChannelInfo> {
  const data = await fetchFromYouTube('channels', {
    part: 'snippet,statistics,contentDetails',
    id: channelId,
  });

  if (!data.items || data.items.length === 0) {
    throw new Error(CHANNEL_NOT_FOUND);
  }

  const channel = data.items[0];
  return {
    id: channel.id,
    title: channel.snippet.title,
    description: channel.snippet.description,
    subscriberCount: parseInt(channel.statistics.subscriberCount || '0', 10),
    videoCount: parseInt(channel.statistics.videoCount || '0', 10),
    viewCount: parseInt(channel.statistics.viewCount || '0', 10),
    thumbnailUrl: channel.snippet.thumbnails?.high?.url || channel.snippet.thumbnails?.default?.url,
    customUrl: channel.snippet.customUrl || '',
  };
}

async function getUploadPlaylistId(channelId: string): Promise<string> {
  const data = await fetchFromYouTube('channels', {
    part: 'contentDetails',
    id: channelId,
  });

  if (!data.items || data.items.length === 0) {
    throw new Error(CHANNEL_NOT_FOUND);
  }

  return data.items[0].contentDetails.relatedPlaylists.uploads;
}

async function getAllVideosFromPlaylist(
  playlistId: string,
  totalExpected: number,
  onProgress: (current: number, total: number) => void
): Promise<YouTubeVideo[]> {
  const videos: YouTubeVideo[] = [];
  let pageToken = '';

  do {
    const params: Record<string, string> = {
      part: 'snippet,contentDetails',
      playlistId,
      maxResults: '50',
    };

    if (pageToken) {
      params.pageToken = pageToken;
    }

    const data = await fetchFromYouTube('playlistItems', params);

    if (data.items) {
      const videoIds = data.items.map((item: { contentDetails: { videoId: string } }) => item.contentDetails.videoId).join(',');

      const videoDetails = await fetchFromYouTube('videos', {
        part: 'contentDetails,statistics,snippet',
        id: videoIds,
      });

      const detailsMap = new Map();
      videoDetails.items?.forEach((item: {
        id: string;
        contentDetails: { duration: string };
        statistics: { viewCount: string; likeCount: string; commentCount: string };
        snippet?: { tags?: string[]; categoryId?: string };
      }) => {
        detailsMap.set(item.id, item);
      });

      data.items.forEach((item: { contentDetails: { videoId: string }; snippet: { title: string; description: string; publishedAt: string; thumbnails: { high?: { url: string }; default?: { url: string } } } }) => {
        const videoId = item.contentDetails.videoId;
        const details = detailsMap.get(videoId);

        if (details) {
          const duration = details.contentDetails?.duration || 'PT0S';
          const thumbnailUrl = item.snippet.thumbnails?.high?.url || item.snippet.thumbnails?.default?.url || '';
          videos.push({
            id: videoId,
            title: item.snippet.title,
            description: item.snippet.description,
            publishedAt: item.snippet.publishedAt,
            thumbnailUrl,
            duration,
            durationSeconds: parseDuration(duration),
            viewCount: parseInt(details.statistics?.viewCount || '0', 10),
            likeCount: parseInt(details.statistics?.likeCount || '0', 10),
            commentCount: parseInt(details.statistics?.commentCount || '0', 10),
            tags: details.snippet?.tags || [],
            categoryId: details.snippet?.categoryId || '',
          });
        }
      });

      // Report progress
      onProgress(videos.length, totalExpected);
    }

    pageToken = data.nextPageToken || '';
  } while (pageToken);

  return videos;
}

const jsonError = (status: number, error: string, code: AnalyzerErrorCode) =>
  Response.json({ error, code }, { status });

export async function POST(request: NextRequest) {
  // Validate everything that costs no YouTube quota first, so bad input or a
  // misconfigured server never uses up the visitor's daily analyses.
  if (!YOUTUBE_API_KEY) {
    return jsonError(500, 'YouTube API key no configurada. Agrega YOUTUBE_API_KEY a tu archivo .env.local', 'not_configured');
  }

  let url: unknown;
  try {
    ({ url } = await request.json());
  } catch {
    return jsonError(400, 'URL es requerida', 'empty_url');
  }

  if (typeof url !== 'string' || !url.trim()) {
    return jsonError(400, 'URL es requerida', 'empty_url');
  }

  const channelIdentifier = extractChannelId(url);
  if (!channelIdentifier) {
    return jsonError(
      400,
      'URL de canal invalida. Formatos soportados: youtube.com/channel/ID, youtube.com/@handle, youtube.com/user/username',
      'invalid_url',
    );
  }

  // Daily limit protects the shared YouTube API quota. Unknown IPs (local dev)
  // are not limited. A failed analysis gives its unit back.
  const { response: limited, release } = await enforceDailyLimit(request, 'analysis');
  if (limited) return limited;

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      let isClosed = false;

      const send = (data: object) => {
        if (!isClosed) {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
        }
      };

      const closeController = () => {
        if (!isClosed) {
          isClosed = true;
          controller.close();
        }
      };

      try {
        // Step 1: Resolve the channel identifier
        send({ type: 'progress', step: 1, message: 'Buscando canal...', progress: 10 });

        let channelId: string;

        if (channelIdentifier.type === 'id') {
          channelId = channelIdentifier.value;
        } else {
          channelId = await resolveChannelIdByHandle(channelIdentifier.value, fetchFromYouTube, CHANNEL_NOT_FOUND);
        }

        // Step 2: Get channel info
        send({ type: 'progress', step: 2, message: 'Obteniendo informacion del canal...', progress: 25 });
        const channelInfo = await getChannelInfo(channelId);

        // Step 3: Get upload playlist
        send({ type: 'progress', step: 3, message: 'Cargando lista de videos...', progress: 40 });
        const uploadPlaylistId = await getUploadPlaylistId(channelId);

        // Step 4: Get all videos with progress updates
        const totalVideos = channelInfo.videoCount;

        const videos = await getAllVideosFromPlaylist(
          uploadPlaylistId,
          totalVideos,
          (current, total) => {
            const videoProgress = 40 + (current / total) * 45; // Progress from 40% to 85%
            send({
              type: 'progress',
              step: 4,
              message: 'Descargando estadisticas...',
              progress: Math.min(85, Math.round(videoProgress)),
              // The client renders the localized "{current} of {total} videos".
              current,
              total,
            });
          }
        );

        // Step 5: Generate analytics
        send({ type: 'progress', step: 5, message: 'Generando analiticas...', progress: 90 });
        const analytics = generateAnalytics(channelInfo, videos);

        // Complete
        send({ type: 'complete', data: analytics });

      } catch (error) {
        console.error('YouTube API error:', error);
        await release();
        const notFound = error instanceof Error && error.message === CHANNEL_NOT_FOUND;
        const code: AnalyzerErrorCode = notFound ? 'channel_not_found' : 'youtube_unavailable';
        // The upstream message is only logged; the client shows a localized text for the code.
        send({ type: 'error', code, message: notFound ? CHANNEL_NOT_FOUND : 'Error al obtener datos de YouTube' });
      } finally {
        closeController();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}

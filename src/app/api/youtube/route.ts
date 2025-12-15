import { NextRequest } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { createClient as createServerClient } from '@/lib/supabase/server';
import {
  extractChannelId,
  parseDuration,
  generateAnalytics,
  YouTubeVideo,
  ChannelInfo,
} from '@/lib/youtube';
import { TIER_CONFIG, type PremiumTier } from '@/lib/kofi';

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;
const ANONYMOUS_ANALYSIS_LIMIT = 1;

/**
 * Get Supabase admin client (lazy initialization)
 */
function getSupabaseAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

/**
 * Extract client IP from request headers
 */
function getClientIP(request: NextRequest): string {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    request.headers.get('cf-connecting-ip') ||
    'unknown'
  );
}
const YOUTUBE_API_BASE = 'https://www.googleapis.com/youtube/v3';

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

/**
 * Get channel ID from handle with caching
 * Uses Supabase cache to avoid expensive search.list API calls (100 units each)
 * Cache hit = 0 units, Cache miss = 100 units + saves to cache
 */
async function getChannelByHandle(handle: string): Promise<string> {
  const normalizedHandle = handle.toLowerCase().replace('@', '');
  const supabaseAdmin = getSupabaseAdmin();

  // 1. Check cache first (0 API units)
  try {
    const { data: cached } = await supabaseAdmin
      .from('channel_handle_cache')
      .select('channel_id')
      .eq('handle', normalizedHandle)
      .single();

    if (cached?.channel_id) {
      console.log(`[Cache HIT] Handle @${normalizedHandle} → ${cached.channel_id}`);
      return cached.channel_id;
    }
  } catch {
    // Cache miss, continue to API call
  }

  // 2. Cache miss - call YouTube API (100 units)
  console.log(`[Cache MISS] Handle @${normalizedHandle} - calling YouTube API`);
  const searchData = await fetchFromYouTube('search', {
    part: 'snippet',
    q: handle,
    type: 'channel',
    maxResults: '1',
  });

  if (!searchData.items || searchData.items.length === 0) {
    throw new Error('Canal no encontrado');
  }

  const channelId = searchData.items[0].snippet.channelId;
  const channelTitle = searchData.items[0].snippet.title;
  const thumbnailUrl = searchData.items[0].snippet.thumbnails?.default?.url;

  // 3. Save to cache for future requests
  try {
    await supabaseAdmin.from('channel_handle_cache').upsert(
      {
        handle: normalizedHandle,
        channel_id: channelId,
        channel_title: channelTitle,
        thumbnail_url: thumbnailUrl,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'handle' }
    );
    console.log(`[Cache SAVED] Handle @${normalizedHandle} → ${channelId}`);
  } catch (cacheError) {
    // Don't fail the request if caching fails
    console.error('[Cache ERROR] Failed to save:', cacheError);
  }

  return channelId;
}

async function getChannelInfo(channelId: string): Promise<ChannelInfo> {
  const data = await fetchFromYouTube('channels', {
    part: 'snippet,statistics,contentDetails',
    id: channelId,
  });

  if (!data.items || data.items.length === 0) {
    throw new Error('Canal no encontrado');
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
    throw new Error('Canal no encontrado');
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
            // Premium feature data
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

export async function POST(request: NextRequest) {
  // Get client IP for anonymous tracking
  const clientIP = getClientIP(request);
  const today = new Date().toISOString().split('T')[0];

  // Check if user is authenticated
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  const supabaseAdmin = getSupabaseAdmin();

  // For anonymous users, check IP-based limit (1/day)
  if (!user && clientIP !== 'unknown') {
    try {
      const { data: usage } = await supabaseAdmin
        .from('analysis_usage')
        .select('count')
        .eq('ip_address', clientIP)
        .eq('date', today)
        .single();

      if (usage && usage.count >= ANONYMOUS_ANALYSIS_LIMIT) {
        return new Response(
          JSON.stringify({
            error: 'limit_reached',
            message: 'Register to continue analyzing channels',
          }),
          {
            status: 429,
            headers: { 'Content-Type': 'application/json' },
          }
        );
      }
    } catch {
      // No usage record found, user can proceed
    }
  }

  // For logged-in users, check tier-based limit
  let userTier: PremiumTier = 'free';
  if (user) {
    try {
      const { data: userPremium } = await supabaseAdmin
        .from('user_premium')
        .select('tier, is_premium, premium_until')
        .eq('user_id', user.id)
        .single();

      // Check if premium is still valid
      if (userPremium?.is_premium && userPremium?.premium_until) {
        const premiumUntil = new Date(userPremium.premium_until);
        if (premiumUntil > new Date()) {
          userTier = userPremium.tier as PremiumTier;
        }
      }
    } catch {
      // No premium record, user is free tier
    }

    const dailyLimit = TIER_CONFIG[userTier].features.analysisPerDay;

    // Check limit only if not unlimited (-1)
    if (dailyLimit !== -1) {
      try {
        const { data: usage } = await supabaseAdmin
          .from('analysis_usage')
          .select('count')
          .eq('user_id', user.id)
          .eq('date', today)
          .single();

        if (usage && usage.count >= dailyLimit) {
          return new Response(
            JSON.stringify({
              error: 'daily_limit_reached',
              message: 'Has alcanzado tu límite diario de análisis',
              limit: dailyLimit,
              tier: userTier,
              upgrade_url: '/support',
            }),
            {
              status: 429,
              headers: { 'Content-Type': 'application/json' },
            }
          );
        }
      } catch {
        // No usage record found, user can proceed
      }
    }
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (data: object) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
      };

      try {
        // Validate API key
        if (!YOUTUBE_API_KEY) {
          send({ type: 'error', message: 'YouTube API key no configurada. Agrega YOUTUBE_API_KEY a tu archivo .env.local' });
          controller.close();
          return;
        }

        const { url } = await request.json();

        if (!url) {
          send({ type: 'error', message: 'URL es requerida' });
          controller.close();
          return;
        }

        // Step 1: Extract channel identifier
        send({ type: 'progress', step: 1, message: 'Buscando canal...', progress: 10 });

        const channelIdentifier = extractChannelId(url);

        if (!channelIdentifier) {
          send({ type: 'error', message: 'URL de canal invalida. Formatos soportados: youtube.com/channel/ID, youtube.com/@handle, youtube.com/user/username' });
          controller.close();
          return;
        }

        let channelId: string;

        if (channelIdentifier.type === 'id') {
          channelId = channelIdentifier.value;
        } else {
          channelId = await getChannelByHandle(channelIdentifier.value);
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
              detail: `${current} de ${total} videos`,
            });
          }
        );

        // Step 5: Generate analytics
        send({ type: 'progress', step: 5, message: 'Generando analiticas...', progress: 90 });
        const analytics = generateAnalytics(channelInfo, videos);

        // Increment usage counter
        const adminClient = getSupabaseAdmin();
        try {
          if (user) {
            // Track by user_id for logged-in users
            const { data: existing } = await adminClient
              .from('analysis_usage')
              .select('id, count')
              .eq('user_id', user.id)
              .eq('date', today)
              .single();

            if (existing) {
              await adminClient
                .from('analysis_usage')
                .update({ count: existing.count + 1 })
                .eq('id', existing.id);
            } else {
              await adminClient
                .from('analysis_usage')
                .insert({
                  user_id: user.id,
                  date: today,
                  count: 1,
                });
            }
          } else if (clientIP !== 'unknown') {
            // Track by IP for anonymous users
            const { data: existing } = await adminClient
              .from('analysis_usage')
              .select('id, count')
              .eq('ip_address', clientIP)
              .eq('date', today)
              .single();

            if (existing) {
              await adminClient
                .from('analysis_usage')
                .update({ count: existing.count + 1 })
                .eq('id', existing.id);
            } else {
              await adminClient
                .from('analysis_usage')
                .insert({
                  ip_address: clientIP,
                  date: today,
                  count: 1,
                });
            }
          }
        } catch (usageError) {
          console.error('Error tracking usage:', usageError);
          // Don't fail the request if usage tracking fails
        }

        // Complete
        send({ type: 'complete', data: analytics });

      } catch (error) {
        console.error('YouTube API error:', error);
        send({ type: 'error', message: error instanceof Error ? error.message : 'Error al obtener datos de YouTube' });
      } finally {
        controller.close();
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

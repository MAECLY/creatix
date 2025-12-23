import { NextRequest } from 'next/server';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { createClient as createServerClient } from '@/lib/supabase/server';
import {
  extractChannelId,
  parseDuration,
  generateAnalytics,
  YouTubeVideo,
  ChannelInfo,
  AnalyticsData,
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
    const { data: cached, error: cacheError } = await supabaseAdmin
      .from('channel_handle_cache')
      .select('channel_id')
      .eq('handle', normalizedHandle)
      .single();

    // PGRST116 = not found (actual cache miss), anything else is a real error
    if (cacheError && cacheError.code !== 'PGRST116') {
      console.error(`[Cache ERROR] Failed to read cache for @${normalizedHandle}:`, cacheError);
    }

    if (cached?.channel_id) {
      console.log(`[Cache HIT] Handle @${normalizedHandle} → ${cached.channel_id}`);
      return cached.channel_id;
    }

    console.log(`[Cache MISS] Handle @${normalizedHandle} - no cached entry`);
  } catch (error) {
    console.error(`[Cache FAILURE] Unexpected error checking cache for @${normalizedHandle}:`, error);
    // Continue to API call but log the real error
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

/**
 * Result of saving monthly snapshots
 */
interface SnapshotSaveResult {
  success: boolean;
  savedCount: number;
  error?: string;
}

/**
 * Save monthly snapshots for historical comparison feature
 * Only saves for Pro+ users who have historicalComparison enabled
 * Returns result status instead of silently failing
 */
async function saveMonthlySnapshots(
  supabaseAdmin: SupabaseClient,
  userId: string,
  channelInfo: ChannelInfo,
  videos: YouTubeVideo[],
  analytics: AnalyticsData
): Promise<SnapshotSaveResult> {
  try {
    // Get the last 12 months from monthlyStats
    const monthlyKeys = Object.keys(analytics.monthlyStats).sort().slice(-12);

    if (monthlyKeys.length === 0) {
      console.log('[Monthly Snapshots] No monthly data to save');
      return { success: true, savedCount: 0 };
    }

    // Calculate additional metrics per month for VIP features
    const monthlyVideos: Record<string, YouTubeVideo[]> = {};
    videos.forEach((video) => {
      const date = new Date(video.publishedAt);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      if (!monthlyVideos[monthKey]) {
        monthlyVideos[monthKey] = [];
      }
      monthlyVideos[monthKey].push(video);
    });

    // Prepare snapshot records
    const snapshots = monthlyKeys.map((monthKey) => {
      const stats = analytics.monthlyStats[monthKey];
      const monthVids = monthlyVideos[monthKey] || [];

      // Calculate shorts count (videos < 60 seconds)
      const shortsCount = monthVids.filter(v => v.durationSeconds < 60).length;
      const longFormCount = monthVids.filter(v => v.durationSeconds >= 60).length;

      // Calculate total likes and comments
      const totalLikes = monthVids.reduce((sum, v) => sum + v.likeCount, 0);
      const totalComments = monthVids.reduce((sum, v) => sum + v.commentCount, 0);

      // Calculate engagement rate: (likes + comments) / views * 100
      const engagementRate = stats.totalViews > 0
        ? ((totalLikes + totalComments) / stats.totalViews) * 100
        : 0;

      // Get top video views for the month
      const topVideoViews = monthVids.length > 0
        ? Math.max(...monthVids.map(v => v.viewCount))
        : 0;

      return {
        user_id: userId,
        channel_id: channelInfo.id,
        channel_title: channelInfo.title,
        channel_thumbnail: channelInfo.thumbnailUrl,
        month_key: monthKey,
        video_count: stats.count,
        total_views: stats.totalViews,
        avg_views: Math.round(stats.avgViews),
        total_duration: stats.totalDuration,
        avg_duration: Math.round(stats.avgDuration),
        shorts_count: shortsCount,
        long_form_count: longFormCount,
        total_likes: totalLikes,
        total_comments: totalComments,
        engagement_rate: Math.round(engagementRate * 100) / 100, // 2 decimal places
        top_video_views: topVideoViews,
      };
    });

    // Upsert all snapshots (update if exists, insert if new)
    const { error } = await supabaseAdmin
      .from('monthly_snapshots')
      .upsert(snapshots, {
        onConflict: 'user_id,channel_id,month_key',
      });

    if (error) {
      console.error('[Monthly Snapshots] Error saving:', error);
      return {
        success: false,
        savedCount: 0,
        error: `Database error: ${error.message || 'Unknown error'}`
      };
    }

    console.log(`[Monthly Snapshots] Saved ${snapshots.length} months for channel ${channelInfo.id}`);
    return { success: true, savedCount: snapshots.length };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('[Monthly Snapshots] Unexpected error:', error);
    return {
      success: false,
      savedCount: 0,
      error: `Unexpected error: ${errorMessage}`
    };
  }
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
      const { data: usage, error: usageError } = await supabaseAdmin
        .from('analysis_usage')
        .select('count')
        .eq('ip_address', clientIP)
        .eq('date', today)
        .single();

      // PGRST116 = not found (no usage record), anything else is a real error
      if (usageError && usageError.code !== 'PGRST116') {
        console.error('[Usage Check] Database error for anonymous user:', usageError);
      }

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
    } catch (error) {
      console.error('[Usage Check] Unexpected error for anonymous user:', error);
      // Allow user to proceed on error
    }
  }

  // For logged-in users, check tier-based limit
  let userTier: PremiumTier = 'free';
  if (user) {
    try {
      const { data: userPremium, error: premiumError } = await supabaseAdmin
        .from('user_premium')
        .select('tier, is_premium, premium_until')
        .eq('user_id', user.id)
        .single();

      // PGRST116 = not found (no premium record), anything else is a real error
      if (premiumError && premiumError.code !== 'PGRST116') {
        console.error(`[Premium Lookup] Database error for user ${user.id}:`, premiumError);
      }

      // Check if premium is still valid
      if (userPremium?.is_premium && userPremium?.premium_until) {
        const premiumUntil = new Date(userPremium.premium_until);
        if (premiumUntil > new Date()) {
          userTier = userPremium.tier as PremiumTier;
        }
      }
    } catch (error) {
      console.error(`[Premium Lookup] Unexpected error for user ${user.id}:`, error);
      // Fall back to free tier on error
    }

    const dailyLimit = TIER_CONFIG[userTier].features.analysisPerDay;

    // Check limit only if not unlimited (-1)
    if (dailyLimit !== -1) {
      try {
        const { data: usage, error: usageError } = await supabaseAdmin
          .from('analysis_usage')
          .select('count')
          .eq('user_id', user.id)
          .eq('date', today)
          .single();

        // PGRST116 = not found (no usage record), anything else is a real error
        if (usageError && usageError.code !== 'PGRST116') {
          console.error(`[Usage Check] Database error for user ${user.id}:`, usageError);
        }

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
      } catch (error) {
        console.error(`[Usage Check] Unexpected error for user ${user.id}:`, error);
        // Allow user to proceed on error
      }
    }
  }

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
        // Validate API key
        if (!YOUTUBE_API_KEY) {
          send({ type: 'error', message: 'YouTube API key no configurada. Agrega YOUTUBE_API_KEY a tu archivo .env.local' });
          closeController();
          return;
        }

        const { url } = await request.json();

        if (!url) {
          send({ type: 'error', message: 'URL es requerida' });
          closeController();
          return;
        }

        // Step 1: Extract channel identifier
        send({ type: 'progress', step: 1, message: 'Buscando canal...', progress: 10 });

        const channelIdentifier = extractChannelId(url);

        if (!channelIdentifier) {
          send({ type: 'error', message: 'URL de canal invalida. Formatos soportados: youtube.com/channel/ID, youtube.com/@handle, youtube.com/user/username' });
          closeController();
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

        // Save monthly snapshots for Pro+ users (historical comparison feature)
        if (user && TIER_CONFIG[userTier].features.historicalComparison) {
          const snapshotResult = await saveMonthlySnapshots(
            supabaseAdmin,
            user.id,
            channelInfo,
            videos,
            analytics
          );

          // Notify user if snapshot saving failed (don't fail the main request)
          if (!snapshotResult.success) {
            send({
              type: 'warning',
              code: 'SNAPSHOT_SAVE_FAILED',
              message: 'Historical data could not be saved. Your analysis is complete but historical comparison may be incomplete.',
              details: snapshotResult.error,
            });
          }
        }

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

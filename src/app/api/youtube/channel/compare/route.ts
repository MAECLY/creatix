import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { extractChannelId } from '@/lib/youtube';
import {
  type EnhancedChannelData,
  type VideoBasic,
  type CategoryStats,
  type TitleAnalysis,
  type GrowthTrend,
  YOUTUBE_CATEGORIES,
  CATEGORY_RPM_ESTIMATES,
  getChannelAge,
  calculateHealthScore,
  getSponsorPotential,
} from '@/types/compare';
import { PremiumTier } from '@/lib/kofi';

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;
const YOUTUBE_API_BASE = 'https://www.googleapis.com/youtube/v3';

function getSupabaseAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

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

async function getChannelByHandle(handle: string): Promise<string> {
  const normalizedHandle = handle.toLowerCase().replace('@', '');
  const supabaseAdmin = getSupabaseAdmin();

  try {
    const { data: cached } = await supabaseAdmin
      .from('channel_handle_cache')
      .select('channel_id')
      .eq('handle', normalizedHandle)
      .single();

    if (cached?.channel_id) {
      return cached.channel_id;
    }
  } catch {
    // Cache miss
  }

  const searchData = await fetchFromYouTube('search', {
    part: 'snippet',
    q: handle,
    type: 'channel',
    maxResults: '1',
  });

  if (!searchData.items || searchData.items.length === 0) {
    throw new Error('Channel not found');
  }

  const channelId = searchData.items[0].snippet.channelId;
  const channelTitle = searchData.items[0].snippet.title;
  const thumbnailUrl = searchData.items[0].snippet.thumbnails?.default?.url;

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
  } catch {
    // Don't fail if caching fails
  }

  return channelId;
}

// Parse ISO 8601 duration to seconds
function parseDuration(duration: string): number {
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  const hours = parseInt(match[1] || '0', 10);
  const minutes = parseInt(match[2] || '0', 10);
  const seconds = parseInt(match[3] || '0', 10);
  return hours * 3600 + minutes * 60 + seconds;
}

// Check if video is a Short (< 60 seconds and vertical aspect ratio)
function isShort(durationSeconds: number): boolean {
  return durationSeconds > 0 && durationSeconds <= 60;
}

// Fetch videos for a channel with pagination
async function fetchChannelVideos(
  channelId: string,
  maxVideos: number = 50
): Promise<VideoBasic[]> {
  const videos: VideoBasic[] = [];

  // First, get the uploads playlist ID
  const channelData = await fetchFromYouTube('channels', {
    part: 'contentDetails',
    id: channelId,
  });

  if (!channelData.items?.[0]?.contentDetails?.relatedPlaylists?.uploads) {
    return videos;
  }

  const uploadsPlaylistId = channelData.items[0].contentDetails.relatedPlaylists.uploads;

  // Fetch playlist items
  let nextPageToken = '';
  while (videos.length < maxVideos) {
    const params: Record<string, string> = {
      part: 'snippet',
      playlistId: uploadsPlaylistId,
      maxResults: Math.min(50, maxVideos - videos.length).toString(),
    };
    if (nextPageToken) {
      params.pageToken = nextPageToken;
    }

    const playlistData = await fetchFromYouTube('playlistItems', params);

    if (!playlistData.items || playlistData.items.length === 0) break;

    const videoIds = playlistData.items
      .map((item: { snippet: { resourceId: { videoId: string } } }) => item.snippet.resourceId.videoId)
      .join(',');

    // Fetch video details
    const videoDetails = await fetchFromYouTube('videos', {
      part: 'snippet,statistics,contentDetails',
      id: videoIds,
    });

    for (const video of videoDetails.items || []) {
      const durationSeconds = parseDuration(video.contentDetails?.duration || 'PT0S');

      videos.push({
        id: video.id,
        title: video.snippet.title,
        publishedAt: video.snippet.publishedAt,
        viewCount: parseInt(video.statistics?.viewCount || '0', 10),
        likeCount: parseInt(video.statistics?.likeCount || '0', 10),
        commentCount: parseInt(video.statistics?.commentCount || '0', 10),
        duration: video.contentDetails?.duration || 'PT0S',
        thumbnailUrl: video.snippet.thumbnails?.medium?.url || video.snippet.thumbnails?.default?.url,
        isShort: isShort(durationSeconds),
      });
    }

    nextPageToken = playlistData.nextPageToken;
    if (!nextPageToken) break;
  }

  return videos;
}

// Analyze title patterns
function analyzeTitles(videos: VideoBasic[]): TitleAnalysis {
  if (videos.length === 0) {
    return {
      avgLength: 0,
      hasEmoji: 0,
      hasNumbers: 0,
      hasAllCaps: 0,
      commonWords: [],
    };
  }

  const emojiRegex = /[\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/gu;
  const numberRegex = /\d+/;

  let totalLength = 0;
  let withEmoji = 0;
  let withNumbers = 0;
  let withCaps = 0;
  const wordCounts: Record<string, number> = {};

  for (const video of videos) {
    const title = video.title;
    totalLength += title.length;

    if (emojiRegex.test(title)) withEmoji++;
    if (numberRegex.test(title)) withNumbers++;

    // Check for caps words
    const words = title.split(/\s+/);
    const capsWords = words.filter(w => w.length > 2 && w === w.toUpperCase());
    if (capsWords.length > 0) withCaps++;

    // Count common words (excluding stop words)
    const stopWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'it', 'this', 'that', 'i', 'you', 'we', 'they', 'my', 'your', 'el', 'la', 'los', 'las', 'un', 'una', 'de', 'en', 'y', 'que', 'es', 'con', 'por', 'para']);
    for (const word of words) {
      const cleanWord = word.toLowerCase().replace(/[^a-záéíóúñ]/gi, '');
      if (cleanWord.length > 2 && !stopWords.has(cleanWord)) {
        wordCounts[cleanWord] = (wordCounts[cleanWord] || 0) + 1;
      }
    }
  }

  const commonWords = Object.entries(wordCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([word, count]) => ({ word, count }));

  return {
    avgLength: Math.round(totalLength / videos.length),
    hasEmoji: Math.round((withEmoji / videos.length) * 100),
    hasNumbers: Math.round((withNumbers / videos.length) * 100),
    hasAllCaps: Math.round((withCaps / videos.length) * 100),
    commonWords,
  };
}

// Calculate category breakdown (simplified - uses video categories if available)
function calculateCategoryBreakdown(videos: VideoBasic[]): CategoryStats[] {
  // Since we don't have category info in VideoBasic, we'll estimate based on content
  // This is a simplified version - in production, you'd fetch video categories
  const categoryMap: Record<string, { count: number; views: number }> = {};

  // Group all videos as "Content" for now
  // In a full implementation, you'd fetch categoryId from YouTube API
  const categoryId = '24'; // Entertainment as default
  categoryMap[categoryId] = {
    count: videos.length,
    views: videos.reduce((sum, v) => sum + v.viewCount, 0),
  };

  return Object.entries(categoryMap).map(([id, data]) => ({
    categoryId: id,
    categoryName: YOUTUBE_CATEGORIES[id] || 'Other',
    videoCount: data.count,
    totalViews: data.views,
    avgViews: Math.round(data.views / data.count),
    percentage: 100,
  }));
}

// Calculate growth trend from recent videos
function calculateGrowthTrend(videos: VideoBasic[]): GrowthTrend {
  if (videos.length < 5) {
    return {
      trend: 'stable',
      percentageChange: 0,
      dataPoints: [],
    };
  }

  // Sort by publish date
  const sorted = [...videos].sort(
    (a, b) => new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime()
  );

  // Split into first half and second half
  const midpoint = Math.floor(sorted.length / 2);
  const firstHalf = sorted.slice(0, midpoint);
  const secondHalf = sorted.slice(midpoint);

  const firstAvg = firstHalf.reduce((sum, v) => sum + v.viewCount, 0) / firstHalf.length;
  const secondAvg = secondHalf.reduce((sum, v) => sum + v.viewCount, 0) / secondHalf.length;

  const percentageChange = firstAvg > 0 ? ((secondAvg - firstAvg) / firstAvg) * 100 : 0;

  let trend: GrowthTrend['trend'];
  if (percentageChange > 50) trend = 'explosive';
  else if (percentageChange > 10) trend = 'growing';
  else if (percentageChange > -10) trend = 'stable';
  else trend = 'declining';

  // Create data points (last 10 videos)
  const dataPoints = sorted.slice(-10).map(v => ({
    date: v.publishedAt.split('T')[0],
    value: v.viewCount,
  }));

  return {
    trend,
    percentageChange: Math.round(percentageChange),
    dataPoints,
  };
}

// Estimate monthly revenue
function estimateRevenue(
  viewCount: number,
  channelAgeMonths: number,
  categoryId: string = 'default'
): { min: number; max: number } {
  const monthlyViews = channelAgeMonths > 0 ? viewCount / channelAgeMonths : viewCount;
  const rpm = CATEGORY_RPM_ESTIMATES[categoryId] || CATEGORY_RPM_ESTIMATES.default;

  return {
    min: Math.round((monthlyViews / 1000) * rpm.min),
    max: Math.round((monthlyViews / 1000) * rpm.max),
  };
}

export async function POST(request: NextRequest) {
  try {
    if (!YOUTUBE_API_KEY) {
      return NextResponse.json(
        { error: 'YouTube API key not configured' },
        { status: 500 }
      );
    }

    const { url, tier = 'supporter' } = await request.json() as { url: string; tier: PremiumTier };

    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    const channelIdentifier = extractChannelId(url);
    if (!channelIdentifier) {
      return NextResponse.json({ error: 'Invalid channel URL' }, { status: 400 });
    }

    let channelId: string;
    if (channelIdentifier.type === 'id') {
      channelId = channelIdentifier.value;
    } else {
      channelId = await getChannelByHandle(channelIdentifier.value);
    }

    // Fetch channel info with more details
    const channelData = await fetchFromYouTube('channels', {
      part: 'snippet,statistics,brandingSettings',
      id: channelId,
    });

    if (!channelData.items || channelData.items.length === 0) {
      return NextResponse.json({ error: 'Channel not found' }, { status: 404 });
    }

    const channel = channelData.items[0];
    const { months: channelAgeMonths } = getChannelAge(channel.snippet.publishedAt);

    // Determine how many videos to fetch based on tier
    const maxVideos = tier === 'vip' ? 100 : tier === 'pro' ? 50 : 30;
    const videos = await fetchChannelVideos(channelId, maxVideos);

    // Calculate basic stats
    const shorts = videos.filter(v => v.isShort);
    const longs = videos.filter(v => !v.isShort);
    const avgViewsPerVideo = videos.length > 0
      ? Math.round(videos.reduce((sum, v) => sum + v.viewCount, 0) / videos.length)
      : 0;

    // Calculate engagement rate
    const totalEngagement = videos.reduce((sum, v) => sum + v.likeCount + v.commentCount, 0);
    const totalViews = videos.reduce((sum, v) => sum + v.viewCount, 0);
    const engagementRate = totalViews > 0 ? (totalEngagement / totalViews) * 100 : 0;

    // Upload frequency (videos per month)
    const uploadFrequency = channelAgeMonths > 0
      ? parseInt(channel.statistics.videoCount || '0', 10) / channelAgeMonths
      : 0;

    // Find viral videos (views > 10x average)
    const viralThreshold = avgViewsPerVideo * 10;
    const viralVideos = videos.filter(v => v.viewCount > viralThreshold);

    // Build enhanced channel data
    const enhancedData: EnhancedChannelData = {
      // Basic info
      id: channel.id,
      title: channel.snippet.title,
      thumbnailUrl: channel.snippet.thumbnails?.high?.url || channel.snippet.thumbnails?.default?.url,
      subscriberCount: parseInt(channel.statistics.subscriberCount || '0', 10),
      videoCount: parseInt(channel.statistics.videoCount || '0', 10),
      viewCount: parseInt(channel.statistics.viewCount || '0', 10),

      // Additional basic info
      channelCreatedAt: channel.snippet.publishedAt,
      customUrl: channel.snippet.customUrl || '',
      description: channel.snippet.description || '',
      country: channel.snippet.country || 'Unknown',
      bannerUrl: channel.brandingSettings?.image?.bannerExternalUrl,

      // Computed metrics (Supporter+)
      channelAgeMonths,
      uploadFrequency: Math.round(uploadFrequency * 10) / 10,
      avgViewsPerVideo,
      engagementRate: Math.round(engagementRate * 100) / 100,

      // Shorts breakdown
      shortsCount: shorts.length,
      longsCount: longs.length,
      shortsPercentage: videos.length > 0 ? Math.round((shorts.length / videos.length) * 100) : 0,
      shortsViewsAvg: shorts.length > 0
        ? Math.round(shorts.reduce((sum, v) => sum + v.viewCount, 0) / shorts.length)
        : 0,
      longsViewsAvg: longs.length > 0
        ? Math.round(longs.reduce((sum, v) => sum + v.viewCount, 0) / longs.length)
        : 0,
      shortsEngagementRate: shorts.length > 0
        ? Math.round((shorts.reduce((sum, v) => sum + v.likeCount + v.commentCount, 0) /
            shorts.reduce((sum, v) => sum + v.viewCount, 0)) * 10000) / 100
        : 0,
      longsEngagementRate: longs.length > 0
        ? Math.round((longs.reduce((sum, v) => sum + v.likeCount + v.commentCount, 0) /
            longs.reduce((sum, v) => sum + v.viewCount, 0)) * 10000) / 100
        : 0,

      // Pro features
      topVideos: [...videos].sort((a, b) => b.viewCount - a.viewCount).slice(0, 5),
      viralVideos: viralVideos.slice(0, 5),
      viralRatio: videos.length > 0 ? Math.round((viralVideos.length / videos.length) * 100) : 0,
      categoryBreakdown: calculateCategoryBreakdown(videos),
      titlePatterns: analyzeTitles(videos),
      recentVideos: [...videos].sort(
        (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
      ).slice(0, 30),

      // VIP features - calculate after all other data is ready
      estimatedMonthlyRevenue: { min: 0, max: 0 },
      estimatedRPM: 0,
      sponsorPotential: 'low',
      healthScore: 0,
      growthTrend: calculateGrowthTrend(videos),
      predictedSubsIn6Months: 0,
      consistencyScore: 0,
    };

    // Calculate VIP metrics
    const monthlyRevenue = estimateRevenue(
      enhancedData.viewCount,
      channelAgeMonths
    );
    enhancedData.estimatedMonthlyRevenue = monthlyRevenue;
    enhancedData.estimatedRPM = Math.round(((monthlyRevenue.min + monthlyRevenue.max) / 2) /
      (enhancedData.viewCount / channelAgeMonths / 1000) * 100) / 100 || 2;
    enhancedData.healthScore = calculateHealthScore(enhancedData);
    enhancedData.sponsorPotential = getSponsorPotential(enhancedData);

    // Predict subscribers in 6 months based on growth trend
    const growthMultiplier =
      enhancedData.growthTrend.trend === 'explosive' ? 1.5 :
      enhancedData.growthTrend.trend === 'growing' ? 1.2 :
      enhancedData.growthTrend.trend === 'stable' ? 1.05 : 0.95;
    enhancedData.predictedSubsIn6Months = Math.round(
      enhancedData.subscriberCount * Math.pow(growthMultiplier, 6)
    );

    // Consistency score based on upload regularity
    if (enhancedData.recentVideos.length >= 10) {
      const intervals: number[] = [];
      for (let i = 1; i < Math.min(enhancedData.recentVideos.length, 20); i++) {
        const prev = new Date(enhancedData.recentVideos[i - 1].publishedAt).getTime();
        const curr = new Date(enhancedData.recentVideos[i].publishedAt).getTime();
        intervals.push(Math.abs(prev - curr));
      }
      const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      const variance = intervals.reduce((sum, i) => sum + Math.pow(i - avgInterval, 2), 0) / intervals.length;
      const stdDev = Math.sqrt(variance);
      // Lower std deviation = more consistent = higher score
      enhancedData.consistencyScore = Math.max(0, Math.min(100, 100 - (stdDev / avgInterval) * 50));
    }

    return NextResponse.json(enhancedData);
  } catch (error) {
    console.error('Compare API error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

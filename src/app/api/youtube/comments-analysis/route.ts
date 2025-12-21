import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { TIER_CONFIG, type PremiumTier } from '@/lib/kofi';
import { analyzeCommentsEnhanced, type YouTubeComment } from '@/lib/comments-enhanced';

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;
const YOUTUBE_API_BASE = 'https://www.googleapis.com/youtube/v3';

interface VideoInfo {
  videoId: string;
  title: string;
  viewCount: number;
  publishedAt: string;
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

/**
 * Fetch channel videos (top by views + most recent)
 */
async function fetchChannelVideos(channelId: string): Promise<VideoInfo[]> {
  // Get uploads playlist ID
  const channelData = await fetchFromYouTube('channels', {
    part: 'contentDetails,snippet',
    id: channelId,
  });

  if (!channelData.items?.[0]) {
    throw new Error('Channel not found');
  }

  const uploadsPlaylistId = channelData.items[0].contentDetails?.relatedPlaylists?.uploads;
  if (!uploadsPlaylistId) {
    throw new Error('Could not find uploads playlist');
  }

  // Get videos from uploads playlist
  const playlistData = await fetchFromYouTube('playlistItems', {
    part: 'contentDetails,snippet',
    playlistId: uploadsPlaylistId,
    maxResults: '50',
  });

  const videoIds = playlistData.items?.map((item: { contentDetails: { videoId: string } }) =>
    item.contentDetails.videoId
  ) || [];

  if (videoIds.length === 0) {
    return [];
  }

  // Get video statistics
  const videoData = await fetchFromYouTube('videos', {
    part: 'snippet,statistics',
    id: videoIds.join(','),
  });

  const videos: VideoInfo[] = videoData.items?.map((item: {
    id: string;
    snippet: { title: string; publishedAt: string };
    statistics: { viewCount: string };
  }) => ({
    videoId: item.id,
    title: item.snippet.title,
    viewCount: parseInt(item.statistics.viewCount || '0', 10),
    publishedAt: item.snippet.publishedAt,
  })) || [];

  // Sort by views (descending) and get top 5
  const topByViews = [...videos].sort((a, b) => b.viewCount - a.viewCount).slice(0, 5);

  // Sort by date (most recent) and get top 5
  const mostRecent = [...videos].sort((a, b) =>
    new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  ).slice(0, 5);

  // Combine and deduplicate
  const combined = new Map<string, VideoInfo>();
  [...topByViews, ...mostRecent].forEach(video => {
    combined.set(video.videoId, video);
  });

  return Array.from(combined.values());
}

/**
 * Fetch comments for a single video
 */
async function fetchVideoComments(
  videoId: string,
  videoTitle: string,
  maxResults: number = 100
): Promise<YouTubeComment[]> {
  const comments: YouTubeComment[] = [];
  let nextPageToken: string | undefined;

  try {
    while (comments.length < maxResults) {
      const params: Record<string, string> = {
        part: 'snippet',
        videoId,
        maxResults: String(Math.min(100, maxResults - comments.length)),
        order: 'relevance',
      };

      if (nextPageToken) {
        params.pageToken = nextPageToken;
      }

      const data = await fetchFromYouTube('commentThreads', params);

      if (data.items) {
        const fetchedComments = data.items.map((item: {
          snippet: {
            topLevelComment: {
              id: string;
              snippet: {
                textDisplay: string;
                authorDisplayName: string;
                authorProfileImageUrl: string;
                authorChannelId?: { value: string };
                likeCount: number;
                publishedAt: string;
              };
            };
            totalReplyCount: number;
          };
        }) => ({
          id: item.snippet.topLevelComment.id,
          text: item.snippet.topLevelComment.snippet.textDisplay
            .replace(/<[^>]*>/g, '') // Strip HTML tags
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"')
            .replace(/&#39;/g, "'"),
          authorDisplayName: item.snippet.topLevelComment.snippet.authorDisplayName,
          authorProfileImageUrl: item.snippet.topLevelComment.snippet.authorProfileImageUrl,
          authorChannelId: item.snippet.topLevelComment.snippet.authorChannelId?.value,
          likeCount: item.snippet.topLevelComment.snippet.likeCount || 0,
          replyCount: item.snippet.totalReplyCount || 0,
          publishedAt: item.snippet.topLevelComment.snippet.publishedAt,
          videoId,
          videoTitle,
        }));

        comments.push(...fetchedComments);
      }

      nextPageToken = data.nextPageToken;
      if (!nextPageToken) break;
    }
  } catch (error) {
    // Comments might be disabled
    console.warn(`Failed to fetch comments for video ${videoId}:`, error);
  }

  return comments;
}

export async function POST(request: NextRequest) {
  try {
    if (!YOUTUBE_API_KEY) {
      return NextResponse.json(
        { error: 'YouTube API key not configured' },
        { status: 500 }
      );
    }

    // Check if user has premium access
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Check premium tier
    const { data: premiumData } = await supabase
      .from('user_premium')
      .select('*')
      .eq('user_id', user.id)
      .single();

    const isPremium = premiumData?.is_premium &&
      premiumData?.premium_until &&
      new Date(premiumData.premium_until) > new Date();

    const tier: PremiumTier = isPremium ? premiumData.tier : 'free';
    const hasBasicAccess = TIER_CONFIG[tier].features.commentsAnalyzerBasic;
    const hasAdvancedAccess = TIER_CONFIG[tier].features.commentsAnalyzerAdvanced;

    if (!hasBasicAccess) {
      return NextResponse.json(
        { error: 'Pro subscription required' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { mode, videoId, channelId, videoIds } = body;

    let allComments: YouTubeComment[] = [];

    if (mode === 'video' && videoId) {
      // Single video mode - fetch all comments (up to 1000)
      // First get video title
      const videoData = await fetchFromYouTube('videos', {
        part: 'snippet',
        id: videoId,
      });

      const videoTitle = videoData.items?.[0]?.snippet?.title || videoId;
      allComments = await fetchVideoComments(videoId, videoTitle, 1000);

    } else if (mode === 'channel' && channelId) {
      // Channel mode - get top 5 by views + 5 most recent
      const videos = await fetchChannelVideos(channelId);

      // Fetch comments for each video (100 per video)
      for (const video of videos) {
        const comments = await fetchVideoComments(video.videoId, video.title, 100);
        allComments.push(...comments);
      }

    } else if (mode === 'videos' && videoIds && Array.isArray(videoIds)) {
      // Multiple videos mode (for interconnection from Channel Analyzer)
      const limitedVideoIds = videoIds.slice(0, 10);

      // Get video titles
      const videoData = await fetchFromYouTube('videos', {
        part: 'snippet',
        id: limitedVideoIds.join(','),
      });

      const videoTitles: Record<string, string> = {};
      videoData.items?.forEach((item: { id: string; snippet: { title: string } }) => {
        videoTitles[item.id] = item.snippet.title;
      });

      for (const vid of limitedVideoIds) {
        const comments = await fetchVideoComments(vid, videoTitles[vid] || vid, 100);
        allComments.push(...comments);
      }

    } else {
      return NextResponse.json(
        { error: 'Invalid request. Provide mode with videoId, channelId, or videoIds' },
        { status: 400 }
      );
    }

    if (allComments.length === 0) {
      return NextResponse.json({
        totalComments: 0,
        analyzedAt: new Date().toISOString(),
        mode,
        sentimentBreakdown: { positive: 0, neutral: 0, negative: 0 },
        sentimentPercentages: { positive: 0, neutral: 0, negative: 0 },
        averageSentimentScore: 0,
        overallSentiment: 'neutral',
        sentimentOverTime: [],
        topPositiveComments: [],
        topNegativeComments: [],
        engagementMetrics: {
          avgLikesPerComment: 0,
          avgRepliesPerComment: 0,
          totalLikes: 0,
          totalReplies: 0,
          engagementRate: 0,
        },
        mostEngagedComments: [],
        topFans: [],
        topKeywords: [],
      });
    }

    // Analyze comments with enhanced analysis
    const analysis = analyzeCommentsEnhanced(allComments, {
      mode: mode === 'video' ? 'video' : 'channel',
      includeAdvanced: hasAdvancedAccess,
    });

    return NextResponse.json(analysis);
  } catch (error) {
    console.error('Comments Analysis API error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

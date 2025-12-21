import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { TIER_CONFIG, type PremiumTier } from '@/lib/kofi';
import { analyzeComments, type YouTubeComment } from '@/lib/comments';

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;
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
    const hasAccess = TIER_CONFIG[tier].features.commentAnalysis;

    if (!hasAccess) {
      return NextResponse.json(
        { error: 'VIP subscription required' },
        { status: 403 }
      );
    }

    const { videoIds } = await request.json();

    if (!videoIds || !Array.isArray(videoIds) || videoIds.length === 0) {
      return NextResponse.json(
        { error: 'videoIds array is required' },
        { status: 400 }
      );
    }

    // Limit to 5 videos max to avoid too many API calls
    const limitedVideoIds = videoIds.slice(0, 5);
    const allComments: YouTubeComment[] = [];

    // Fetch comments for each video
    for (const videoId of limitedVideoIds) {
      try {
        const commentsData = await fetchFromYouTube('commentThreads', {
          part: 'snippet',
          videoId,
          maxResults: '50',
          order: 'relevance',
        });

        if (commentsData.items) {
          const comments = commentsData.items.map((item: {
            snippet: {
              topLevelComment: {
                id: string;
                snippet: {
                  textDisplay: string;
                  authorDisplayName: string;
                  authorProfileImageUrl: string;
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
            authorName: item.snippet.topLevelComment.snippet.authorDisplayName,
            authorProfileUrl: item.snippet.topLevelComment.snippet.authorProfileImageUrl,
            likeCount: item.snippet.topLevelComment.snippet.likeCount || 0,
            replyCount: item.snippet.totalReplyCount || 0,
            publishedAt: item.snippet.topLevelComment.snippet.publishedAt,
          }));

          allComments.push(...comments);
        }
      } catch (error) {
        // Comments might be disabled for some videos, continue with others
        console.warn(`Failed to fetch comments for video ${videoId}:`, error);
      }
    }

    if (allComments.length === 0) {
      return NextResponse.json({
        totalComments: 0,
        sentimentBreakdown: { positive: 0, neutral: 0, negative: 0 },
        sentimentPercentages: { positive: 0, neutral: 0, negative: 0 },
        averageSentimentScore: 0,
        overallSentiment: 'neutral',
        topPositiveComments: [],
        topNegativeComments: [],
        mostEngagedComments: [],
        topKeywords: [],
        engagementMetrics: { avgLikesPerComment: 0, avgRepliesPerComment: 0, totalLikes: 0, totalReplies: 0 },
      });
    }

    // Analyze comments using sentiment analysis
    const analysis = analyzeComments(allComments);

    return NextResponse.json(analysis);
  } catch (error) {
    console.error('Comments API error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

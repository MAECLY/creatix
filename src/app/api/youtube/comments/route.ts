import { NextRequest, NextResponse } from 'next/server';
import { analyzeComments, type YouTubeComment } from '@/lib/comments';
import { youtubeApiBase } from '@/server/youtube/apiBase';

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;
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

export async function POST(request: NextRequest) {
  try {
    if (!YOUTUBE_API_KEY) {
      return NextResponse.json(
        { error: 'YouTube API key not configured' },
        { status: 500 }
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

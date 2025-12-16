import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { extractVideoId } from '@/lib/thumbnail';
import type { SingleVideoTagsResult, VideoTagsApiResponse } from '@/types/tags';

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;
const YOUTUBE_API_BASE = 'https://www.googleapis.com/youtube/v3';

async function fetchFromYouTube(
  endpoint: string,
  params: Record<string, string>
) {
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
    // Check authentication
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json<VideoTagsApiResponse>(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Check premium tier (PRO or VIP required)
    const { data: premiumData } = await supabase
      .from('user_premium')
      .select('tier, is_premium, premium_until')
      .eq('user_id', user.id)
      .single();

    const tier = premiumData?.tier || 'free';
    const isPremiumActive =
      premiumData?.is_premium &&
      new Date(premiumData.premium_until) > new Date();
    const hasAccess =
      isPremiumActive && (tier === 'pro' || tier === 'vip');

    if (!hasAccess) {
      return NextResponse.json<VideoTagsApiResponse>(
        { success: false, error: 'PRO tier required' },
        { status: 403 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { url } = body;

    if (!url || typeof url !== 'string') {
      return NextResponse.json<VideoTagsApiResponse>(
        { success: false, error: 'URL is required' },
        { status: 400 }
      );
    }

    // Extract video ID
    const videoId = extractVideoId(url);
    if (!videoId) {
      return NextResponse.json<VideoTagsApiResponse>(
        { success: false, error: 'Invalid YouTube video URL' },
        { status: 400 }
      );
    }

    // Fetch video details from YouTube API
    // Using snippet for tags and statistics for view counts
    const videoData = await fetchFromYouTube('videos', {
      part: 'snippet,statistics',
      id: videoId,
    });

    if (!videoData.items || videoData.items.length === 0) {
      return NextResponse.json<VideoTagsApiResponse>(
        { success: false, error: 'Video not found' },
        { status: 404 }
      );
    }

    const video = videoData.items[0];
    const snippet = video.snippet;
    const statistics = video.statistics;

    const result: SingleVideoTagsResult = {
      videoId,
      title: snippet.title,
      channelTitle: snippet.channelTitle,
      publishedAt: snippet.publishedAt,
      thumbnailUrl:
        snippet.thumbnails?.maxres?.url ||
        snippet.thumbnails?.high?.url ||
        snippet.thumbnails?.medium?.url ||
        snippet.thumbnails?.default?.url ||
        '',
      viewCount: parseInt(statistics.viewCount || '0', 10),
      likeCount: parseInt(statistics.likeCount || '0', 10),
      commentCount: parseInt(statistics.commentCount || '0', 10),
      tags: snippet.tags || [],
      tagCount: (snippet.tags || []).length,
    };

    return NextResponse.json<VideoTagsApiResponse>({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Video tags API error:', error);
    return NextResponse.json<VideoTagsApiResponse>(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

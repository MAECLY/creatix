import { NextRequest, NextResponse } from 'next/server';
import { youtubeApiBase } from '@/server/youtube/apiBase';
import { withDailyLimit } from '@/server/usageLimit';
import { parseTrendingQuery } from '@/server/youtube/trendingQuery';

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;
const YOUTUBE_API_BASE = youtubeApiBase();

export interface TrendingVideo {
  videoId: string;
  title: string;
  channelName: string;
  channelId: string;
  viewCount: number;
  publishedAt: string;
  thumbnailUrl: string;
  categoryId: string;
  duration: string;
}

interface YouTubeVideoItem {
  id: string;
  snippet: {
    title: string;
    channelTitle: string;
    channelId: string;
    publishedAt: string;
    thumbnails: {
      high?: { url: string };
      medium?: { url: string };
      default?: { url: string };
    };
    categoryId: string;
  };
  statistics: {
    viewCount: string;
  };
  contentDetails: {
    duration: string;
  };
}

interface YouTubeResponse {
  items: YouTubeVideoItem[];
  nextPageToken?: string;
}

async function handleGet(request: NextRequest) {
  try {
    if (!YOUTUBE_API_KEY) {
      return NextResponse.json(
        { error: 'YouTube API key not configured' },
        { status: 500 }
      );
    }

    const { searchParams } = new URL(request.url);
    const query = parseTrendingQuery(searchParams);
    if (!query) {
      return NextResponse.json({ error: 'Invalid region, category or maxResults', code: 'invalid_query' }, { status: 400 });
    }
    const { categoryId, regionCode, maxResults } = query;

    // Build YouTube API URL
    const params = new URLSearchParams({
      part: 'snippet,statistics,contentDetails',
      chart: 'mostPopular',
      regionCode,
      maxResults: maxResults.toString(),
      key: YOUTUBE_API_KEY,
    });

    // Add category if specified ('' means all categories)
    if (categoryId) {
      params.append('videoCategoryId', categoryId);
    }

    const apiUrl = `${YOUTUBE_API_BASE}/videos?${params.toString()}`;
    const response = await fetch(apiUrl, {
      next: { revalidate: 300 }, // Cache for 5 minutes
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('YouTube API error:', errorData);
      return NextResponse.json(
        { error: 'Failed to fetch trending videos', code: 'youtube_unavailable' },
        { status: 502 }
      );
    }

    const data: YouTubeResponse = await response.json();

    // Transform to our format
    const videos: TrendingVideo[] = (data.items ?? []).map((item) => ({
      videoId: item.id,
      title: item.snippet.title,
      channelName: item.snippet.channelTitle,
      channelId: item.snippet.channelId,
      viewCount: parseInt(item.statistics.viewCount, 10) || 0,
      publishedAt: item.snippet.publishedAt,
      thumbnailUrl:
        item.snippet.thumbnails.high?.url ||
        item.snippet.thumbnails.medium?.url ||
        item.snippet.thumbnails.default?.url ||
        `https://img.youtube.com/vi/${item.id}/hqdefault.jpg`,
      categoryId: item.snippet.categoryId,
      duration: item.contentDetails.duration,
    }));

    return NextResponse.json({
      videos,
      region: regionCode,
      category: categoryId || 'all',
    });
  } catch (error) {
    console.error('Trending API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// One videos.list call per uncached request: counted against the shared daily API allowance.
export const GET = withDailyLimit('api', handleGet);

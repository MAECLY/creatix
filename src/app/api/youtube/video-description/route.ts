import { NextRequest, NextResponse } from 'next/server';
import { extractVideoId } from '@/lib/thumbnail';
import {
  analyzeDescription,
  extractKeywords,
  calculateReadability,
  generateRecommendations,
} from '@/lib/descriptionAnalyzer';
import type { SingleDescriptionResult, DescriptionApiResponse } from '@/types/descriptionAnalyzer';
import { youtubeApiBase } from '@/server/youtube/apiBase';
import { withDailyLimit } from '@/server/usageLimit';
import { invalidBody, readJsonObject, youtubeErrorResponse } from '@/server/youtube/routeErrors';

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;
const YOUTUBE_API_BASE = youtubeApiBase();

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

async function handlePost(request: NextRequest) {
  try {
    if (!YOUTUBE_API_KEY) {
      return NextResponse.json<DescriptionApiResponse>(
        { success: false, error: 'YouTube API key not configured' },
        { status: 500 }
      );
    }

    const body = await readJsonObject(request);
    if (!body) return invalidBody({ success: false });
    const { url } = body;

    if (!url || typeof url !== 'string') {
      return NextResponse.json<DescriptionApiResponse>(
        { success: false, error: 'URL is required' },
        { status: 400 }
      );
    }

    // Extract video ID
    const videoId = extractVideoId(url);
    if (!videoId) {
      return NextResponse.json<DescriptionApiResponse>(
        { success: false, error: 'Invalid YouTube video URL' },
        { status: 400 }
      );
    }

    // Fetch video details from YouTube API
    const videoData = await fetchFromYouTube('videos', {
      part: 'snippet,statistics',
      id: videoId,
    });

    if (!videoData.items || videoData.items.length === 0) {
      return NextResponse.json<DescriptionApiResponse>(
        { success: false, error: 'Video not found' },
        { status: 404 }
      );
    }

    const video = videoData.items[0];
    const snippet = video.snippet;
    const statistics = video.statistics;
    const description = snippet.description || '';

    // Check for empty description
    if (!description.trim()) {
      return NextResponse.json<DescriptionApiResponse>(
        { success: false, error: 'This video has no description' },
        { status: 400 }
      );
    }

    // Analyze the description
    const viewCount = parseInt(statistics.viewCount || '0', 10);
    const seoScore = analyzeDescription(description, viewCount);
    const keywords = extractKeywords(description, 15);
    const readability = calculateReadability(description);
    const recommendations = generateRecommendations(seoScore);

    const result: SingleDescriptionResult = {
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
      description,
      descriptionLength: description.length,
      wordCount: description.split(/\s+/).filter((w: string) => w.length > 0).length,
      viewCount,
      likeCount: parseInt(statistics.likeCount || '0', 10),
      commentCount: parseInt(statistics.commentCount || '0', 10),
      seoScore,
      keywords,
      readability,
      recommendations,
    };

    return NextResponse.json<DescriptionApiResponse>({
      success: true,
      data: result,
    });
  } catch (error) {
    return youtubeErrorResponse(error, 'Video description API error', { success: false });
  }
}

// One videos.list call per request: counted against the shared daily API allowance.
export const POST = withDailyLimit('api', handlePost);

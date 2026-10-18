import { NextRequest, NextResponse } from 'next/server';
import { withDailyLimit } from '@/server/usageLimit';
import { extractChannelId } from '@/lib/youtube';
import { resolveChannelIdByHandle } from '@/server/youtube/resolveHandle';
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

async function handleGet(request: NextRequest) {
  try {
    if (!YOUTUBE_API_KEY) {
      return NextResponse.json(
        { error: 'YouTube API key not configured' },
        { status: 500 }
      );
    }

    const { searchParams } = new URL(request.url);
    const url = searchParams.get('url');

    if (!url) {
      return NextResponse.json(
        { error: 'URL is required' },
        { status: 400 }
      );
    }

    // Extract channel identifier
    const channelIdentifier = extractChannelId(url);

    if (!channelIdentifier) {
      return NextResponse.json(
        { error: 'Invalid channel URL' },
        { status: 400 }
      );
    }

    let channelId: string;

    if (channelIdentifier.type === 'id') {
      channelId = channelIdentifier.value;
    } else {
      channelId = await resolveChannelIdByHandle(channelIdentifier.value, fetchFromYouTube);
    }

    // Get channel info
    const data = await fetchFromYouTube('channels', {
      part: 'snippet,statistics',
      id: channelId,
    });

    if (!data.items || data.items.length === 0) {
      return NextResponse.json(
        { error: 'Channel not found' },
        { status: 404 }
      );
    }

    const channel = data.items[0];

    return NextResponse.json({
      channelId: channel.id,
      title: channel.snippet.title,
      thumbnail: channel.snippet.thumbnails?.high?.url || channel.snippet.thumbnails?.default?.url,
      subscriberCount: parseInt(channel.statistics.subscriberCount || '0', 10),
      videoCount: parseInt(channel.statistics.videoCount || '0', 10),
    });
  } catch (error) {
    console.error('Channel API error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

async function handlePost(request: NextRequest) {
  try {
    if (!YOUTUBE_API_KEY) {
      return NextResponse.json(
        { error: 'YouTube API key not configured' },
        { status: 500 }
      );
    }

    const { url } = await request.json();

    if (!url) {
      return NextResponse.json(
        { error: 'URL is required' },
        { status: 400 }
      );
    }

    // Extract channel identifier
    const channelIdentifier = extractChannelId(url);

    if (!channelIdentifier) {
      return NextResponse.json(
        { error: 'Invalid channel URL' },
        { status: 400 }
      );
    }

    let channelId: string;

    if (channelIdentifier.type === 'id') {
      channelId = channelIdentifier.value;
    } else {
      channelId = await resolveChannelIdByHandle(channelIdentifier.value, fetchFromYouTube);
    }

    // Get channel info
    const data = await fetchFromYouTube('channels', {
      part: 'snippet,statistics',
      id: channelId,
    });

    if (!data.items || data.items.length === 0) {
      return NextResponse.json(
        { error: 'Channel not found' },
        { status: 404 }
      );
    }

    const channel = data.items[0];

    return NextResponse.json({
      id: channel.id,
      title: channel.snippet.title,
      thumbnailUrl: channel.snippet.thumbnails?.high?.url || channel.snippet.thumbnails?.default?.url,
      subscriberCount: parseInt(channel.statistics.subscriberCount || '0', 10),
      videoCount: parseInt(channel.statistics.videoCount || '0', 10),
      viewCount: parseInt(channel.statistics.viewCount || '0', 10),
    });
  } catch (error) {
    console.error('Channel API error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// Handle lookups may cost a search.list call: counted against the daily API allowance.
export const GET = withDailyLimit('api', handleGet);
export const POST = withDailyLimit('api', handlePost);

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { extractChannelId } from '@/lib/youtube';

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;
const YOUTUBE_API_BASE = 'https://www.googleapis.com/youtube/v3';

/**
 * Get Supabase admin client (lazy initialization)
 */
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

/**
 * Get channel ID from handle with caching
 * Uses Supabase cache to avoid expensive search.list API calls (100 units each)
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
      return cached.channel_id;
    }
  } catch {
    // Cache miss, continue to API call
  }

  // 2. Cache miss - call YouTube API (100 units)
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
  } catch {
    // Don't fail the request if caching fails
  }

  return channelId;
}

export async function GET(request: NextRequest) {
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
      channelId = await getChannelByHandle(channelIdentifier.value);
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

export async function POST(request: NextRequest) {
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
      channelId = await getChannelByHandle(channelIdentifier.value);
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

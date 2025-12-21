import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { TIER_CONFIG, type PremiumTier } from '@/lib/kofi';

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

export async function GET(request: NextRequest) {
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
    const hasAccess = TIER_CONFIG[tier].features.relatedChannels;

    if (!hasAccess) {
      return NextResponse.json(
        { error: 'Pro+ subscription required' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const channelId = searchParams.get('channelId');

    if (!channelId) {
      return NextResponse.json(
        { error: 'channelId is required' },
        { status: 400 }
      );
    }

    // Get the channel info first to extract keywords
    const channelData = await fetchFromYouTube('channels', {
      part: 'snippet,topicDetails,brandingSettings',
      id: channelId,
    });

    if (!channelData.items || channelData.items.length === 0) {
      return NextResponse.json(
        { error: 'Channel not found' },
        { status: 404 }
      );
    }

    const channel = channelData.items[0];
    const channelTitle = channel.snippet.title;
    const keywords = channel.brandingSettings?.channel?.keywords || '';
    const topics = channel.topicDetails?.topicCategories || [];

    // Extract search terms from channel
    const searchTerms = [
      channelTitle.split(/[\s-]+/)[0], // First word of channel name
      ...keywords.split(/\s+/).slice(0, 3), // First 3 keywords
      ...topics.slice(0, 2).map((t: string) => t.split('/').pop()), // Topic names
    ].filter(Boolean).join(' ');

    // Search for related channels
    const searchData = await fetchFromYouTube('search', {
      part: 'snippet',
      q: searchTerms,
      type: 'channel',
      maxResults: '10',
    });

    if (!searchData.items) {
      return NextResponse.json({ channels: [] });
    }

    // Filter out the original channel and get channel details
    const relatedChannelIds = searchData.items
      .filter((item: { snippet: { channelId: string } }) => item.snippet.channelId !== channelId)
      .map((item: { snippet: { channelId: string } }) => item.snippet.channelId)
      .slice(0, 8);

    if (relatedChannelIds.length === 0) {
      return NextResponse.json({ channels: [] });
    }

    // Get full channel details
    const channelsData = await fetchFromYouTube('channels', {
      part: 'snippet,statistics',
      id: relatedChannelIds.join(','),
    });

    const channels = channelsData.items?.map((ch: {
      id: string;
      snippet: {
        title: string;
        description: string;
        thumbnails: { high?: { url: string }; default?: { url: string } };
      };
      statistics: {
        subscriberCount?: string;
        videoCount?: string;
      };
    }) => ({
      id: ch.id,
      title: ch.snippet.title,
      description: ch.snippet.description?.slice(0, 150) + '...',
      thumbnailUrl: ch.snippet.thumbnails?.high?.url || ch.snippet.thumbnails?.default?.url,
      subscriberCount: parseInt(ch.statistics.subscriberCount || '0', 10),
      videoCount: parseInt(ch.statistics.videoCount || '0', 10),
    })) || [];

    return NextResponse.json({ channels });
  } catch (error) {
    console.error('Related channels API error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

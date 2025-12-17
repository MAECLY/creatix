import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { createClient as createServerClient } from '@/lib/supabase/server';
import { TIER_CONFIG, type PremiumTier } from '@/lib/kofi';

/**
 * Get Supabase admin client
 */
function getSupabaseAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export interface MonthlySnapshot {
  id: string;
  user_id: string;
  channel_id: string;
  channel_title: string;
  channel_thumbnail: string;
  month_key: string;
  video_count: number;
  total_views: number;
  avg_views: number;
  total_duration: number;
  avg_duration: number;
  shorts_count: number;
  long_form_count: number;
  total_likes: number;
  total_comments: number;
  engagement_rate: number;
  top_video_views: number;
  created_at: string;
  updated_at: string;
}

/**
 * GET /api/historical
 * Get monthly snapshots for a channel
 *
 * Query params:
 * - channelId: The YouTube channel ID (required)
 * - months: Number of months to retrieve (optional, defaults to tier limit)
 */
export async function GET(request: NextRequest) {
  try {
    // Check authentication
    const supabase = await createServerClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'unauthorized', message: 'Authentication required' },
        { status: 401 }
      );
    }

    // Get user's premium tier
    const supabaseAdmin = getSupabaseAdmin();
    let userTier: PremiumTier = 'free';

    const { data: userPremium, error: premiumError } = await supabaseAdmin
      .from('user_premium')
      .select('tier, is_premium, premium_until')
      .eq('user_id', user.id)
      .single();

    // PGRST116 = not found (no premium record), anything else is a real error
    if (premiumError && premiumError.code !== 'PGRST116') {
      console.error(`[Historical API GET] Premium lookup failed for user ${user.id}:`, premiumError);
      return NextResponse.json(
        { error: 'database_error', message: 'Unable to verify premium status' },
        { status: 500 }
      );
    }

    if (userPremium?.is_premium && userPremium?.premium_until) {
      const premiumUntil = new Date(userPremium.premium_until);
      if (premiumUntil > new Date()) {
        userTier = userPremium.tier as PremiumTier;
      }
    }

    // Check if user has historical comparison feature
    if (!TIER_CONFIG[userTier].features.historicalComparison) {
      return NextResponse.json(
        {
          error: 'feature_not_available',
          message: 'Historical comparison requires Pro or VIP tier',
          requiredTier: 'pro',
        },
        { status: 403 }
      );
    }

    // Get query params
    const { searchParams } = new URL(request.url);
    const channelId = searchParams.get('channelId');
    const requestedMonths = parseInt(searchParams.get('months') || '0', 10);

    if (!channelId) {
      return NextResponse.json(
        { error: 'missing_param', message: 'channelId is required' },
        { status: 400 }
      );
    }

    // Determine max months based on tier
    const maxMonths = TIER_CONFIG[userTier].features.historicalMonths;
    const monthsToFetch = requestedMonths > 0
      ? Math.min(requestedMonths, maxMonths)
      : maxMonths;

    // Fetch snapshots for the user and channel
    const { data: snapshots, error } = await supabaseAdmin
      .from('monthly_snapshots')
      .select('*')
      .eq('user_id', user.id)
      .eq('channel_id', channelId)
      .order('month_key', { ascending: false })
      .limit(monthsToFetch);

    if (error) {
      console.error('[Historical API] Error fetching snapshots:', error);
      return NextResponse.json(
        { error: 'database_error', message: 'Failed to fetch snapshots' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      channelId,
      tier: userTier,
      maxMonths,
      snapshots: snapshots || [],
    });
  } catch (error) {
    console.error('[Historical API] Unexpected error:', error);
    return NextResponse.json(
      { error: 'server_error', message: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/historical
 * Get list of channels that have snapshots for the current user
 */
export async function POST(_request: NextRequest) {
  try {
    // Check authentication
    const supabase = await createServerClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'unauthorized', message: 'Authentication required' },
        { status: 401 }
      );
    }

    // Get user's premium tier
    const supabaseAdmin = getSupabaseAdmin();
    let userTier: PremiumTier = 'free';

    const { data: userPremium, error: premiumError } = await supabaseAdmin
      .from('user_premium')
      .select('tier, is_premium, premium_until')
      .eq('user_id', user.id)
      .single();

    // PGRST116 = not found (no premium record), anything else is a real error
    if (premiumError && premiumError.code !== 'PGRST116') {
      console.error(`[Historical API POST] Premium lookup failed for user ${user.id}:`, premiumError);
      return NextResponse.json(
        { error: 'database_error', message: 'Unable to verify premium status' },
        { status: 500 }
      );
    }

    if (userPremium?.is_premium && userPremium?.premium_until) {
      const premiumUntil = new Date(userPremium.premium_until);
      if (premiumUntil > new Date()) {
        userTier = userPremium.tier as PremiumTier;
      }
    }

    // Check if user has historical comparison feature
    if (!TIER_CONFIG[userTier].features.historicalComparison) {
      return NextResponse.json(
        {
          error: 'feature_not_available',
          message: 'Historical comparison requires Pro or VIP tier',
          requiredTier: 'pro',
        },
        { status: 403 }
      );
    }

    // Get distinct channels with snapshots
    const { data: channels, error } = await supabaseAdmin
      .from('monthly_snapshots')
      .select('channel_id, channel_title, channel_thumbnail')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false });

    if (error) {
      console.error('[Historical API] Error fetching channels:', error);
      return NextResponse.json(
        { error: 'database_error', message: 'Failed to fetch channels' },
        { status: 500 }
      );
    }

    // Deduplicate channels (get unique channel_id with latest data)
    const uniqueChannels = channels?.reduce((acc, curr) => {
      if (!acc.find(c => c.channel_id === curr.channel_id)) {
        acc.push(curr);
      }
      return acc;
    }, [] as typeof channels) || [];

    return NextResponse.json({
      tier: userTier,
      channels: uniqueChannels,
    });
  } catch (error) {
    console.error('[Historical API] Unexpected error:', error);
    return NextResponse.json(
      { error: 'server_error', message: 'Internal server error' },
      { status: 500 }
    );
  }
}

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

/**
 * POST /api/historical/compare
 * Compare monthly snapshots between two channels for a specific month
 * VIP only feature
 *
 * Body:
 * - channelIds: [channelId1, channelId2] (required)
 * - monthKey: "YYYY-MM" format (required)
 */
export async function POST(request: NextRequest) {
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
      console.error(`[Historical Compare API POST] Premium lookup failed for user ${user.id}:`, premiumError);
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

    // Check if user has cross-channel historical comparison feature (VIP only)
    if (!TIER_CONFIG[userTier].features.historicalCrossChannel) {
      return NextResponse.json(
        {
          error: 'feature_not_available',
          message: 'Cross-channel historical comparison requires VIP tier',
          requiredTier: 'vip',
        },
        { status: 403 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { channelIds, monthKey } = body;

    // Validate inputs
    if (!channelIds || !Array.isArray(channelIds) || channelIds.length !== 2) {
      return NextResponse.json(
        { error: 'invalid_params', message: 'channelIds must be an array of exactly 2 channel IDs' },
        { status: 400 }
      );
    }

    if (!monthKey || !/^\d{4}-\d{2}$/.test(monthKey)) {
      return NextResponse.json(
        { error: 'invalid_params', message: 'monthKey must be in YYYY-MM format' },
        { status: 400 }
      );
    }

    // Fetch snapshots for both channels for the specified month
    const { data: snapshots, error } = await supabaseAdmin
      .from('monthly_snapshots')
      .select('*')
      .eq('user_id', user.id)
      .eq('month_key', monthKey)
      .in('channel_id', channelIds);

    if (error) {
      console.error('[Historical Compare API] Error fetching snapshots:', error);
      return NextResponse.json(
        { error: 'database_error', message: 'Failed to fetch snapshots' },
        { status: 500 }
      );
    }

    // Map snapshots by channel ID
    const snapshotsByChannel: Record<string, typeof snapshots[0] | null> = {
      [channelIds[0]]: snapshots?.find(s => s.channel_id === channelIds[0]) || null,
      [channelIds[1]]: snapshots?.find(s => s.channel_id === channelIds[1]) || null,
    };

    // Check if we have data for both channels
    const missingChannels = channelIds.filter(id => !snapshotsByChannel[id]);

    return NextResponse.json({
      monthKey,
      tier: userTier,
      comparison: snapshotsByChannel,
      missingChannels,
      hasCompleteData: missingChannels.length === 0,
    });
  } catch (error) {
    console.error('[Historical Compare API] Unexpected error:', error);
    return NextResponse.json(
      { error: 'server_error', message: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/historical/compare
 * Get common months available for comparison between two channels
 *
 * Query params:
 * - channelIds: comma-separated channel IDs (required)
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
      console.error(`[Historical Compare API GET] Premium lookup failed for user ${user.id}:`, premiumError);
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

    // Check if user has cross-channel historical comparison feature (VIP only)
    if (!TIER_CONFIG[userTier].features.historicalCrossChannel) {
      return NextResponse.json(
        {
          error: 'feature_not_available',
          message: 'Cross-channel historical comparison requires VIP tier',
          requiredTier: 'vip',
        },
        { status: 403 }
      );
    }

    // Get query params
    const { searchParams } = new URL(request.url);
    const channelIdsParam = searchParams.get('channelIds');

    if (!channelIdsParam) {
      return NextResponse.json(
        { error: 'missing_param', message: 'channelIds is required (comma-separated)' },
        { status: 400 }
      );
    }

    const channelIds = channelIdsParam.split(',').map(id => id.trim());

    if (channelIds.length !== 2) {
      return NextResponse.json(
        { error: 'invalid_params', message: 'Exactly 2 channel IDs are required' },
        { status: 400 }
      );
    }

    // Fetch all months for both channels
    const { data: snapshots, error } = await supabaseAdmin
      .from('monthly_snapshots')
      .select('channel_id, month_key')
      .eq('user_id', user.id)
      .in('channel_id', channelIds)
      .order('month_key', { ascending: false });

    if (error) {
      console.error('[Historical Compare API] Error fetching months:', error);
      return NextResponse.json(
        { error: 'database_error', message: 'Failed to fetch available months' },
        { status: 500 }
      );
    }

    // Group months by channel
    const monthsByChannel: Record<string, Set<string>> = {
      [channelIds[0]]: new Set(),
      [channelIds[1]]: new Set(),
    };

    snapshots?.forEach(s => {
      if (monthsByChannel[s.channel_id]) {
        monthsByChannel[s.channel_id].add(s.month_key);
      }
    });

    // Find common months (intersection)
    const channel1Months = monthsByChannel[channelIds[0]];
    const channel2Months = monthsByChannel[channelIds[1]];
    const commonMonths = Array.from(channel1Months).filter(m => channel2Months.has(m)).sort().reverse();

    return NextResponse.json({
      channelIds,
      tier: userTier,
      commonMonths,
      monthsByChannel: {
        [channelIds[0]]: Array.from(channel1Months).sort().reverse(),
        [channelIds[1]]: Array.from(channel2Months).sort().reverse(),
      },
    });
  } catch (error) {
    console.error('[Historical Compare API] Unexpected error:', error);
    return NextResponse.json(
      { error: 'server_error', message: 'Internal server error' },
      { status: 500 }
    );
  }
}

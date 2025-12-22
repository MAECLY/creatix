import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import {
  parseKofiWebhookData,
  isValidKofiToken,
  getTierFromAmount,
  getTierFromShopItems,
  getDurationFromAmount,
  SUBSCRIPTION_DURATION_DAYS,
  TIER_CONFIG,
  type KofiWebhookPayload,
  type KofiShopItem,
} from '@/lib/kofi';

// Create Supabase admin client for webhook operations
// Uses service role key to bypass RLS
function getSupabaseAdmin() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('Missing Supabase configuration');
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

// Find user by email (primary or verified secondary)
async function findUserByEmail(email: string): Promise<string | null> {
  const supabase = getSupabaseAdmin();
  const normalizedEmail = email.toLowerCase().trim();

  // 1. First, try to find by primary email through admin API
  const { data: users } = await supabase.auth.admin.listUsers();
  const user = users?.users?.find(
    (u) => u.email?.toLowerCase() === normalizedEmail
  );
  if (user) {
    return user.id;
  }

  // 2. If not found, check for verified secondary email in profiles
  const { data: profile } = await supabase
    .from('profiles')
    .select('id')
    .eq('secondary_email', normalizedEmail)
    .eq('secondary_email_verified', true)
    .single();

  if (profile) {
    console.log('Found user via secondary email:', normalizedEmail);
    return profile.id;
  }

  return null;
}

// Save donation to database
async function saveDonation(
  payload: KofiWebhookPayload,
  userId: string | null
) {
  const supabase = getSupabaseAdmin();

  const { error } = await supabase.from('donations').insert({
    kofi_transaction_id: payload.kofi_transaction_id,
    message_id: payload.message_id,
    email: payload.email,
    from_name: payload.from_name,
    amount: parseFloat(payload.amount),
    currency: payload.currency,
    message: payload.message,
    type: payload.type,
    is_subscription_payment: payload.is_subscription_payment,
    is_first_subscription_payment: payload.is_first_subscription_payment,
    tier_name: payload.tier_name,
    is_public: payload.is_public,
    user_id: userId,
  });

  if (error) {
    // If it's a duplicate, that's okay (idempotency)
    if (error.code === '23505') {
      console.log('Donation already processed:', payload.message_id);
      return { duplicate: true };
    }
    throw error;
  }

  return { duplicate: false };
}

// Update user premium status
async function updateUserPremium(
  userId: string,
  amount: number,
  isSubscription: boolean,
  isFirstSubscription: boolean,
  shopItems: KofiShopItem[] | null = null
) {
  const supabase = getSupabaseAdmin();

  // First try to get tier from shop product codes, fallback to amount
  const shopResult = getTierFromShopItems(shopItems);
  const tier = shopResult.tier || getTierFromAmount(amount);

  // Calculate duration
  let durationDays: number;
  if (isSubscription) {
    durationDays = SUBSCRIPTION_DURATION_DAYS;
  } else if (shopResult.tier && shopResult.totalQuantity > 0) {
    // For shop orders: multiply base duration by quantity purchased
    const baseDuration = TIER_CONFIG[shopResult.tier].durationDays;
    durationDays = baseDuration * shopResult.totalQuantity;
  } else {
    // Fallback to amount-based duration
    durationDays = getDurationFromAmount(amount);
  }

  const now = new Date();

  // Check if user already has premium record
  const { data: existing } = await supabase
    .from('user_premium')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (!existing) {
    // Create new premium record
    const premiumUntil = new Date();
    premiumUntil.setDate(premiumUntil.getDate() + durationDays);

    await supabase.from('user_premium').insert({
      user_id: userId,
      is_premium: true,
      premium_until: premiumUntil.toISOString(),
      total_donated: amount,
      donation_count: 1,
      tier,
      // Subscription fields
      has_active_subscription: isSubscription,
      subscription_tier: isSubscription ? tier : null,
      subscription_started_at: isFirstSubscription ? now.toISOString() : null,
      last_subscription_payment: isSubscription ? now.toISOString() : null,
    });
  } else {
    // Update existing record - extend premium
    const currentPremiumUntil = existing.premium_until
      ? new Date(existing.premium_until)
      : new Date();
    const baseDate =
      currentPremiumUntil > new Date() ? currentPremiumUntil : new Date();
    baseDate.setDate(baseDate.getDate() + durationDays);

    // Determine best tier (keep highest)
    const tierRank = { free: 0, supporter: 1, pro: 2, vip: 3 };
    const currentTierRank = tierRank[existing.tier as keyof typeof tierRank] || 0;
    const newTierRank = tierRank[tier] || 0;
    const bestTier = newTierRank >= currentTierRank ? tier : existing.tier;

    // Build update object
    const updateData: Record<string, unknown> = {
      is_premium: true,
      premium_until: baseDate.toISOString(),
      total_donated: (existing.total_donated || 0) + amount,
      donation_count: (existing.donation_count || 0) + 1,
      tier: bestTier,
      updated_at: now.toISOString(),
    };

    // Handle subscription updates
    if (isSubscription) {
      updateData.has_active_subscription = true;
      updateData.subscription_tier = tier;
      updateData.last_subscription_payment = now.toISOString();

      if (isFirstSubscription) {
        updateData.subscription_started_at = now.toISOString();
      }
    }

    await supabase
      .from('user_premium')
      .update(updateData)
      .eq('user_id', userId);
  }
}

export async function POST(request: NextRequest) {
  try {
    // Ko-fi sends data as application/x-www-form-urlencoded
    const contentType = request.headers.get('content-type') || '';

    if (!contentType.includes('application/x-www-form-urlencoded')) {
      console.error('Invalid content type:', contentType);
      return NextResponse.json(
        { error: 'Invalid content type' },
        { status: 400 }
      );
    }

    // Parse form data
    const formData = await request.formData();
    const payload = parseKofiWebhookData(formData);

    if (!payload) {
      console.error('Failed to parse Ko-fi webhook data');
      return NextResponse.json(
        { error: 'Invalid payload' },
        { status: 400 }
      );
    }

    // Verify token
    if (!isValidKofiToken(payload.verification_token)) {
      console.error('Invalid Ko-fi verification token');
      return NextResponse.json(
        { error: 'Invalid verification token' },
        { status: 401 }
      );
    }

    // Try to find user by email
    const userId = await findUserByEmail(payload.email);

    // Log webhook processing (without PII for GDPR compliance)
    console.log('Processing Ko-fi webhook:', {
      type: payload.type,
      amount: payload.amount,
      currency: payload.currency,
      message_id: payload.message_id,
      user_linked: !!userId,
      shop_items_count: payload.shop_items?.length || 0,
      product_codes: payload.shop_items?.map(i => i.direct_link_code) || [],
    });

    // Save donation
    const { duplicate } = await saveDonation(payload, userId);

    // If not a duplicate and we have a user, update their premium status
    // Note: The database trigger will also handle this, but we do it here
    // as a backup and for immediate response
    if (!duplicate && userId) {
      await updateUserPremium(
        userId,
        parseFloat(payload.amount),
        payload.is_subscription_payment,
        payload.is_first_subscription_payment,
        payload.shop_items
      );
      const shopResult = getTierFromShopItems(payload.shop_items);
      console.log('Updated premium status for user:', userId, {
        isSubscription: payload.is_subscription_payment,
        isFirstSubscription: payload.is_first_subscription_payment,
        shopItemsCount: payload.shop_items?.length || 0,
        detectedTier: shopResult.tier,
        productQuantity: shopResult.totalQuantity,
      });
    }

    // Return success (Ko-fi expects 200)
    return NextResponse.json({
      success: true,
      message: duplicate ? 'Already processed' : 'Donation recorded',
      user_linked: !!userId,
    });
  } catch (error) {
    console.error('Ko-fi webhook error:', error);

    // Still return 200 to prevent Ko-fi from retrying
    // Log the error for debugging
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

// Health check endpoint
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    endpoint: 'Ko-fi Webhook',
    timestamp: new Date().toISOString(),
  });
}

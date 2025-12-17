import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { createClient as createBrowserClient } from '@/lib/supabase/server';
import { sendVerificationCode, generateVerificationCode } from '@/lib/email';

// Supabase admin client for bypassing RLS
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

// Rate limit: 1 code per email every 2 minutes
const RATE_LIMIT_MINUTES = 2;
// Code expiration: 10 minutes
const CODE_EXPIRATION_MINUTES = 10;
// Max verification attempts
const MAX_ATTEMPTS = 3;

/**
 * POST - Send verification code to secondary email
 */
export async function POST(request: NextRequest) {
  try {
    // Get authenticated user
    const supabase = await createBrowserClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { email, locale = 'es' } = body;

    if (!email || typeof email !== 'string') {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedEmail)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      );
    }

    // Check if email is same as primary
    if (user.email?.toLowerCase() === normalizedEmail) {
      return NextResponse.json(
        { error: 'Cannot use primary email as secondary' },
        { status: 400 }
      );
    }

    const adminClient = getSupabaseAdmin();

    // Check if email is already used by another user (primary)
    const { data: users } = await adminClient.auth.admin.listUsers();
    const existingUser = users?.users?.find(
      (u) => u.email?.toLowerCase() === normalizedEmail && u.id !== user.id
    );
    if (existingUser) {
      return NextResponse.json(
        { error: 'email_already_used' },
        { status: 400 }
      );
    }

    // Check if email is already used as secondary by another user
    const { data: existingProfile } = await adminClient
      .from('profiles')
      .select('id')
      .eq('secondary_email', normalizedEmail)
      .neq('id', user.id)
      .single();

    if (existingProfile) {
      return NextResponse.json(
        { error: 'email_already_used' },
        { status: 400 }
      );
    }

    // Check rate limit - recent code sent to this email
    const rateLimitTime = new Date();
    rateLimitTime.setMinutes(rateLimitTime.getMinutes() - RATE_LIMIT_MINUTES);

    const { data: recentCode } = await adminClient
      .from('email_verification_codes')
      .select('id')
      .eq('user_id', user.id)
      .eq('email', normalizedEmail)
      .gt('created_at', rateLimitTime.toISOString())
      .single();

    if (recentCode) {
      return NextResponse.json(
        { error: 'rate_limit', waitMinutes: RATE_LIMIT_MINUTES },
        { status: 429 }
      );
    }

    // Delete any existing codes for this user/email combination
    await adminClient
      .from('email_verification_codes')
      .delete()
      .eq('user_id', user.id)
      .eq('email', normalizedEmail);

    // Generate new code
    const code = generateVerificationCode();
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + CODE_EXPIRATION_MINUTES);

    // Save code to database
    const { error: insertError } = await adminClient
      .from('email_verification_codes')
      .insert({
        user_id: user.id,
        email: normalizedEmail,
        code,
        expires_at: expiresAt.toISOString(),
        attempts: 0,
      });

    if (insertError) {
      console.error('Failed to save verification code:', insertError);
      return NextResponse.json(
        { error: 'Failed to generate code' },
        { status: 500 }
      );
    }

    // Update secondary_email in profiles (unverified)
    await adminClient
      .from('profiles')
      .update({
        secondary_email: normalizedEmail,
        secondary_email_verified: false,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id);

    // Send email with code
    const emailResult = await sendVerificationCode(normalizedEmail, code, locale);

    if (!emailResult.success) {
      console.error('Failed to send verification email:', emailResult.error);
      return NextResponse.json(
        { error: 'Failed to send email' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Verification code sent',
      expiresIn: CODE_EXPIRATION_MINUTES,
    });
  } catch (error) {
    console.error('Send verification code error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * PUT - Verify the code and mark email as verified
 */
export async function PUT(request: NextRequest) {
  try {
    // Get authenticated user
    const supabase = await createBrowserClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { email, code } = body;

    if (!email || !code) {
      return NextResponse.json(
        { error: 'Email and code are required' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();
    const normalizedCode = code.trim();

    const adminClient = getSupabaseAdmin();

    // Find valid verification code
    const { data: verificationData, error: findError } = await adminClient
      .from('email_verification_codes')
      .select('*')
      .eq('user_id', user.id)
      .eq('email', normalizedEmail)
      .gt('expires_at', new Date().toISOString())
      .single();

    if (findError || !verificationData) {
      return NextResponse.json(
        { error: 'invalid_or_expired_code' },
        { status: 400 }
      );
    }

    // Check max attempts
    if (verificationData.attempts >= MAX_ATTEMPTS) {
      // Delete the code
      await adminClient
        .from('email_verification_codes')
        .delete()
        .eq('id', verificationData.id);

      return NextResponse.json(
        { error: 'max_attempts_exceeded' },
        { status: 400 }
      );
    }

    // Verify code
    if (verificationData.code !== normalizedCode) {
      // Increment attempts
      await adminClient
        .from('email_verification_codes')
        .update({ attempts: verificationData.attempts + 1 })
        .eq('id', verificationData.id);

      return NextResponse.json(
        { error: 'invalid_code', attemptsRemaining: MAX_ATTEMPTS - verificationData.attempts - 1 },
        { status: 400 }
      );
    }

    // Code is valid - update profile
    const { error: updateError } = await adminClient
      .from('profiles')
      .update({
        secondary_email: normalizedEmail,
        secondary_email_verified: true,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id);

    if (updateError) {
      console.error('Failed to update profile:', updateError);
      return NextResponse.json(
        { error: 'Failed to verify email' },
        { status: 500 }
      );
    }

    // Delete the used verification code
    await adminClient
      .from('email_verification_codes')
      .delete()
      .eq('id', verificationData.id);

    // Check if there are pending donations with this email to link
    await linkPendingDonations(adminClient, user.id, normalizedEmail);

    return NextResponse.json({
      success: true,
      verified: true,
      message: 'Email verified successfully',
    });
  } catch (error) {
    console.error('Verify code error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * DELETE - Remove secondary email
 */
export async function DELETE(_request: NextRequest) {
  try {
    // Get authenticated user
    const supabase = await createBrowserClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const adminClient = getSupabaseAdmin();

    // Remove secondary email from profile
    const { error: updateError } = await adminClient
      .from('profiles')
      .update({
        secondary_email: null,
        secondary_email_verified: false,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id);

    if (updateError) {
      console.error('Failed to remove secondary email:', updateError);
      return NextResponse.json(
        { error: 'Failed to remove email' },
        { status: 500 }
      );
    }

    // Delete any pending verification codes
    await adminClient
      .from('email_verification_codes')
      .delete()
      .eq('user_id', user.id);

    return NextResponse.json({
      success: true,
      message: 'Secondary email removed',
    });
  } catch (error) {
    console.error('Remove secondary email error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * Link any pending donations with the newly verified email
 */
async function linkPendingDonations(
  adminClient: ReturnType<typeof getSupabaseAdmin>,
  userId: string,
  email: string
) {
  try {
    // Find donations with this email that aren't linked to any user
    const { data: pendingDonations } = await adminClient
      .from('donations')
      .select('id, amount')
      .eq('email', email)
      .is('user_id', null);

    if (!pendingDonations || pendingDonations.length === 0) {
      return;
    }

    // Link donations to user
    await adminClient
      .from('donations')
      .update({ user_id: userId })
      .eq('email', email)
      .is('user_id', null);

    // Calculate total amount to update premium
    const totalAmount = pendingDonations.reduce(
      (sum, d) => sum + (d.amount || 0),
      0
    );

    if (totalAmount > 0) {
      // Import functions from kofi lib
      const { getTierFromAmount, getDurationFromAmount } = await import('@/lib/kofi');

      const tier = getTierFromAmount(totalAmount);
      const durationDays = getDurationFromAmount(totalAmount);

      // Update user premium status
      const { data: existing } = await adminClient
        .from('user_premium')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (!existing) {
        const premiumUntil = new Date();
        premiumUntil.setDate(premiumUntil.getDate() + durationDays);

        await adminClient.from('user_premium').insert({
          user_id: userId,
          is_premium: true,
          premium_until: premiumUntil.toISOString(),
          total_donated: totalAmount,
          donation_count: pendingDonations.length,
          tier,
        });
      } else {
        const currentPremiumUntil = existing.premium_until
          ? new Date(existing.premium_until)
          : new Date();
        const baseDate =
          currentPremiumUntil > new Date() ? currentPremiumUntil : new Date();
        baseDate.setDate(baseDate.getDate() + durationDays);

        const tierRank = { free: 0, supporter: 1, pro: 2, vip: 3 };
        const currentTierRank = tierRank[existing.tier as keyof typeof tierRank] || 0;
        const newTierRank = tierRank[tier] || 0;
        const bestTier = newTierRank >= currentTierRank ? tier : existing.tier;

        await adminClient
          .from('user_premium')
          .update({
            is_premium: true,
            premium_until: baseDate.toISOString(),
            total_donated: (existing.total_donated || 0) + totalAmount,
            donation_count: (existing.donation_count || 0) + pendingDonations.length,
            tier: bestTier,
            updated_at: new Date().toISOString(),
          })
          .eq('user_id', userId);
      }

      console.log(`Linked ${pendingDonations.length} pending donations ($${totalAmount}) to user ${userId}`);
    }
  } catch (error) {
    console.error('Failed to link pending donations:', error);
    // Don't throw - this is a best-effort operation
  }
}

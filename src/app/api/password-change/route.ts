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

// Rate limit: 1 code per user every 2 minutes
const RATE_LIMIT_MINUTES = 2;
// Code expiration: 10 minutes
const CODE_EXPIRATION_MINUTES = 10;
// Max verification attempts
const MAX_ATTEMPTS = 3;

/**
 * POST - Send verification code for password change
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

    if (!user.email) {
      return NextResponse.json(
        { error: 'User has no email' },
        { status: 400 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { locale = 'es' } = body;

    const adminClient = getSupabaseAdmin();

    // Check rate limit - recent code sent to this user for password change
    const rateLimitTime = new Date();
    rateLimitTime.setMinutes(rateLimitTime.getMinutes() - RATE_LIMIT_MINUTES);

    const { data: recentCode } = await adminClient
      .from('email_verification_codes')
      .select('id')
      .eq('user_id', user.id)
      .eq('email', user.email.toLowerCase())
      .gt('created_at', rateLimitTime.toISOString())
      .single();

    if (recentCode) {
      return NextResponse.json(
        { error: 'rate_limit', waitMinutes: RATE_LIMIT_MINUTES },
        { status: 429 }
      );
    }

    // Delete any existing codes for this user (password change)
    await adminClient
      .from('email_verification_codes')
      .delete()
      .eq('user_id', user.id)
      .eq('email', user.email.toLowerCase());

    // Generate new code
    const code = generateVerificationCode();
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + CODE_EXPIRATION_MINUTES);

    // Save code to database
    const { error: insertError } = await adminClient
      .from('email_verification_codes')
      .insert({
        user_id: user.id,
        email: user.email.toLowerCase(),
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

    // Send email with code
    const emailResult = await sendVerificationCode(user.email, code, locale);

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
    console.error('Send password change verification code error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * PUT - Verify code and change password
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

    if (!user.email) {
      return NextResponse.json(
        { error: 'User has no email' },
        { status: 400 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { code, newPassword } = body;

    if (!code || !newPassword) {
      return NextResponse.json(
        { error: 'Code and new password are required' },
        { status: 400 }
      );
    }

    // Validate password strength (minimum 8 chars)
    if (newPassword.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters' },
        { status: 400 }
      );
    }

    const normalizedCode = code.trim();
    const adminClient = getSupabaseAdmin();

    // Find valid verification code
    const { data: verificationData, error: findError } = await adminClient
      .from('email_verification_codes')
      .select('*')
      .eq('user_id', user.id)
      .eq('email', user.email.toLowerCase())
      .gt('expires_at', new Date().toISOString())
      .single();

    if (findError || !verificationData) {
      return NextResponse.json(
        { error: 'code_expired' },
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

    // Code is valid - update password using admin client
    const { error: updateError } = await adminClient.auth.admin.updateUserById(
      user.id,
      { password: newPassword }
    );

    if (updateError) {
      console.error('Failed to update password:', updateError);
      return NextResponse.json(
        { error: 'Failed to update password' },
        { status: 500 }
      );
    }

    // Delete the used verification code
    await adminClient
      .from('email_verification_codes')
      .delete()
      .eq('id', verificationData.id);

    return NextResponse.json({
      success: true,
      message: 'Password updated successfully',
    });
  } catch (error) {
    console.error('Verify and change password error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

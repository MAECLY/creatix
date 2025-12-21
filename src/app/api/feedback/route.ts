import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { createClient as createBrowserClient } from '@/lib/supabase/server';
import { sendFeedbackNotification } from '@/lib/email';

// Valid feature categories
const VALID_CATEGORIES = [
  'channel_analytics',
  'video_analysis',
  'thumbnail_tools',
  'title_tags_tools',
  'revenue_monetization',
  'competitor_analysis',
  'other',
] as const;

type FeatureCategory = (typeof VALID_CATEGORIES)[number];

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

// Validation constants
const MIN_FEATURES_LENGTH = 20;
const MIN_GOALS_LENGTH = 20;
const MAX_FEATURES_LENGTH = 2000;
const MAX_GOALS_LENGTH = 1000;
const MAX_CONTEXT_LENGTH = 1000;

/**
 * POST - Submit user feedback
 */
export async function POST(request: NextRequest) {
  try {
    // Get authenticated user (required)
    const supabase = await createBrowserClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    }

    // Parse request body
    const body = await request.json();
    const {
      feature_category,
      desired_features,
      channel_goals,
      channel_url,
      additional_context,
      source = 'modal',
      locale = 'es',
    } = body;

    // Validate feature_category
    if (
      !feature_category ||
      !VALID_CATEGORIES.includes(feature_category as FeatureCategory)
    ) {
      return NextResponse.json(
        { error: 'invalid_category' },
        { status: 400 }
      );
    }

    // Validate desired_features
    if (!desired_features || typeof desired_features !== 'string') {
      return NextResponse.json(
        { error: 'features_required' },
        { status: 400 }
      );
    }

    const trimmedFeatures = desired_features.trim();
    if (trimmedFeatures.length < MIN_FEATURES_LENGTH) {
      return NextResponse.json(
        { error: 'features_too_short', minLength: MIN_FEATURES_LENGTH },
        { status: 400 }
      );
    }
    if (trimmedFeatures.length > MAX_FEATURES_LENGTH) {
      return NextResponse.json(
        { error: 'features_too_long', maxLength: MAX_FEATURES_LENGTH },
        { status: 400 }
      );
    }

    // Validate channel_goals
    if (!channel_goals || typeof channel_goals !== 'string') {
      return NextResponse.json(
        { error: 'goals_required' },
        { status: 400 }
      );
    }

    const trimmedGoals = channel_goals.trim();
    if (trimmedGoals.length < MIN_GOALS_LENGTH) {
      return NextResponse.json(
        { error: 'goals_too_short', minLength: MIN_GOALS_LENGTH },
        { status: 400 }
      );
    }
    if (trimmedGoals.length > MAX_GOALS_LENGTH) {
      return NextResponse.json(
        { error: 'goals_too_long', maxLength: MAX_GOALS_LENGTH },
        { status: 400 }
      );
    }

    // Validate optional fields
    const trimmedChannelUrl = channel_url?.trim() || null;
    const trimmedContext = additional_context?.trim() || null;

    if (trimmedContext && trimmedContext.length > MAX_CONTEXT_LENGTH) {
      return NextResponse.json(
        { error: 'context_too_long', maxLength: MAX_CONTEXT_LENGTH },
        { status: 400 }
      );
    }

    // Validate channel_url format if provided
    if (trimmedChannelUrl) {
      try {
        const url = new URL(trimmedChannelUrl);
        if (
          !url.hostname.includes('youtube.com') &&
          !url.hostname.includes('youtu.be')
        ) {
          return NextResponse.json(
            { error: 'invalid_channel_url' },
            { status: 400 }
          );
        }
      } catch {
        return NextResponse.json(
          { error: 'invalid_channel_url' },
          { status: 400 }
        );
      }
    }

    const adminClient = getSupabaseAdmin();

    // Check rate limit using database function
    const { data: rateLimitResult, error: rateLimitError } = await adminClient.rpc(
      'check_feedback_rate_limit',
      { p_user_id: user.id }
    );

    if (rateLimitError) {
      console.error('Rate limit check error:', rateLimitError);
      return NextResponse.json(
        { error: 'rate_limit_error' },
        { status: 500 }
      );
    }

    if (!rateLimitResult?.allowed) {
      const reason = rateLimitResult?.reason;
      if (reason === 'hourly_limit') {
        return NextResponse.json(
          {
            error: 'rate_limit_hourly',
            retryAfterMinutes: Math.ceil(rateLimitResult.retry_after_minutes || 60),
          },
          { status: 429 }
        );
      }
      if (reason === 'daily_limit') {
        return NextResponse.json(
          {
            error: 'rate_limit_daily',
            retryAfterHours: Math.ceil(rateLimitResult.retry_after_hours || 24),
          },
          { status: 429 }
        );
      }
      return NextResponse.json({ error: 'rate_limit' }, { status: 429 });
    }

    // Insert feedback
    const { error: insertError } = await adminClient.from('user_feedback').insert({
      user_id: user.id,
      email: user.email || '',
      feature_category,
      desired_features: trimmedFeatures,
      channel_goals: trimmedGoals,
      channel_url: trimmedChannelUrl,
      additional_context: trimmedContext,
      source,
      locale,
    });

    if (insertError) {
      console.error('Failed to insert feedback:', insertError);
      return NextResponse.json(
        { error: 'insert_failed' },
        { status: 500 }
      );
    }

    // Send admin notification email (non-blocking)
    sendFeedbackNotification({
      category: feature_category,
      features: trimmedFeatures,
      goals: trimmedGoals,
      email: user.email || 'Unknown',
      channelUrl: trimmedChannelUrl || undefined,
      locale,
    }).catch((err) => {
      console.error('Failed to send feedback notification:', err);
    });

    return NextResponse.json({
      success: true,
      message: 'Feedback submitted successfully',
      remainingToday: rateLimitResult?.remaining_today ?? 0,
    });
  } catch (error) {
    console.error('Feedback submission error:', error);
    return NextResponse.json(
      { error: 'internal_error' },
      { status: 500 }
    );
  }
}

/**
 * GET - Get user's own feedback history
 */
export async function GET() {
  try {
    const supabase = await createBrowserClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    }

    const { data: feedback, error: fetchError } = await supabase
      .from('user_feedback')
      .select('id, feature_category, desired_features, channel_goals, status, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10);

    if (fetchError) {
      console.error('Failed to fetch feedback:', fetchError);
      return NextResponse.json(
        { error: 'fetch_failed' },
        { status: 500 }
      );
    }

    return NextResponse.json({ feedback });
  } catch (error) {
    console.error('Feedback fetch error:', error);
    return NextResponse.json(
      { error: 'internal_error' },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { sendFeedbackNotification } from '@/lib/email';
import { getCurrentUser } from '@/server/auth/session';
import { feedback } from '@/server/data';
import { getClientIp } from '@/server/request';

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

// Validation constants
const MIN_FEATURES_LENGTH = 20;
const MIN_GOALS_LENGTH = 20;
const MAX_FEATURES_LENGTH = 2000;
const MAX_GOALS_LENGTH = 1000;
const MAX_CONTEXT_LENGTH = 1000;

/**
 * POST - Submit user feedback. Open to anonymous visitors; rate limited per
 * uid when signed in, otherwise per client IP.
 */
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    const subject = user ? `uid:${user.uid}` : `ip:${getClientIp(request.headers) ?? 'unknown'}`;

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

    const rateLimit = await feedback.checkRateLimit(subject);
    if (!rateLimit.allowed) {
      if (rateLimit.reason === 'hourly_limit') {
        return NextResponse.json(
          { error: 'rate_limit_hourly', retryAfterMinutes: rateLimit.retryAfterMinutes },
          { status: 429 }
        );
      }
      return NextResponse.json(
        { error: 'rate_limit_daily', retryAfterHours: rateLimit.retryAfterHours },
        { status: 429 }
      );
    }

    await feedback.create({
      subject,
      uid: user?.uid ?? null,
      email: user?.email ?? null,
      featureCategory: feature_category,
      desiredFeatures: trimmedFeatures,
      channelGoals: trimmedGoals,
      channelUrl: trimmedChannelUrl,
      additionalContext: trimmedContext,
      source: typeof source === 'string' ? source.slice(0, 32) : 'modal',
      locale: locale === 'en' ? 'en' : 'es',
    });

    // Send admin notification email (non-blocking)
    sendFeedbackNotification({
      category: feature_category,
      features: trimmedFeatures,
      goals: trimmedGoals,
      email: user?.email || 'Anonymous',
      channelUrl: trimmedChannelUrl || undefined,
      locale,
    }).catch((err) => {
      console.error('Failed to send feedback notification:', err);
    });

    return NextResponse.json({
      success: true,
      message: 'Feedback submitted successfully',
      remainingToday: Math.max(0, rateLimit.remainingToday - 1),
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
 * GET - The signed-in user's own feedback history.
 */
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    }

    const records = await feedback.listByUser(user.uid, 10);
    return NextResponse.json({
      feedback: records.map((r) => ({
        id: r.id,
        feature_category: r.featureCategory,
        desired_features: r.desiredFeatures,
        channel_goals: r.channelGoals,
        status: r.status,
        created_at: r.createdAt,
      })),
    });
  } catch (error) {
    console.error('Feedback fetch error:', error);
    return NextResponse.json({ error: 'internal_error' }, { status: 500 });
  }
}

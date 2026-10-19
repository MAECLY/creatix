import { after, NextRequest, NextResponse } from 'next/server';
import { isSafeYouTubeLink } from '@/lib/validation';
import { FEEDBACK_DAILY_LIMIT, FEEDBACK_HOURLY_LIMIT } from '@/config/limits';
import { sendFeedbackNotification } from '@/lib/email';
import { checkCsrf } from '@/server/auth/csrf';
import { getCurrentUser } from '@/server/auth/session';
import { feedback, usage, type UsageSubject } from '@/server/data';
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
const MAX_CHANNEL_URL_LENGTH = 300;

/** Minutes until the next UTC hour and hours until the next UTC day (at least 1). */
function retryAfter(now: Date) {
  const minutes = 60 - now.getUTCMinutes();
  const hours = 24 - now.getUTCHours();
  return { minutes: Math.max(1, minutes), hours: Math.max(1, hours) };
}

/**
 * Counts one submission in the `feedback` (daily) and `feedbackHour` buckets.
 * The subject is the uid when signed in, otherwise the client IP (hashed by
 * the usage store); without either, one shared bucket.
 */
async function takeFeedbackSlot(subject: UsageSubject): Promise<NextResponse | null> {
  const daily = await usage.checkAndIncrement(subject, FEEDBACK_DAILY_LIMIT, 'feedback');
  if (!daily.allowed) {
    return NextResponse.json({ error: 'rate_limit_daily', retryAfterHours: retryAfter(new Date()).hours }, { status: 429 });
  }
  const hourly = await usage.checkAndIncrement(subject, FEEDBACK_HOURLY_LIMIT, 'feedbackHour');
  if (!hourly.allowed) {
    await usage.release(subject, 'feedback');
    return NextResponse.json(
      { error: 'rate_limit_hourly', retryAfterMinutes: retryAfter(new Date()).minutes },
      { status: 429 },
    );
  }
  return null;
}

/**
 * POST - Submit user feedback. Open to anonymous visitors; CSRF guarded and
 * rate limited per uid when signed in, otherwise per client IP.
 */
export async function POST(request: NextRequest) {
  const csrfError = checkCsrf(request);
  if (csrfError) return csrfError;

  try {
    const user = await getCurrentUser(request);
    const ip = getClientIp(request.headers);
    const subject: UsageSubject = user
      ? { kind: 'uid', id: user.uid }
      : ip
        ? { kind: 'ip', id: ip }
        : { kind: 'global', id: 'feedback-unknown-ip' };

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
    }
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

    // Optional fields: strings or absent; any other type is a bad body.
    if (
      (channel_url != null && typeof channel_url !== 'string') ||
      (additional_context != null && typeof additional_context !== 'string')
    ) {
      return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
    }
    const trimmedChannelUrl = (typeof channel_url === 'string' && channel_url.trim()) || null;
    const trimmedContext = (typeof additional_context === 'string' && additional_context.trim()) || null;

    if (trimmedContext && trimmedContext.length > MAX_CONTEXT_LENGTH) {
      return NextResponse.json(
        { error: 'context_too_long', maxLength: MAX_CONTEXT_LENGTH },
        { status: 400 }
      );
    }

    // Validate channel_url format if provided
    if (trimmedChannelUrl && (trimmedChannelUrl.length > MAX_CHANNEL_URL_LENGTH || !isSafeYouTubeLink(trimmedChannelUrl))) {
      return NextResponse.json(
        { error: 'invalid_channel_url' },
        { status: 400 }
      );
    }

    const limited = await takeFeedbackSlot(subject);
    if (limited) return limited;

    try {
      await feedback.create({
        category: feature_category,
        message: trimmedFeatures,
        goals: trimmedGoals,
        channelUrl: trimmedChannelUrl,
        context: trimmedContext,
        uid: user?.uid ?? null,
        email: user?.email ?? null,
        locale: locale === 'en' ? 'en' : 'es',
        source: typeof source === 'string' ? source.slice(0, 32) : 'modal',
      });
    } catch (error) {
      await Promise.all([usage.release(subject, 'feedback'), usage.release(subject, 'feedbackHour')]);
      throw error;
    }

    // Admin notification after the response (low-value email: own daily sub-cap).
    after(() =>
      sendFeedbackNotification({
        category: feature_category,
        features: trimmedFeatures,
        goals: trimmedGoals,
        email: user?.email || 'Anonymous',
        channelUrl: trimmedChannelUrl || undefined,
        locale,
      }).catch((err) => {
        console.error('Failed to send feedback notification:', err);
      }),
    );

    return NextResponse.json({ success: true, message: 'Feedback submitted successfully' });
  } catch (error) {
    console.error('Feedback submission error:', error);
    return NextResponse.json(
      { error: 'internal_error' },
      { status: 500 }
    );
  }
}

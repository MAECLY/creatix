-- Migration: User Feedback System for Feature Requests
-- Stores user feedback about desired analysis features to guide product development

-- ==========================================
-- 1. USER_FEEDBACK TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS public.user_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- User identification (required - only authenticated users)
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,

  -- Feedback content
  feature_category TEXT NOT NULL, -- Category of feature requested
  desired_features TEXT NOT NULL, -- What features they want (min 20 chars)
  channel_goals TEXT NOT NULL, -- What they're trying to achieve (min 20 chars)
  channel_url TEXT, -- Optional: their channel for context
  additional_context TEXT, -- Any other information

  -- Metadata
  source TEXT DEFAULT 'modal', -- 'modal', 'page', 'profile'
  locale TEXT DEFAULT 'es',

  -- Status tracking for admin
  status TEXT DEFAULT 'new', -- 'new', 'reviewed', 'planned', 'implemented'
  admin_notes TEXT,

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ
);

-- Indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_user_feedback_user_id ON public.user_feedback(user_id);
CREATE INDEX IF NOT EXISTS idx_user_feedback_status ON public.user_feedback(status);
CREATE INDEX IF NOT EXISTS idx_user_feedback_created_at ON public.user_feedback(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_feedback_category ON public.user_feedback(feature_category);

-- ==========================================
-- 2. FEEDBACK_RATE_LIMIT TABLE
-- ==========================================
-- Tracks submissions to prevent spam (1/hour, 3/day per user)
CREATE TABLE IF NOT EXISTS public.feedback_rate_limit (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  submission_count INTEGER DEFAULT 1,
  window_start TIMESTAMPTZ DEFAULT NOW(),
  last_submission TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- 3. ROW LEVEL SECURITY (RLS)
-- ==========================================
ALTER TABLE public.user_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback_rate_limit ENABLE ROW LEVEL SECURITY;

-- Users can view their own feedback
CREATE POLICY "Users can view own feedback" ON public.user_feedback
  FOR SELECT USING (auth.uid() = user_id);

-- Service role can manage all feedback (for API and admin)
CREATE POLICY "Service role can manage feedback" ON public.user_feedback
  FOR ALL USING (true) WITH CHECK (true);

-- Rate limit policies - service role only
CREATE POLICY "Service role can manage rate limits" ON public.feedback_rate_limit
  FOR ALL USING (true) WITH CHECK (true);

-- ==========================================
-- 4. RATE LIMIT CHECK FUNCTION
-- ==========================================
CREATE OR REPLACE FUNCTION check_feedback_rate_limit(p_user_id UUID)
RETURNS JSONB AS $$
DECLARE
  v_record RECORD;
  v_now TIMESTAMPTZ := NOW();
  v_hour_ago TIMESTAMPTZ := v_now - INTERVAL '1 hour';
  v_day_ago TIMESTAMPTZ := v_now - INTERVAL '24 hours';
  v_max_per_hour INTEGER := 1;
  v_max_per_day INTEGER := 3;
BEGIN
  -- Get existing rate limit record
  SELECT * INTO v_record
  FROM public.feedback_rate_limit
  WHERE user_id = p_user_id;

  IF v_record IS NULL THEN
    -- First submission, allow and create record
    INSERT INTO public.feedback_rate_limit (user_id)
    VALUES (p_user_id);
    RETURN jsonb_build_object('allowed', true, 'remaining_today', v_max_per_day - 1);
  END IF;

  -- Check if window needs reset (more than 24 hours)
  IF v_record.window_start < v_day_ago THEN
    UPDATE public.feedback_rate_limit
    SET submission_count = 1, window_start = v_now, last_submission = v_now
    WHERE user_id = p_user_id;
    RETURN jsonb_build_object('allowed', true, 'remaining_today', v_max_per_day - 1);
  END IF;

  -- Check hourly limit
  IF v_record.last_submission > v_hour_ago THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'reason', 'hourly_limit',
      'retry_after_minutes', CEIL(EXTRACT(EPOCH FROM (v_record.last_submission + INTERVAL '1 hour' - v_now)) / 60)
    );
  END IF;

  -- Check daily limit
  IF v_record.submission_count >= v_max_per_day THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'reason', 'daily_limit',
      'retry_after_hours', CEIL(EXTRACT(EPOCH FROM (v_record.window_start + INTERVAL '24 hours' - v_now)) / 3600)
    );
  END IF;

  -- Allow and increment
  UPDATE public.feedback_rate_limit
  SET submission_count = submission_count + 1, last_submission = v_now
  WHERE user_id = p_user_id;

  RETURN jsonb_build_object('allowed', true, 'remaining_today', v_max_per_day - v_record.submission_count - 1);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==========================================
-- 5. COMMENTS
-- ==========================================
COMMENT ON TABLE public.user_feedback IS
  'Stores user feedback about desired analysis features. Used to guide product development.';

COMMENT ON TABLE public.feedback_rate_limit IS
  'Rate limiting for feedback submissions: 1 per hour, 3 per day per user.';

COMMENT ON FUNCTION check_feedback_rate_limit IS
  'Checks and updates rate limit for user feedback. Returns JSON with allowed status and retry info.';

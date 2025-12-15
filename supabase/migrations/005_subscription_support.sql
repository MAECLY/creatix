-- Migration: Add subscription support to user_premium
-- Run this in Supabase SQL Editor

-- ==========================================
-- 1. ADD SUBSCRIPTION COLUMNS TO USER_PREMIUM
-- ==========================================

ALTER TABLE public.user_premium
  ADD COLUMN IF NOT EXISTS has_active_subscription BOOLEAN DEFAULT FALSE;

ALTER TABLE public.user_premium
  ADD COLUMN IF NOT EXISTS subscription_tier TEXT;

ALTER TABLE public.user_premium
  ADD COLUMN IF NOT EXISTS subscription_started_at TIMESTAMPTZ;

ALTER TABLE public.user_premium
  ADD COLUMN IF NOT EXISTS last_subscription_payment TIMESTAMPTZ;

-- Index for subscription queries
CREATE INDEX IF NOT EXISTS idx_user_premium_subscription
  ON public.user_premium(has_active_subscription)
  WHERE has_active_subscription = TRUE;

-- ==========================================
-- 2. UPDATE TRIGGER FUNCTION FOR SUBSCRIPTIONS
-- ==========================================

CREATE OR REPLACE FUNCTION update_premium_after_donation()
RETURNS TRIGGER AS $$
DECLARE
  new_tier TEXT;
  premium_days INTEGER;
  existing_premium RECORD;
BEGIN
  -- Determine tier based on amount
  IF NEW.amount >= 25 THEN
    new_tier := 'vip';
    -- Subscriptions get 35 days (buffer for payment delays), one-time gets 90 days
    premium_days := CASE WHEN NEW.is_subscription_payment THEN 35 ELSE 90 END;
  ELSIF NEW.amount >= 10 THEN
    new_tier := 'pro';
    -- Subscriptions get 35 days, one-time gets 30 days
    premium_days := CASE WHEN NEW.is_subscription_payment THEN 35 ELSE 30 END;
  ELSIF NEW.amount >= 3 THEN
    new_tier := 'supporter';
    -- Subscriptions get 35 days, one-time gets 30 days
    premium_days := CASE WHEN NEW.is_subscription_payment THEN 35 ELSE 30 END;
  ELSE
    new_tier := 'supporter';
    premium_days := 7; -- Small donations get a week
  END IF;

  -- Only proceed if we have a user_id
  IF NEW.user_id IS NOT NULL THEN
    -- Check if user already has premium record
    SELECT * INTO existing_premium FROM public.user_premium WHERE user_id = NEW.user_id;

    IF existing_premium IS NULL THEN
      -- Create new premium record
      INSERT INTO public.user_premium (
        user_id,
        is_premium,
        premium_until,
        total_donated,
        donation_count,
        tier,
        has_active_subscription,
        subscription_tier,
        subscription_started_at,
        last_subscription_payment
      )
      VALUES (
        NEW.user_id,
        TRUE,
        NOW() + (premium_days || ' days')::INTERVAL,
        NEW.amount,
        1,
        new_tier,
        NEW.is_subscription_payment,
        CASE WHEN NEW.is_subscription_payment THEN new_tier ELSE NULL END,
        CASE WHEN NEW.is_first_subscription_payment THEN NOW() ELSE NULL END,
        CASE WHEN NEW.is_subscription_payment THEN NOW() ELSE NULL END
      );
    ELSE
      -- Update existing record
      UPDATE public.user_premium
      SET
        is_premium = TRUE,
        premium_until = GREATEST(COALESCE(premium_until, NOW()), NOW()) + (premium_days || ' days')::INTERVAL,
        total_donated = total_donated + NEW.amount,
        donation_count = donation_count + 1,
        tier = CASE
          WHEN new_tier = 'vip' OR tier = 'vip' THEN 'vip'
          WHEN new_tier = 'pro' OR tier = 'pro' THEN 'pro'
          ELSE 'supporter'
        END,
        -- Subscription fields
        has_active_subscription = CASE
          WHEN NEW.is_subscription_payment THEN TRUE
          ELSE has_active_subscription
        END,
        subscription_tier = CASE
          WHEN NEW.is_subscription_payment THEN new_tier
          ELSE subscription_tier
        END,
        subscription_started_at = CASE
          WHEN NEW.is_first_subscription_payment THEN NOW()
          ELSE subscription_started_at
        END,
        last_subscription_payment = CASE
          WHEN NEW.is_subscription_payment THEN NOW()
          ELSE last_subscription_payment
        END,
        updated_at = NOW()
      WHERE user_id = NEW.user_id;
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==========================================
-- 3. FUNCTION TO CHECK SUBSCRIPTION STATUS
-- ==========================================

-- Function to detect and mark lapsed subscriptions
-- Should be called periodically (e.g., daily cron job)
CREATE OR REPLACE FUNCTION check_subscription_status()
RETURNS void AS $$
BEGIN
  -- Mark subscriptions as inactive if no payment in last 40 days
  UPDATE public.user_premium
  SET
    has_active_subscription = FALSE,
    updated_at = NOW()
  WHERE has_active_subscription = TRUE
    AND last_subscription_payment IS NOT NULL
    AND last_subscription_payment < NOW() - INTERVAL '40 days';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==========================================
-- 4. UPDATE CHECK_PREMIUM_EXPIRY FUNCTION
-- ==========================================

-- Updated function to also reset subscription fields when premium expires
CREATE OR REPLACE FUNCTION check_premium_expiry()
RETURNS void AS $$
BEGIN
  UPDATE public.user_premium
  SET
    is_premium = FALSE,
    tier = 'free',
    has_active_subscription = FALSE,
    updated_at = NOW()
  WHERE is_premium = TRUE
    AND premium_until IS NOT NULL
    AND premium_until < NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

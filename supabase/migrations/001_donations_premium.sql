-- Migration: Create donations and user_premium tables
-- Run this in Supabase SQL Editor

-- ==========================================
-- 1. DONATIONS TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS public.donations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kofi_transaction_id TEXT UNIQUE NOT NULL,
  message_id TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  from_name TEXT,
  amount DECIMAL(10,2) NOT NULL,
  currency TEXT DEFAULT 'USD',
  message TEXT,
  type TEXT NOT NULL, -- 'Donation', 'Subscription', 'Commission', 'Shop Order'
  is_subscription_payment BOOLEAN DEFAULT FALSE,
  is_first_subscription_payment BOOLEAN DEFAULT FALSE,
  tier_name TEXT,
  is_public BOOLEAN DEFAULT TRUE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for faster lookups
CREATE INDEX IF NOT EXISTS idx_donations_email ON public.donations(email);
CREATE INDEX IF NOT EXISTS idx_donations_user_id ON public.donations(user_id);
CREATE INDEX IF NOT EXISTS idx_donations_created_at ON public.donations(created_at DESC);

-- ==========================================
-- 2. USER_PREMIUM TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS public.user_premium (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  is_premium BOOLEAN DEFAULT FALSE,
  premium_until TIMESTAMPTZ, -- NULL = check tier for default duration
  total_donated DECIMAL(10,2) DEFAULT 0,
  donation_count INTEGER DEFAULT 0,
  tier TEXT DEFAULT 'free', -- 'free', 'supporter', 'pro', 'vip'
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for faster lookups
CREATE INDEX IF NOT EXISTS idx_user_premium_user_id ON public.user_premium(user_id);
CREATE INDEX IF NOT EXISTS idx_user_premium_tier ON public.user_premium(tier);

-- ==========================================
-- 3. ANALYSIS_USAGE TABLE (for rate limiting)
-- ==========================================
CREATE TABLE IF NOT EXISTS public.analysis_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  ip_address TEXT, -- For anonymous users
  date DATE DEFAULT CURRENT_DATE,
  count INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date),
  UNIQUE(ip_address, date)
);

-- Index for faster lookups
CREATE INDEX IF NOT EXISTS idx_analysis_usage_user_date ON public.analysis_usage(user_id, date);
CREATE INDEX IF NOT EXISTS idx_analysis_usage_ip_date ON public.analysis_usage(ip_address, date);

-- ==========================================
-- 4. ROW LEVEL SECURITY (RLS)
-- ==========================================

-- Enable RLS on all tables
ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_premium ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analysis_usage ENABLE ROW LEVEL SECURITY;

-- Donations policies
-- Only service role can insert (webhook)
CREATE POLICY "Service role can insert donations" ON public.donations
  FOR INSERT WITH CHECK (true);

-- Users can view their own donations
CREATE POLICY "Users can view own donations" ON public.donations
  FOR SELECT USING (auth.uid() = user_id);

-- Admins can view all (optional, for dashboard)
-- CREATE POLICY "Admins can view all donations" ON public.donations
--   FOR SELECT USING (auth.jwt() ->> 'role' = 'admin');

-- User Premium policies
-- Service role can insert/update
CREATE POLICY "Service role can manage user_premium" ON public.user_premium
  FOR ALL WITH CHECK (true);

-- Users can view their own premium status
CREATE POLICY "Users can view own premium status" ON public.user_premium
  FOR SELECT USING (auth.uid() = user_id);

-- Analysis Usage policies
-- Service role can manage
CREATE POLICY "Service role can manage analysis_usage" ON public.analysis_usage
  FOR ALL WITH CHECK (true);

-- Users can view their own usage
CREATE POLICY "Users can view own usage" ON public.analysis_usage
  FOR SELECT USING (auth.uid() = user_id);

-- ==========================================
-- 5. FUNCTIONS
-- ==========================================

-- Function to update user premium status after donation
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
    premium_days := 90;
  ELSIF NEW.amount >= 10 THEN
    new_tier := 'pro';
    premium_days := 30;
  ELSIF NEW.amount >= 3 THEN
    new_tier := 'supporter';
    premium_days := 30;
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
      INSERT INTO public.user_premium (user_id, is_premium, premium_until, total_donated, donation_count, tier)
      VALUES (
        NEW.user_id,
        TRUE,
        NOW() + (premium_days || ' days')::INTERVAL,
        NEW.amount,
        1,
        new_tier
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
        updated_at = NOW()
      WHERE user_id = NEW.user_id;
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to auto-update premium after donation
DROP TRIGGER IF EXISTS trigger_update_premium_after_donation ON public.donations;
CREATE TRIGGER trigger_update_premium_after_donation
  AFTER INSERT ON public.donations
  FOR EACH ROW
  EXECUTE FUNCTION update_premium_after_donation();

-- Function to check and expire premium status
CREATE OR REPLACE FUNCTION check_premium_expiry()
RETURNS void AS $$
BEGIN
  UPDATE public.user_premium
  SET
    is_premium = FALSE,
    tier = 'free',
    updated_at = NOW()
  WHERE is_premium = TRUE
    AND premium_until IS NOT NULL
    AND premium_until < NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==========================================
-- 6. GRANT PERMISSIONS
-- ==========================================

-- Grant access to authenticated users
GRANT SELECT ON public.donations TO authenticated;
GRANT SELECT ON public.user_premium TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.analysis_usage TO authenticated;

-- Grant access to anon for analysis_usage (for non-logged users)
GRANT SELECT, INSERT, UPDATE ON public.analysis_usage TO anon;

-- Service role has full access by default

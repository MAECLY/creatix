-- Migration: IP Address Cleanup for GDPR/CCPA Compliance
-- This migration adds a function to anonymize IP addresses older than 30 days
-- Required for privacy compliance (GDPR Article 5, CCPA data minimization)

-- ==========================================
-- 1. FUNCTION TO CLEANUP OLD IP ADDRESSES
-- ==========================================

-- Function to anonymize IP addresses older than 30 days
-- This should be called daily via Supabase Edge Functions, cron, or manually
CREATE OR REPLACE FUNCTION cleanup_old_ip_addresses()
RETURNS TABLE (
  anonymized_count INTEGER,
  execution_time TIMESTAMPTZ
) AS $$
DECLARE
  rows_affected INTEGER;
BEGIN
  -- Anonymize IP addresses older than 30 days
  -- We set them to 'anonymized' instead of NULL to maintain rate limiting records
  UPDATE public.analysis_usage
  SET ip_address = 'anonymized'
  WHERE ip_address IS NOT NULL
    AND ip_address != 'anonymized'
    AND created_at < NOW() - INTERVAL '30 days';

  GET DIAGNOSTICS rows_affected = ROW_COUNT;

  RETURN QUERY SELECT rows_affected, NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to service role
GRANT EXECUTE ON FUNCTION cleanup_old_ip_addresses() TO service_role;

-- ==========================================
-- 2. AUDIT LOG FOR IP CLEANUP (Optional)
-- ==========================================

-- Table to track IP cleanup executions for compliance auditing
CREATE TABLE IF NOT EXISTS public.privacy_cleanup_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  operation TEXT NOT NULL,
  records_affected INTEGER DEFAULT 0,
  executed_at TIMESTAMPTZ DEFAULT NOW(),
  executed_by TEXT DEFAULT 'system'
);

-- Enable RLS
ALTER TABLE public.privacy_cleanup_log ENABLE ROW LEVEL SECURITY;

-- Only service role can access
CREATE POLICY "Service role can manage cleanup_log" ON public.privacy_cleanup_log
  FOR ALL USING (true) WITH CHECK (true);

-- Grant permissions
GRANT SELECT, INSERT ON public.privacy_cleanup_log TO service_role;

-- ==========================================
-- 3. ENHANCED CLEANUP FUNCTION WITH LOGGING
-- ==========================================

-- Function that cleans up IPs and logs the action
CREATE OR REPLACE FUNCTION cleanup_old_ip_addresses_with_log()
RETURNS TABLE (
  anonymized_count INTEGER,
  execution_time TIMESTAMPTZ
) AS $$
DECLARE
  rows_affected INTEGER;
  exec_time TIMESTAMPTZ := NOW();
BEGIN
  -- Anonymize IP addresses older than 30 days
  UPDATE public.analysis_usage
  SET ip_address = 'anonymized'
  WHERE ip_address IS NOT NULL
    AND ip_address != 'anonymized'
    AND created_at < NOW() - INTERVAL '30 days';

  GET DIAGNOSTICS rows_affected = ROW_COUNT;

  -- Log the cleanup operation
  INSERT INTO public.privacy_cleanup_log (operation, records_affected, executed_at)
  VALUES ('ip_address_anonymization', rows_affected, exec_time);

  RETURN QUERY SELECT rows_affected, exec_time;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION cleanup_old_ip_addresses_with_log() TO service_role;

-- ==========================================
-- 4. INDEX FOR FASTER CLEANUP QUERIES
-- ==========================================

-- Add index on created_at for faster cleanup queries
CREATE INDEX IF NOT EXISTS idx_analysis_usage_created_at
  ON public.analysis_usage(created_at);

-- ==========================================
-- 5. COMMENTS FOR DOCUMENTATION
-- ==========================================

COMMENT ON FUNCTION cleanup_old_ip_addresses() IS
  'Anonymizes IP addresses older than 30 days for GDPR/CCPA compliance. Call daily.';

COMMENT ON FUNCTION cleanup_old_ip_addresses_with_log() IS
  'Anonymizes IP addresses and logs the action for compliance auditing. Call daily.';

COMMENT ON TABLE public.privacy_cleanup_log IS
  'Audit log for privacy-related data cleanup operations (GDPR compliance).';

-- ==========================================
-- USAGE INSTRUCTIONS
-- ==========================================
--
-- Option 1: Call manually from Supabase Dashboard SQL Editor:
--   SELECT * FROM cleanup_old_ip_addresses_with_log();
--
-- Option 2: Set up a Supabase Edge Function with cron trigger
--   Create an edge function that calls this SQL function daily
--
-- Option 3: Use pg_cron extension (if available)
--   SELECT cron.schedule('cleanup-ips', '0 3 * * *',
--     'SELECT cleanup_old_ip_addresses_with_log()');
--
-- ==========================================

-- Migration: Add secondary email support for Ko-fi donation linking
-- This allows users to add a secondary email to link donations made with different emails

-- Add columns for secondary email to profiles table
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS secondary_email TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS secondary_email_verified BOOLEAN DEFAULT FALSE;

-- Create table for email verification codes (temporary codes)
CREATE TABLE IF NOT EXISTS email_verification_codes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  code TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  attempts INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for efficient lookups
CREATE INDEX IF NOT EXISTS idx_profiles_secondary_email ON profiles(secondary_email) WHERE secondary_email IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_verification_codes_user ON email_verification_codes(user_id);
CREATE INDEX IF NOT EXISTS idx_verification_codes_email ON email_verification_codes(email);

-- Add unique constraint for secondary email (one email per account)
-- Using a partial index to allow multiple NULLs
CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_secondary_email_unique
ON profiles(secondary_email)
WHERE secondary_email IS NOT NULL;

-- Enable RLS on email_verification_codes
ALTER TABLE email_verification_codes ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only see their own verification codes
CREATE POLICY "Users can view own verification codes"
ON email_verification_codes
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Policy: Users can insert their own verification codes
CREATE POLICY "Users can insert own verification codes"
ON email_verification_codes
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Policy: Users can delete their own verification codes
CREATE POLICY "Users can delete own verification codes"
ON email_verification_codes
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- Policy: Users can update their own verification codes (for attempts)
CREATE POLICY "Users can update own verification codes"
ON email_verification_codes
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

-- Function to clean up expired verification codes (run periodically)
CREATE OR REPLACE FUNCTION cleanup_expired_verification_codes()
RETURNS void AS $$
BEGIN
  DELETE FROM email_verification_codes WHERE expires_at < NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add comment for documentation
COMMENT ON COLUMN profiles.secondary_email IS 'Secondary email for Ko-fi donation linking. Must be verified before use.';
COMMENT ON COLUMN profiles.secondary_email_verified IS 'Whether the secondary email has been verified via code.';
COMMENT ON TABLE email_verification_codes IS 'Temporary verification codes for secondary email verification. Codes expire after 10 minutes.';

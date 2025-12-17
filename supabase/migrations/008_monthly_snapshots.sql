-- Monthly snapshots for historical comparison feature
-- Stores monthly analytics data for Pro+ users

CREATE TABLE IF NOT EXISTS monthly_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  channel_id TEXT NOT NULL,
  channel_title TEXT,
  channel_thumbnail TEXT,
  month_key TEXT NOT NULL,  -- Format: "YYYY-MM" (e.g., "2024-01")

  -- Core monthly metrics
  video_count INT DEFAULT 0,
  total_views BIGINT DEFAULT 0,
  avg_views BIGINT DEFAULT 0,
  total_duration INT DEFAULT 0,  -- in seconds
  avg_duration INT DEFAULT 0,    -- in seconds

  -- Advanced metrics (VIP features)
  shorts_count INT DEFAULT 0,
  long_form_count INT DEFAULT 0,
  total_likes BIGINT DEFAULT 0,
  total_comments BIGINT DEFAULT 0,
  engagement_rate DECIMAL(5,2) DEFAULT 0,  -- percentage
  top_video_views BIGINT DEFAULT 0,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  -- Each user can only have one snapshot per channel per month
  UNIQUE(user_id, channel_id, month_key)
);

-- Index for efficient queries by user and channel
CREATE INDEX IF NOT EXISTS idx_monthly_snapshots_user_channel
  ON monthly_snapshots(user_id, channel_id);

-- Index for efficient queries by month
CREATE INDEX IF NOT EXISTS idx_monthly_snapshots_month
  ON monthly_snapshots(month_key);

-- Index for efficient queries by channel (for cross-channel comparison)
CREATE INDEX IF NOT EXISTS idx_monthly_snapshots_channel
  ON monthly_snapshots(channel_id, month_key);

-- Enable Row Level Security
ALTER TABLE monthly_snapshots ENABLE ROW LEVEL SECURITY;

-- Users can only see their own snapshots
CREATE POLICY "Users can view own monthly snapshots"
  ON monthly_snapshots
  FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own snapshots
CREATE POLICY "Users can insert own monthly snapshots"
  ON monthly_snapshots
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own snapshots
CREATE POLICY "Users can update own monthly snapshots"
  ON monthly_snapshots
  FOR UPDATE
  USING (auth.uid() = user_id);

-- Users can delete their own snapshots
CREATE POLICY "Users can delete own monthly snapshots"
  ON monthly_snapshots
  FOR DELETE
  USING (auth.uid() = user_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_monthly_snapshots_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update updated_at
CREATE TRIGGER monthly_snapshots_updated_at
  BEFORE UPDATE ON monthly_snapshots
  FOR EACH ROW
  EXECUTE FUNCTION update_monthly_snapshots_updated_at();

-- Comment on table
COMMENT ON TABLE monthly_snapshots IS 'Stores monthly analytics snapshots for historical comparison feature (Pro+ users)';

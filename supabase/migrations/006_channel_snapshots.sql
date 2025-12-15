-- Migration: Channel Snapshots for Historical Tracking (Pro+ Feature)
-- This table stores channel metrics snapshots to enable growth tracking over time

-- Create channel_snapshots table
CREATE TABLE IF NOT EXISTS channel_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  channel_id TEXT NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  snapshot_date DATE NOT NULL DEFAULT CURRENT_DATE,

  -- Channel metrics
  channel_title TEXT,
  subscriber_count INTEGER,
  video_count INTEGER,
  view_count BIGINT,

  -- Calculated metrics
  avg_views_per_video INTEGER,
  total_likes BIGINT,
  total_comments BIGINT,
  engagement_score DECIMAL(5,2),

  -- Video format breakdown
  shorts_count INTEGER DEFAULT 0,
  standard_count INTEGER DEFAULT 0,
  long_form_count INTEGER DEFAULT 0,

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),

  -- Ensure only one snapshot per channel per user per day
  UNIQUE(channel_id, user_id, snapshot_date)
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_channel_snapshots_user_channel
  ON channel_snapshots(user_id, channel_id);

CREATE INDEX IF NOT EXISTS idx_channel_snapshots_date
  ON channel_snapshots(snapshot_date DESC);

CREATE INDEX IF NOT EXISTS idx_channel_snapshots_channel_date
  ON channel_snapshots(channel_id, snapshot_date DESC);

-- Enable RLS
ALTER TABLE channel_snapshots ENABLE ROW LEVEL SECURITY;

-- Users can read their own snapshots
CREATE POLICY "Users can read own snapshots"
  ON channel_snapshots
  FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own snapshots
CREATE POLICY "Users can insert own snapshots"
  ON channel_snapshots
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own snapshots (for same-day updates)
CREATE POLICY "Users can update own snapshots"
  ON channel_snapshots
  FOR UPDATE
  USING (auth.uid() = user_id);

-- Users can delete their own snapshots
CREATE POLICY "Users can delete own snapshots"
  ON channel_snapshots
  FOR DELETE
  USING (auth.uid() = user_id);

-- Add comment for documentation
COMMENT ON TABLE channel_snapshots IS 'Stores historical channel metrics for Pro+ users to track growth over time';
COMMENT ON COLUMN channel_snapshots.engagement_score IS 'Calculated engagement score (0-100) based on likes and comments relative to views';

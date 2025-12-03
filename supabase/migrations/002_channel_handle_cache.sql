-- Channel Handle Cache
-- Saves the mapping @handle → channelId to avoid expensive search.list API calls (100 units each)
-- This cache is shared across all users, saving ~90% of YouTube API quota

CREATE TABLE IF NOT EXISTS channel_handle_cache (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  handle TEXT NOT NULL UNIQUE,
  channel_id TEXT NOT NULL,
  channel_title TEXT,
  thumbnail_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for fast handle lookups
CREATE INDEX IF NOT EXISTS idx_channel_handle_cache_handle ON channel_handle_cache(handle);

-- Index for channel_id lookups (reverse lookup)
CREATE INDEX IF NOT EXISTS idx_channel_handle_cache_channel_id ON channel_handle_cache(channel_id);

-- Enable Row Level Security
ALTER TABLE channel_handle_cache ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can read from cache (public data)
CREATE POLICY "Cache is publicly readable"
  ON channel_handle_cache
  FOR SELECT
  USING (true);

-- Policy: Only service role can insert/update (server-side only)
CREATE POLICY "Service role can manage cache"
  ON channel_handle_cache
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- Comment on table
COMMENT ON TABLE channel_handle_cache IS 'Cache for YouTube handle to channel ID mappings. Reduces API quota usage by 90%.';

-- Migration: Create thumbnail devices table for YouTube Thumbnail Previewer
-- This table stores device specifications for thumbnail preview across different devices

-- ==========================================
-- 1. THUMBNAIL DEVICES TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS public.thumbnail_devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,                    -- e.g., "iPhone 15 Pro Max"
  category TEXT NOT NULL,                -- 'mobile', 'tablet', 'desktop', 'tv'
  width INTEGER NOT NULL,                -- Viewport width in pixels
  height INTEGER NOT NULL,               -- Viewport height in pixels
  pixel_ratio DECIMAL(3,2) DEFAULT 1.0,  -- Device pixel ratio
  youtube_thumbnail_width INTEGER,       -- Thumbnail display width on this device
  youtube_thumbnail_height INTEGER,      -- Thumbnail display height on this device
  frame_image_url TEXT,                  -- Optional: URL to device frame image
  is_active BOOLEAN DEFAULT TRUE,        -- Enable/disable without deleting
  sort_order INTEGER DEFAULT 0,          -- For custom ordering
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_thumbnail_devices_category ON public.thumbnail_devices(category);
CREATE INDEX IF NOT EXISTS idx_thumbnail_devices_active ON public.thumbnail_devices(is_active);
CREATE INDEX IF NOT EXISTS idx_thumbnail_devices_sort ON public.thumbnail_devices(sort_order);

-- ==========================================
-- 2. ROW LEVEL SECURITY (RLS)
-- ==========================================
ALTER TABLE public.thumbnail_devices ENABLE ROW LEVEL SECURITY;

-- Everyone can read active devices (public data)
CREATE POLICY "Anyone can read active devices" ON public.thumbnail_devices
  FOR SELECT USING (is_active = true);

-- ==========================================
-- 3. GRANT PERMISSIONS
-- ==========================================
GRANT SELECT ON public.thumbnail_devices TO authenticated;
GRANT SELECT ON public.thumbnail_devices TO anon;

-- ==========================================
-- 4. INSERT DEFAULT DEVICES (16 devices)
-- ==========================================

-- Mobile Devices (6)
INSERT INTO public.thumbnail_devices (name, category, width, height, pixel_ratio, youtube_thumbnail_width, youtube_thumbnail_height, sort_order) VALUES
('iPhone 15 Pro Max', 'mobile', 430, 932, 3.0, 168, 94, 1),
('iPhone 15', 'mobile', 390, 844, 3.0, 168, 94, 2),
('iPhone SE', 'mobile', 375, 667, 2.0, 157, 88, 3),
('Samsung Galaxy S25 Ultra', 'mobile', 412, 915, 3.0, 168, 94, 4),
('Samsung Galaxy S25', 'mobile', 360, 800, 3.0, 157, 88, 5),
('Google Pixel 8', 'mobile', 412, 915, 2.75, 168, 94, 6);

-- Tablet Devices (4)
INSERT INTO public.thumbnail_devices (name, category, width, height, pixel_ratio, youtube_thumbnail_width, youtube_thumbnail_height, sort_order) VALUES
('iPad Pro 12.9"', 'tablet', 1024, 1366, 2.0, 246, 138, 7),
('iPad Air', 'tablet', 820, 1180, 2.0, 210, 118, 8),
('iPad Mini', 'tablet', 768, 1024, 2.0, 196, 110, 9),
('Samsung Galaxy Tab S9', 'tablet', 800, 1280, 2.0, 204, 115, 10);

-- Desktop Devices (4)
INSERT INTO public.thumbnail_devices (name, category, width, height, pixel_ratio, youtube_thumbnail_width, youtube_thumbnail_height, sort_order) VALUES
('MacBook Pro 14"', 'desktop', 1512, 982, 2.0, 336, 189, 11),
('MacBook Air', 'desktop', 1470, 956, 2.0, 336, 189, 12),
('Desktop FHD', 'desktop', 1920, 1080, 1.0, 336, 189, 13),
('Desktop 2K', 'desktop', 2560, 1440, 1.0, 336, 189, 14);

-- TV Devices (2)
INSERT INTO public.thumbnail_devices (name, category, width, height, pixel_ratio, youtube_thumbnail_width, youtube_thumbnail_height, sort_order) VALUES
('YouTube TV', 'tv', 1920, 1080, 1.0, 400, 225, 15),
('4K TV', 'tv', 3840, 2160, 1.0, 480, 270, 16);

-- ==========================================
-- 5. UPDATE TIMESTAMP TRIGGER
-- ==========================================
CREATE OR REPLACE FUNCTION update_thumbnail_devices_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_thumbnail_devices_updated_at
  BEFORE UPDATE ON public.thumbnail_devices
  FOR EACH ROW
  EXECUTE FUNCTION update_thumbnail_devices_updated_at();

-- ==========================================
-- 6. COMMENTS FOR DOCUMENTATION
-- ==========================================
COMMENT ON TABLE public.thumbnail_devices IS 'Device specifications for YouTube Thumbnail Previewer tool';
COMMENT ON COLUMN public.thumbnail_devices.category IS 'Device category: mobile, tablet, desktop, tv';
COMMENT ON COLUMN public.thumbnail_devices.youtube_thumbnail_width IS 'Width at which YouTube displays thumbnails on this device';
COMMENT ON COLUMN public.thumbnail_devices.youtube_thumbnail_height IS 'Height at which YouTube displays thumbnails on this device';
COMMENT ON COLUMN public.thumbnail_devices.frame_image_url IS 'Optional URL to a device frame image for visual mockups';

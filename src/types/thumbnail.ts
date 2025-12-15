// Types for YouTube Thumbnail Previewer

export type DeviceCategory = 'mobile' | 'tablet' | 'desktop' | 'tv';

export interface ThumbnailDevice {
  id: string;
  name: string;
  category: DeviceCategory;
  width: number;
  height: number;
  pixelRatio: number;
  youtubeThumbnailWidth: number;
  youtubeThumbnailHeight: number;
  frameImageUrl?: string;
  isActive: boolean;
  sortOrder: number;
}

export type ThumbnailResolutionKey =
  | 'default'
  | 'mqdefault'
  | 'hqdefault'
  | 'sddefault'
  | 'maxresdefault';

export interface ThumbnailResolution {
  key: ThumbnailResolutionKey;
  width: number;
  height: number;
  label: string;
}

export interface ThumbnailData {
  videoId?: string;
  customImage?: string; // Base64 data URL or blob URL
  urls: Record<ThumbnailResolutionKey, string>;
  availableResolutions: ThumbnailResolutionKey[];
}

export interface ThumbnailComparison {
  id: string;
  thumbnail: ThumbnailData;
  label?: string;
}

export interface SearchResultMockupData {
  thumbnailUrl: string;
  title: string;
  channelName: string;
  views: string;
  uploadedAgo: string;
}

// Database row type (snake_case from Supabase)
export interface ThumbnailDeviceRow {
  id: string;
  name: string;
  category: string;
  width: number;
  height: number;
  pixel_ratio: number;
  youtube_thumbnail_width: number;
  youtube_thumbnail_height: number;
  frame_image_url: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

// Transform database row to frontend type
export function transformDeviceRow(row: ThumbnailDeviceRow): ThumbnailDevice {
  return {
    id: row.id,
    name: row.name,
    category: row.category as DeviceCategory,
    width: row.width,
    height: row.height,
    pixelRatio: row.pixel_ratio,
    youtubeThumbnailWidth: row.youtube_thumbnail_width,
    youtubeThumbnailHeight: row.youtube_thumbnail_height,
    frameImageUrl: row.frame_image_url ?? undefined,
    isActive: row.is_active,
    sortOrder: row.sort_order,
  };
}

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


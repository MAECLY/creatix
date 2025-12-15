// YouTube Thumbnail Utilities

import type { ThumbnailResolution, ThumbnailResolutionKey } from '@/types/thumbnail';

// YouTube thumbnail resolutions
export const THUMBNAIL_RESOLUTIONS: ThumbnailResolution[] = [
  { key: 'default', width: 120, height: 90, label: 'Low (120×90)' },
  { key: 'mqdefault', width: 320, height: 180, label: 'Medium (320×180)' },
  { key: 'hqdefault', width: 480, height: 360, label: 'High (480×360)' },
  { key: 'sddefault', width: 640, height: 480, label: 'SD (640×480)' },
  { key: 'maxresdefault', width: 1280, height: 720, label: 'HD (1280×720)' },
];

// Base URL for YouTube thumbnails
const YOUTUBE_THUMBNAIL_BASE = 'https://img.youtube.com/vi';

/**
 * Extract video ID from various YouTube URL formats
 * Supports: youtube.com/watch?v=, youtu.be/, youtube.com/embed/, youtube.com/v/,
 *           youtube.com/shorts/, and direct video IDs
 */
export function extractVideoId(input: string): string | null {
  if (!input) return null;

  const trimmed = input.trim();

  // Check if it's already a valid video ID (11 alphanumeric chars with - and _)
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  // URL patterns
  const patterns = [
    // youtube.com/watch?v=VIDEO_ID
    /(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/,
    // youtu.be/VIDEO_ID
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    // youtube.com/embed/VIDEO_ID
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    // youtube.com/v/VIDEO_ID
    /(?:youtube\.com\/v\/)([a-zA-Z0-9_-]{11})/,
    // youtube.com/shorts/VIDEO_ID
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    // youtube.com/live/VIDEO_ID
    /(?:youtube\.com\/live\/)([a-zA-Z0-9_-]{11})/,
  ];

  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }

  return null;
}

/**
 * Get all thumbnail URLs for a video ID
 */
export function getThumbnailUrls(
  videoId: string
): Record<ThumbnailResolutionKey, string> {
  return {
    default: `${YOUTUBE_THUMBNAIL_BASE}/${videoId}/default.jpg`,
    mqdefault: `${YOUTUBE_THUMBNAIL_BASE}/${videoId}/mqdefault.jpg`,
    hqdefault: `${YOUTUBE_THUMBNAIL_BASE}/${videoId}/hqdefault.jpg`,
    sddefault: `${YOUTUBE_THUMBNAIL_BASE}/${videoId}/sddefault.jpg`,
    maxresdefault: `${YOUTUBE_THUMBNAIL_BASE}/${videoId}/maxresdefault.jpg`,
  };
}

/**
 * Get a single thumbnail URL for a specific resolution
 */
export function getThumbnailUrl(
  videoId: string,
  resolution: ThumbnailResolutionKey = 'hqdefault'
): string {
  return `${YOUTUBE_THUMBNAIL_BASE}/${videoId}/${resolution}.jpg`;
}

/**
 * Check if a thumbnail URL exists and returns valid image
 * Not all videos have maxresdefault available
 */
export async function checkThumbnailExists(url: string): Promise<boolean> {
  try {
    const response = await fetch(url, { method: 'HEAD' });
    if (!response.ok) return false;

    // YouTube returns a placeholder image for non-existent thumbnails
    // The placeholder is typically 120 bytes
    const contentLength = response.headers.get('content-length');
    if (contentLength && parseInt(contentLength, 10) < 1000) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

/**
 * Get available resolutions for a video
 * Checks which resolutions actually exist
 */
export async function getAvailableResolutions(
  videoId: string
): Promise<ThumbnailResolutionKey[]> {
  const urls = getThumbnailUrls(videoId);
  const results = await Promise.all(
    THUMBNAIL_RESOLUTIONS.map(async (res) => {
      const exists = await checkThumbnailExists(urls[res.key]);
      return exists ? res.key : null;
    })
  );

  return results.filter((key): key is ThumbnailResolutionKey => key !== null);
}

/**
 * Download a thumbnail image
 */
export async function downloadThumbnail(
  url: string,
  filename: string
): Promise<void> {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch image: ${response.status}`);
    }

    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(objectUrl);
  } catch (error) {
    console.error('Download failed:', error);
    throw new Error('Failed to download thumbnail');
  }
}

/**
 * Download all available resolutions as a zip (simple version - downloads individually)
 */
export async function downloadAllThumbnails(
  videoId: string,
  availableResolutions: ThumbnailResolutionKey[]
): Promise<void> {
  const urls = getThumbnailUrls(videoId);

  for (const resolution of availableResolutions) {
    await downloadThumbnail(urls[resolution], `${videoId}_${resolution}.jpg`);
    // Small delay between downloads
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
}

/**
 * Validate uploaded image file
 */
export function validateImageFile(file: File): {
  valid: boolean;
  error?: string;
} {
  const MAX_SIZE = 5 * 1024 * 1024; // 5MB
  const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

  if (!ALLOWED_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: 'invalidFormat',
    };
  }

  if (file.size > MAX_SIZE) {
    return {
      valid: false,
      error: 'fileTooLarge',
    };
  }

  return { valid: true };
}

/**
 * Read file as data URL for preview
 */
export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

/**
 * Format view count for display
 */
export function formatViewCount(views: number): string {
  if (views >= 1_000_000_000) {
    return `${(views / 1_000_000_000).toFixed(1)}B`;
  }
  if (views >= 1_000_000) {
    return `${(views / 1_000_000).toFixed(1)}M`;
  }
  if (views >= 1_000) {
    return `${(views / 1_000).toFixed(1)}K`;
  }
  return views.toString();
}

/**
 * Get resolution info by key
 */
export function getResolutionInfo(
  key: ThumbnailResolutionKey
): ThumbnailResolution | undefined {
  return THUMBNAIL_RESOLUTIONS.find((r) => r.key === key);
}

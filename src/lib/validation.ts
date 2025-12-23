import { extractChannelId } from './youtube';

/**
 * Quick validation to check if a string looks like a YouTube URL
 * Used for real-time validation while user types
 */
export function isYouTubeUrl(url: string): boolean {
  if (!url.trim()) return false;
  // Match youtube.com or youtu.be with various protocols and optional www
  const youtubePattern = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)/i;
  return youtubePattern.test(url);
}

/**
 * Check if a URL is a YouTube video URL (not a channel URL)
 * Matches:
 * - youtube.com/watch?v=VIDEO_ID
 * - youtu.be/VIDEO_ID
 * - youtube.com/shorts/VIDEO_ID
 * - youtube.com/live/VIDEO_ID
 * - youtube.com/embed/VIDEO_ID
 * - youtube.com/v/VIDEO_ID
 */
export function isYouTubeVideoUrl(url: string): boolean {
  if (!url.trim()) return false;

  const videoPatterns = [
    // youtube.com/watch?v=VIDEO_ID
    /youtube\.com\/watch\?.*v=/i,
    // youtu.be/VIDEO_ID
    /youtu\.be\/[a-zA-Z0-9_-]+/i,
    // youtube.com/shorts/VIDEO_ID
    /youtube\.com\/shorts\/[a-zA-Z0-9_-]+/i,
    // youtube.com/live/VIDEO_ID
    /youtube\.com\/live\/[a-zA-Z0-9_-]+/i,
    // youtube.com/embed/VIDEO_ID
    /youtube\.com\/embed\/[a-zA-Z0-9_-]+/i,
    // youtube.com/v/VIDEO_ID
    /youtube\.com\/v\/[a-zA-Z0-9_-]+/i,
  ];

  return videoPatterns.some(pattern => pattern.test(url));
}

/**
 * Full validation for YouTube channel URLs
 * Used on form submit to ensure the URL is a valid channel format
 */
export function validateYouTubeChannelUrl(url: string): {
  isValid: boolean;
  errorKey?: string;
} {
  if (!url.trim()) {
    return { isValid: false, errorKey: 'emptyUrl' };
  }

  if (!isYouTubeUrl(url)) {
    return { isValid: false, errorKey: 'notYouTubeUrl' };
  }

  // Check if it's a video URL instead of a channel URL
  if (isYouTubeVideoUrl(url)) {
    return { isValid: false, errorKey: 'videoUrlNotChannel' };
  }

  const result = extractChannelId(url);
  if (!result) {
    return { isValid: false, errorKey: 'invalidChannelFormat' };
  }

  return { isValid: true };
}

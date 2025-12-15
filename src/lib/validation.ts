import { extractChannelId } from './youtube';

/**
 * Quick validation to check if a string looks like a YouTube URL
 * Used for real-time validation while user types
 */
export function isYouTubeUrl(url: string): boolean {
  if (!url.trim()) return false;
  // Match youtube.com or youtu.be with various protocols and optional www
  const youtubePattern = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\//i;
  return youtubePattern.test(url);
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

  const result = extractChannelId(url);
  if (!result) {
    return { isValid: false, errorKey: 'invalidChannelFormat' };
  }

  return { isValid: true };
}

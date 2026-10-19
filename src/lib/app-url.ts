/** Canonical public origin of the app. */
export const DEFAULT_APP_URL = 'https://creatix-yt.maecly.com';

/**
 * Public origin used for canonical URLs, sitemaps, emails and OG tags.
 *
 * Reads `APP_URL` (server-only env, set per Vercel environment). In client
 * bundles, or when the value is missing or not a valid http(s) URL, it falls
 * back to the canonical production domain. Never has a trailing slash.
 */
export function getAppUrl(): string {
  const raw = typeof process !== 'undefined' ? process.env.APP_URL?.trim() : undefined;
  if (raw) {
    try {
      const url = new URL(raw);
      if (url.protocol === 'https:' || url.protocol === 'http:') {
        return url.origin;
      }
    } catch {
      // fall through to the default
    }
  }
  return DEFAULT_APP_URL;
}

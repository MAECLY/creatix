const DEFAULT_BASE = 'https://www.googleapis.com/youtube/v3';

const LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '[::1]']);

/**
 * Base URL of the YouTube Data API v3. `YOUTUBE_API_BASE_URL` overrides it so
 * the emulator E2E suite can point the server at a local fixture server
 * (`tests/e2e-auth/youtube-fixture.mjs`).
 *
 * Every request carries `YOUTUBE_API_KEY`, so the override is accepted only
 * for a plain-http loopback origin (`http://127.0.0.1`, `http://localhost`,
 * `http://[::1]`) and never on Vercel. Anything else is ignored with a
 * warning, so a stray or malicious value cannot send the key or user queries
 * to another host.
 */
export function youtubeApiBase(env: Record<string, string | undefined> = process.env): string {
  const override = env.YOUTUBE_API_BASE_URL?.trim();
  if (!override) return DEFAULT_BASE;
  if (!env.VERCEL && isLoopbackHttp(override)) return override.replace(/\/+$/, '');
  console.warn('[youtube] ignoring YOUTUBE_API_BASE_URL: only a loopback http origin is allowed, and never on Vercel');
  return DEFAULT_BASE;
}

function isLoopbackHttp(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' && LOOPBACK_HOSTS.has(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
}

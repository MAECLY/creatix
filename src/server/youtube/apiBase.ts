const DEFAULT_BASE = 'https://www.googleapis.com/youtube/v3';

/**
 * Base URL of the YouTube Data API v3. `YOUTUBE_API_BASE_URL` overrides it so
 * the emulator E2E suite can point the server at a local fixture server
 * (`tests/e2e-auth/youtube-fixture.mjs`); it is never set on Vercel.
 */
export function youtubeApiBase(env: Record<string, string | undefined> = process.env): string {
  const override = env.YOUTUBE_API_BASE_URL?.trim();
  return override ? override.replace(/\/+$/, '') : DEFAULT_BASE;
}

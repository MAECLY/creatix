import { createHash, timingSafeEqual } from 'node:crypto';

/**
 * Auth for the Vercel Cron routes (`/api/cron/*`). Vercel sends
 * `Authorization: Bearer ${CRON_SECRET}` with every scheduled invocation.
 *
 * - `CRON_SECRET` unset (or too short to be a real secret): 503, nothing runs.
 * - Missing or wrong header: 401.
 *
 * The comparison is constant time: both sides are hashed to the same length
 * first, so neither the content nor the length of the secret leaks through
 * timing.
 */

export const MIN_CRON_SECRET_LENGTH = 16;

const NO_STORE = { 'Cache-Control': 'no-store' } as const;

function digest(value: string): Buffer {
  return createHash('sha256').update(value).digest();
}

export function isAuthorizedCronHeader(header: string | null, secret: string): boolean {
  if (!header) return false;
  return timingSafeEqual(digest(header), digest(`Bearer ${secret}`));
}

/** `null` when the request may run the cron job, otherwise the error response. */
export function checkCronAuth(request: Request, env: Record<string, string | undefined> = process.env): Response | null {
  const secret = env.CRON_SECRET;
  if (!secret || secret.length < MIN_CRON_SECRET_LENGTH) {
    console.error('[cron] CRON_SECRET is not configured; refusing to run');
    return Response.json({ error: 'cron_not_configured' }, { status: 503, headers: NO_STORE });
  }
  if (!isAuthorizedCronHeader(request.headers.get('authorization'), secret)) {
    return Response.json({ error: 'unauthorized' }, { status: 401, headers: NO_STORE });
  }
  return null;
}

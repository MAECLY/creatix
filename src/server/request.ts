/**
 * Client IP for rate limiting, from headers the platform sets. Returns `null`
 * when unknown.
 *
 * On Vercel, `x-vercel-forwarded-for` and `x-real-ip` are written by the edge
 * and overwrite anything the client sends. `X-Forwarded-For` is not used: its
 * leftmost entry is whatever the client put there, so trusting it would let
 * anyone pick a fresh IP (and a fresh allowance) per request.
 *
 * Off Vercel (local `next dev` / `next start`) none of these is set, so
 * callers get `null` and decide: usage limits skip unknown subjects, the
 * password reset route fails closed.
 */
export function getClientIp(headers: Headers): string | null {
  const vercel = headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim();
  if (vercel) return vercel;
  const real = headers.get('x-real-ip')?.trim();
  return real || null;
}

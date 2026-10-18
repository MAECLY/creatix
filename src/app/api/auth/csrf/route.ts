import { CSRF_COOKIE } from '@/lib/auth/constants';
import { createCsrfToken } from '@/server/auth/csrf';
import { setCsrfCookie } from '@/server/auth/cookies';
import { json } from '@/server/auth/routeUtils';
import { readCookie } from '@/server/auth/session';

/**
 * GET /api/auth/csrf -> `{ csrfToken }` and the matching httpOnly cookie.
 * The client echoes the token in `x-csrf-token` on every auth POST.
 */
export async function GET(request: Request) {
  const existing = readCookie(request.headers.get('cookie'), CSRF_COOKIE);
  const token = existing && /^[A-Za-z0-9_-]{43}$/.test(existing) ? existing : createCsrfToken();
  const response = json({ csrfToken: token });
  setCsrfCookie(response, request, token);
  return response;
}

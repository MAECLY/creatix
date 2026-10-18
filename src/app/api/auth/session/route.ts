import { RECENT_SIGN_IN_MS, SESSION_MAX_AGE_MS } from '@/lib/auth/constants';
import { clearSessionCookies, setSessionCookies } from '@/server/auth/cookies';
import { checkCsrf } from '@/server/auth/csrf';
import { authUnavailable, json, readJson } from '@/server/auth/routeUtils';
import { getSessionCookie, mapDecodedToken, verifySessionDetailed, withFreshRecord } from '@/server/auth/session';
import { getAdminAuth, isAdminConfigured } from '@/server/firebase/admin';

/**
 * GET  /api/auth/session            -> `{ user }` (fresh from the user record) or `{ user: null }`;
 *                                       `503 { user: null, error: 'auth_unavailable' }` when the cookie
 *                                       could not be checked (the cookies are kept).
 * POST /api/auth/session {idToken}  -> verifies a recent Firebase ID token and sets the
 *                                       httpOnly `__session` cookie (7 days).
 */

export async function GET(request: Request) {
  const cookie = await getSessionCookie(request);
  if (!cookie) return json({ user: null });

  const check = await verifySessionDetailed(cookie);
  if (check.status === 'valid') return json({ user: await withFreshRecord(check.user) });
  // Transient failure (Firebase/WIF outage): keep the cookies, they may still be valid.
  if (check.status === 'error') return json({ user: null, error: 'auth_unavailable' }, 503);

  // Expired or revoked: drop the stale cookies so the client stops asking.
  const response = json({ user: null });
  clearSessionCookies(response, request);
  return response;
}

export async function POST(request: Request) {
  const csrfError = checkCsrf(request);
  if (csrfError) return csrfError;
  if (!isAdminConfigured()) return authUnavailable();

  const body = await readJson(request);
  const idToken = typeof body?.idToken === 'string' ? body.idToken : null;
  if (!idToken || idToken.length > 8192) return json({ error: 'invalid_token' }, 400);

  const auth = getAdminAuth();
  let decoded;
  try {
    decoded = await auth.verifyIdToken(idToken, true);
  } catch {
    return json({ error: 'invalid_token' }, 401);
  }

  // Only mint a cookie for a sign-in that just happened (Firebase guidance).
  if (Date.now() - decoded.auth_time * 1000 > RECENT_SIGN_IN_MS) {
    return json({ error: 'recent_sign_in_required' }, 401);
  }

  let sessionCookie: string;
  try {
    sessionCookie = await auth.createSessionCookie(idToken, { expiresIn: SESSION_MAX_AGE_MS });
  } catch (error) {
    console.error('[auth] createSessionCookie failed:', (error as { code?: string })?.code ?? error);
    return json({ error: 'session_failed' }, 500);
  }

  const response = json({ user: mapDecodedToken(decoded) });
  setSessionCookies(response, request, sessionCookie);
  return response;
}

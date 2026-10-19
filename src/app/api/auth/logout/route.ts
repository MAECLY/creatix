import { clearSessionCookies } from '@/server/auth/cookies';
import { checkCsrf } from '@/server/auth/csrf';
import { json } from '@/server/auth/routeUtils';
import { forgetSession, getSessionCookie, revokeCachedSessions } from '@/server/auth/session';
import { getAdminAuth, isAdminConfigured } from '@/server/firebase/admin';

/**
 * POST /api/auth/logout -> clears the session cookies and revokes the user's
 * refresh tokens, which also invalidates every other session cookie of that
 * user (`verifySessionCookie(..., true)` rejects them). Signing out therefore
 * signs out everywhere, so a copied cookie stops working too, and every
 * cached verification of the uid on this instance is evicted.
 */
export async function POST(request: Request) {
  const csrfError = checkCsrf(request);
  if (csrfError) return csrfError;

  const cookie = await getSessionCookie(request);
  if (cookie && isAdminConfigured()) {
    try {
      const auth = getAdminAuth();
      // No revocation check: an already revoked cookie still identifies whom to sign out.
      const decoded = await auth.verifySessionCookie(cookie, false);
      await auth.revokeRefreshTokens(decoded.uid);
      revokeCachedSessions(decoded.uid);
    } catch {
      // Invalid or expired cookie: clearing it is all that is left to do.
    }
  }
  forgetSession(cookie);

  const response = json({ ok: true });
  clearSessionCookies(response, request);
  return response;
}

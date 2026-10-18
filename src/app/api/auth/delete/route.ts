import { RECENT_SIGN_IN_MS } from '@/lib/auth/constants';
import { clearSessionCookies } from '@/server/auth/cookies';
import { checkCsrf } from '@/server/auth/csrf';
import { authUnavailable, firebaseErrorCode, json, readJson } from '@/server/auth/routeUtils';
import { forgetSession, getCurrentUser, getSessionCookie } from '@/server/auth/session';
import { history } from '@/server/data';
import { getAdminAuth, isAdminConfigured } from '@/server/firebase/admin';

/**
 * POST /api/auth/delete {idToken} -> deletes the signed-in account.
 *
 * Requires the session cookie *and* an ID token from a sign-in in the last
 * few minutes (the client re-authenticates first) for the same uid. Deletes
 * the user's data through the seams, then the Firebase user, then clears the
 * cookies.
 */
export async function POST(request: Request) {
  const csrfError = checkCsrf(request);
  if (csrfError) return csrfError;
  if (!isAdminConfigured()) return authUnavailable();

  const user = await getCurrentUser(request);
  if (!user) return json({ error: 'unauthorized' }, 401);

  const body = await readJson(request);
  const idToken = typeof body?.idToken === 'string' ? body.idToken : null;
  if (!idToken) return json({ error: 'recent_sign_in_required' }, 401);

  const auth = getAdminAuth();
  let decoded;
  try {
    decoded = await auth.verifyIdToken(idToken, true);
  } catch {
    return json({ error: 'recent_sign_in_required' }, 401);
  }
  if (decoded.uid !== user.uid) return json({ error: 'forbidden' }, 403);
  if (Date.now() - decoded.auth_time * 1000 > RECENT_SIGN_IN_MS) {
    return json({ error: 'recent_sign_in_required' }, 401);
  }

  try {
    await history.clear(user.uid);
  } catch (error) {
    console.error('[auth] could not clear history before deleting the account:', error);
  }

  try {
    await auth.deleteUser(user.uid);
  } catch (error) {
    console.error('[auth] deleteUser failed:', firebaseErrorCode(error) ?? error);
    return json({ error: 'delete_failed' }, 500);
  }

  forgetSession(await getSessionCookie(request));
  const response = json({ ok: true });
  clearSessionCookies(response, request);
  return response;
}

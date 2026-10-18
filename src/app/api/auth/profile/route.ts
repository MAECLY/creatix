import { DISPLAY_NAME_MAX_LENGTH } from '@/lib/auth/constants';
import { checkCsrf } from '@/server/auth/csrf';
import { authUnavailable, json, readJson } from '@/server/auth/routeUtils';
import { getCurrentUser, mapUserRecord } from '@/server/auth/session';
import { getAdminAuth, isAdminConfigured } from '@/server/firebase/admin';

/** POST /api/auth/profile {displayName} -> updates the signed-in user's display name. */
export async function POST(request: Request) {
  const csrfError = checkCsrf(request);
  if (csrfError) return csrfError;
  if (!isAdminConfigured()) return authUnavailable();

  const user = await getCurrentUser(request);
  if (!user) return json({ error: 'unauthorized' }, 401);

  const body = await readJson(request);
  const raw = typeof body?.displayName === 'string' ? body.displayName : null;
  // Strip control characters and collapse whitespace.
  const displayName = raw?.replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim() ?? '';
  if (!displayName || displayName.length > DISPLAY_NAME_MAX_LENGTH) {
    return json({ error: 'invalid_display_name' }, 400);
  }

  const record = await getAdminAuth().updateUser(user.uid, { displayName });
  return json({ user: mapUserRecord(record) });
}

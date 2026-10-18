import type { AppUser } from '@/types/auth';

export type { AppUser };

/**
 * Returns the signed-in user for the current request, or `null`.
 *
 * TODO(P3): verify the Firebase session cookie (`verifySessionCookie`) and map
 * the decoded token to `AppUser`. Until then nobody is signed in, so every
 * route and page treats the visitor as anonymous.
 */
export async function getCurrentUser(): Promise<AppUser | null> {
  return null;
}

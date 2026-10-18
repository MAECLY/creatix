import type { DecodedIdToken, UserRecord } from 'firebase-admin/auth';
import { SESSION_COOKIE } from '@/lib/auth/constants';
import type { AppUser } from '@/types/auth';

export type { AppUser };

/**
 * Server auth seam backed by the Firebase session cookie (`__session`).
 *
 * - `getCurrentUser(source?)` verifies the cookie with
 *   `verifySessionCookie(cookie, true)` (signature, expiry, revocation and
 *   disabled users) and maps the claims to `AppUser`. Pass the `Request` (or
 *   its headers) from route handlers; server components may omit it and the
 *   cookie is read through `next/headers`.
 * - `getCurrentUserFresh(source?)` also loads the user record, for screens
 *   that show data that can change after sign-in (email verified, name).
 *
 * Verifications are cached in memory for `VERIFY_CACHE_TTL_MS` (60 s) per
 * cookie, so a burst of reads from one page costs one revocation lookup:
 * - Mutating requests (any method other than GET/HEAD/OPTIONS when a
 *   `Request` is passed, or `{ fresh: true }`) skip the cache entirely and
 *   always run the revocation check.
 * - Logout, account deletion and "sign out everywhere" call
 *   `revokeCachedSessions(uid)`: every cached entry of that uid is dropped and
 *   any entry cached before that moment is rejected.
 * - The cache is per server instance. Another warm instance may keep serving
 *   a revoked cookie for reads for up to the TTL; mutations are never served
 *   from the cache, so they are rejected everywhere right away.
 *
 * firebase-admin is imported lazily: anonymous requests (no cookie) never
 * load or call it, and the build needs no credentials.
 */

export const VERIFY_CACHE_TTL_MS = 60_000;
const VERIFY_CACHE_MAX = 1000;

type CacheEntry = { user: AppUser | null; expires: number; cachedAt: number };
const verifyCache = new Map<string, CacheEntry>();
/** uid -> when its sessions were revoked on this instance. */
const revokedAt = new Map<string, number>();

let now: () => number = Date.now;

/** Test hook: reset the verification cache (and optionally the clock). */
export function __resetSessionCache(clock: () => number = Date.now) {
  verifyCache.clear();
  revokedAt.clear();
  now = clock;
}

/** Drops a cookie from the verification cache (logout, account deletion). */
export function forgetSession(cookie: string | null | undefined) {
  if (cookie) verifyCache.delete(cookie);
}

/**
 * Evicts every cached verification of `uid` and rejects any entry cached
 * before now (logout, account deletion, revoke). Per instance; see above.
 */
export function revokeCachedSessions(uid: string) {
  const at = now();
  revokedAt.set(uid, at);
  for (const [cookie, entry] of verifyCache) {
    if (entry.user?.uid === uid) verifyCache.delete(cookie);
  }
  // Entries older than the TTL are dead anyway: forget old revocations.
  for (const [id, when] of revokedAt) {
    if (at - when > VERIFY_CACHE_TTL_MS) revokedAt.delete(id);
  }
}

function isRevokedEntry(entry: CacheEntry): boolean {
  if (!entry.user) return false;
  const when = revokedAt.get(entry.user.uid);
  return when !== undefined && entry.cachedAt <= when;
}

export interface VerifyOptions {
  /** Skip the cache and always ask Firebase (revocation check included). */
  fresh?: boolean;
}

export function mapDecodedToken(decoded: DecodedIdToken): AppUser {
  const provider = decoded.firebase?.sign_in_provider;
  return {
    uid: decoded.uid,
    email: decoded.email ?? null,
    displayName: typeof decoded.name === 'string' ? decoded.name : null,
    photoURL: typeof decoded.picture === 'string' ? decoded.picture : null,
    emailVerified: decoded.email_verified === true,
    providerIds: provider && provider !== 'custom' ? [provider] : [],
  };
}

export function mapUserRecord(record: UserRecord): AppUser {
  return {
    uid: record.uid,
    email: record.email ?? null,
    displayName: record.displayName ?? null,
    photoURL: record.photoURL ?? null,
    emailVerified: record.emailVerified,
    providerIds: record.providerData.map((p) => p.providerId),
  };
}

/** Reads one cookie from a raw `Cookie` header. */
export function readCookie(header: string | null | undefined, name: string): string | null {
  if (!header) return null;
  for (const part of header.split(';')) {
    const index = part.indexOf('=');
    if (index === -1) continue;
    if (part.slice(0, index).trim() === name) {
      const value = part.slice(index + 1).trim();
      try {
        return decodeURIComponent(value) || null;
      } catch {
        return value || null;
      }
    }
  }
  return null;
}

type CookieSource = Request | Headers | undefined;

/** The raw session cookie for a request, or `null`. */
export async function getSessionCookie(source?: CookieSource): Promise<string | null> {
  if (source) {
    const headers = source instanceof Headers ? source : source.headers;
    return readCookie(headers.get('cookie'), SESSION_COOKIE);
  }
  try {
    const { cookies } = await import('next/headers');
    return (await cookies()).get(SESSION_COOKIE)?.value ?? null;
  } catch {
    // Outside a request scope (scripts, unit tests): nobody is signed in.
    return null;
  }
}

/**
 * Outcome of checking a session cookie:
 * - `valid`: the cookie verified; `user` is the signed-in user.
 * - `rejected`: Firebase definitively rejected it (forged, expired, revoked,
 *   disabled or deleted user). Callers may delete the cookies.
 * - `error`: the check could not run (STS/WIF exchange, network, quota, or
 *   firebase-admin not configured). The cookie may still be valid, so callers
 *   must keep it.
 */
export type SessionCheck =
  | { status: 'valid'; user: AppUser }
  | { status: 'rejected' }
  | { status: 'error' };

/**
 * Verifies a session cookie value and says why it failed, if it did. Only
 * valid cookies and definitive rejections are cached; transient errors are
 * retried on the next request.
 */
export async function verifySessionDetailed(
  cookie: string | null | undefined,
  options: VerifyOptions = {},
): Promise<SessionCheck> {
  if (!cookie) return { status: 'rejected' };

  if (!options.fresh) {
    const cached = verifyCache.get(cookie);
    if (cached && cached.expires > now() && !isRevokedEntry(cached)) {
      return cached.user ? { status: 'valid', user: cached.user } : { status: 'rejected' };
    }
  }

  // Taken before the Firebase call: a revocation that lands while the check is
  // in flight (cachedAt <= revokedAt) still rejects the cached entry.
  const startedAt = now();
  let user: AppUser | null = null;
  try {
    const { getAdminAuth } = await import('@/server/firebase/admin');
    const decoded = await getAdminAuth().verifySessionCookie(cookie, true);
    user = mapDecodedToken(decoded);
  } catch (error) {
    const code = (error as { code?: string; name?: string })?.code ?? (error as Error)?.name;
    if (code === 'AdminNotConfiguredError') {
      console.warn('[auth] session cookie present but firebase-admin is not configured');
    }
    // Do not cache transient failures (network, quota): only invalid cookies.
    if (!isDefinitiveRejection(code)) {
      if (code !== 'AdminNotConfiguredError') {
        console.warn('[auth] session verification failed transiently:', code ?? 'unknown');
      }
      return { status: 'error' };
    }
  }

  if (!options.fresh) {
    if (verifyCache.size >= VERIFY_CACHE_MAX) {
      const oldest = verifyCache.keys().next().value;
      if (oldest !== undefined) verifyCache.delete(oldest);
    }
    verifyCache.set(cookie, { user, expires: startedAt + VERIFY_CACHE_TTL_MS, cachedAt: startedAt });
  }
  return user ? { status: 'valid', user } : { status: 'rejected' };
}

/**
 * Verifies a session cookie value. Returns `null` for a missing, invalid,
 * expired or revoked cookie, and also when the check could not run (use
 * `verifySessionDetailed` to tell the two apart before deleting cookies).
 */
export async function verifySession(
  cookie: string | null | undefined,
  options: VerifyOptions = {},
): Promise<AppUser | null> {
  const check = await verifySessionDetailed(cookie, options);
  return check.status === 'valid' ? check.user : null;
}

function isDefinitiveRejection(code: string | undefined): boolean {
  return (
    code === 'auth/session-cookie-revoked' ||
    code === 'auth/session-cookie-expired' ||
    code === 'auth/argument-error' ||
    code === 'auth/invalid-session-cookie-duration' ||
    code === 'auth/user-disabled' ||
    code === 'auth/user-not-found' ||
    code === 'auth/invalid-argument'
  );
}

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/** Mutating requests never use the verification cache. */
export function isMutatingRequest(source: CookieSource): boolean {
  return source instanceof Request && !SAFE_METHODS.has(source.method.toUpperCase());
}

/**
 * Returns the signed-in user for the current request, or `null`. Pass the
 * `Request` from route handlers so mutating methods skip the cache.
 */
export async function getCurrentUser(source?: CookieSource, options: VerifyOptions = {}): Promise<AppUser | null> {
  const fresh = options.fresh ?? isMutatingRequest(source);
  return verifySession(await getSessionCookie(source), { fresh });
}

/** Like `getCurrentUser`, plus fresh fields from the user record. */
export async function getCurrentUserFresh(source?: CookieSource): Promise<AppUser | null> {
  const user = await getCurrentUser(source);
  return user ? withFreshRecord(user) : null;
}

/** Reloads the user record for fresh fields; falls back to the cookie claims. */
export async function withFreshRecord(user: AppUser): Promise<AppUser> {
  try {
    const { getAdminAuth } = await import('@/server/firebase/admin');
    return mapUserRecord(await getAdminAuth().getUser(user.uid));
  } catch {
    return user;
  }
}

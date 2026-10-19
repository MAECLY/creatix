/**
 * Names shared by the auth API routes (server) and `AuthContext` (client).
 * Nothing secret lives here.
 */

/** httpOnly Firebase session cookie (`createSessionCookie`). */
export const SESSION_COOKIE = '__session';

/**
 * Non-sensitive companion cookie (`1`) readable by the client. It only tells
 * `AuthProvider` that asking `/api/auth/session` for the user is worth a
 * request, so anonymous visitors never trigger a Firebase call.
 */
export const SESSION_HINT_COOKIE = 'creatix_signed_in';

/** httpOnly double-submit CSRF cookie (path `/`), checked by every state-changing API route. */
export const CSRF_COOKIE = 'creatix_csrf';

/** Header that must echo the CSRF cookie on every state-changing API request. */
export const CSRF_HEADER = 'x-csrf-token';

/** Session cookie lifetime: 7 days (Firebase allows 5 minutes to 2 weeks). */
export const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

/** A sign-in must be this recent to be exchanged for a session cookie or to delete the account. */
export const RECENT_SIGN_IN_MS = 5 * 60 * 1000;

/** Minimum password length accepted by the forms (Firebase's own minimum is 6). */
export const PASSWORD_MIN_LENGTH = 8;

export const DISPLAY_NAME_MAX_LENGTH = 80;

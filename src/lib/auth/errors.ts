import { AuthApiError } from './api';

/** Keys under `auth.errors` in the messages files. */
export type AuthErrorKey =
  | 'invalidCredential'
  | 'emailInUse'
  | 'weakPassword'
  | 'invalidEmail'
  | 'tooManyRequests'
  | 'popupClosed'
  | 'network'
  | 'unavailable'
  | 'recentSignIn'
  | 'accountMismatch'
  | 'generic';

const FIREBASE_CODES: Record<string, AuthErrorKey> = {
  'auth/invalid-credential': 'invalidCredential',
  'auth/invalid-login-credentials': 'invalidCredential',
  'auth/wrong-password': 'invalidCredential',
  'auth/user-not-found': 'invalidCredential',
  'auth/user-disabled': 'invalidCredential',
  'auth/email-already-in-use': 'emailInUse',
  'auth/weak-password': 'weakPassword',
  'auth/password-does-not-meet-requirements': 'weakPassword',
  'auth/invalid-email': 'invalidEmail',
  'auth/too-many-requests': 'tooManyRequests',
  'auth/popup-closed-by-user': 'popupClosed',
  'auth/cancelled-popup-request': 'popupClosed',
  'auth/user-cancelled': 'popupClosed',
  'auth/network-request-failed': 'network',
  'auth/requires-recent-login': 'recentSignIn',
  'auth/user-mismatch': 'accountMismatch',
};

const API_CODES: Record<string, AuthErrorKey> = {
  auth_unavailable: 'unavailable',
  recent_sign_in_required: 'recentSignIn',
  rate_limited: 'tooManyRequests',
  forbidden: 'accountMismatch',
  invalid_email: 'invalidEmail',
};

export class AuthUnavailableError extends Error {
  constructor() {
    super('Authentication is not available');
    this.name = 'AuthUnavailableError';
  }
}

export class AccountMismatchError extends Error {
  constructor() {
    super('Re-authenticated as a different account');
    this.name = 'AccountMismatchError';
  }
}

export function authErrorKey(error: unknown): AuthErrorKey {
  if (error instanceof AuthUnavailableError) return 'unavailable';
  if (error instanceof AccountMismatchError) return 'accountMismatch';
  if (error instanceof AuthApiError) return API_CODES[error.code] ?? 'generic';
  const code = (error as { code?: string } | null)?.code;
  if (code && FIREBASE_CODES[code]) return FIREBASE_CODES[code];
  if (error instanceof TypeError) return 'network';
  return 'generic';
}

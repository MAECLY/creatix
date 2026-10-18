'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useLocale } from 'next-intl';
import type { AppUser } from '@/types/auth';
import { authPost, fetchSessionUser, hasSessionHint } from '@/lib/auth/api';
import { AccountMismatchError, AuthUnavailableError } from '@/lib/auth/errors';

export type { AppUser };
export { AuthUnavailableError };

/**
 * Single switch for every auth screen. When `false`, login / register /
 * forgot-password render disabled. Turned on in P3 (Firebase Auth).
 */
export const AUTH_ENABLED = true;

export interface SignUpInput {
  email: string;
  password: string;
  displayName?: string;
}

export interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  signOut: () => Promise<void>;
  signInWithPassword: (email: string, password: string) => Promise<void>;
  /** Popup first; falls back to a full-page redirect when popups are blocked. */
  signInWithGoogle: () => Promise<void>;
  /** Creates the account, signs in and sends the verification email. */
  signUpWithPassword: (input: SignUpInput) => Promise<void>;
  /** Asks the server to email a reset link (same answer whether or not the account exists). */
  sendPasswordReset: (email: string) => Promise<void>;
  /** Completes a password reset from the emailed link (`oobCode`). */
  confirmPasswordReset: (code: string, newPassword: string) => Promise<void>;
  /** Checks a reset code and returns the account email. */
  verifyPasswordResetCode: (code: string) => Promise<string>;
  /** Applies a `verifyEmail` / `recoverEmail` code; returns the restored email for `recoverEmail`. */
  applyActionCode: (code: string) => Promise<string | null>;
  /** Re-sends the verification email to the signed-in user. */
  resendVerification: () => Promise<void>;
  /** Reloads the user from the server (e.g. after verifying the email). */
  refreshUser: () => Promise<void>;
  updateDisplayName: (displayName: string) => Promise<void>;
  /** Re-authenticates (password, or Google when omitted) and deletes the account. */
  deleteAccount: (password?: string) => Promise<void>;
}

type FirebaseUser = import('firebase/auth').User;

/** Loaded on first use so pages that never sign in do not ship the SDK upfront. */
async function loadFirebase() {
  const [client, sdk] = await Promise.all([import('@/lib/firebase/client'), import('firebase/auth')]);
  if (!client.isFirebaseConfigured()) throw new AuthUnavailableError();
  return { client, sdk, auth: client.getFirebaseAuth() };
}

const POPUP_FALLBACK_CODES = new Set([
  'auth/popup-blocked',
  'auth/operation-not-supported-in-this-environment',
  'auth/web-storage-unsupported',
]);

const AuthContext = createContext<AuthContextValue | null>(null);

const unavailable = async (): Promise<never> => {
  throw new AuthUnavailableError();
};

/** Used outside the provider (tests, isolated renders): anonymous and inert. */
const ANONYMOUS: AuthContextValue = {
  user: null,
  loading: false,
  signOut: async () => {},
  signInWithPassword: unavailable,
  signInWithGoogle: unavailable,
  signUpWithPassword: unavailable,
  sendPasswordReset: unavailable,
  confirmPasswordReset: unavailable,
  verifyPasswordResetCode: unavailable,
  applyActionCode: unavailable,
  resendVerification: unavailable,
  refreshUser: async () => {},
  updateDisplayName: unavailable,
  deleteAccount: unavailable,
};

/**
 * Client auth seam backed by Firebase Auth + the server session cookie.
 *
 * Every sign-in ends the same way: the Firebase ID token is POSTed to
 * `/api/auth/session` (CSRF-protected), which sets the httpOnly `__session`
 * cookie, and then the client SDK is signed out (it runs with in-memory
 * persistence anyway). `user` comes from the server (`GET /api/auth/session`),
 * fetched only when the readable `creatix_signed_in` hint cookie exists.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const locale = useLocale();
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    setUser(hasSessionHint() ? await fetchSessionUser() : null);
  }, []);

  /** Trades a fresh Firebase sign-in for the session cookie, then drops the client session. */
  const exchange = useCallback(async (firebaseUser: FirebaseUser, afterExchange?: () => Promise<void>) => {
    const { sdk, auth } = await loadFirebase();
    try {
      const idToken = await firebaseUser.getIdToken(true);
      const { user: sessionUser } = await authPost<{ user: AppUser }>('/api/auth/session', { idToken });
      await afterExchange?.();
      setUser(sessionUser);
    } finally {
      await sdk.signOut(auth).catch(() => {});
    }
    // The cookie carries the claims at sign-in; load the fresh record.
    await refreshUser().catch(() => {});
  }, [refreshUser]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { isRedirectPending, setRedirectPending } = await import('@/lib/firebase/client');
        if (isRedirectPending()) {
          setRedirectPending(false);
          const { sdk, auth } = await loadFirebase();
          const result = await sdk.getRedirectResult(auth);
          if (result?.user) await exchange(result.user);
        }
        if (!cancelled) await refreshUser();
      } catch (error) {
        console.error('[auth] could not restore the session:', error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [exchange, refreshUser]);

  const value = useMemo<AuthContextValue>(() => {
    const googleSignIn = async (): Promise<FirebaseUser | null> => {
      const { client, sdk, auth } = await loadFirebase();
      const provider = new sdk.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      try {
        return (await sdk.signInWithPopup(auth, provider)).user;
      } catch (error) {
        const code = (error as { code?: string }).code;
        if (!code || !POPUP_FALLBACK_CODES.has(code)) throw error;
        client.setRedirectPending(true);
        await sdk.setPersistence(auth, sdk.browserSessionPersistence);
        await sdk.signInWithRedirect(auth, provider);
        return null; // The page navigates away.
      }
    };

    return {
      user,
      loading,
      refreshUser,

      async signInWithPassword(email, password) {
        const { sdk, auth } = await loadFirebase();
        const credential = await sdk.signInWithEmailAndPassword(auth, email.trim(), password);
        await exchange(credential.user);
      },

      async signInWithGoogle() {
        const firebaseUser = await googleSignIn();
        if (firebaseUser) await exchange(firebaseUser);
      },

      async signUpWithPassword({ email, password, displayName }) {
        const { sdk, auth } = await loadFirebase();
        const credential = await sdk.createUserWithEmailAndPassword(auth, email.trim(), password);
        if (displayName) await sdk.updateProfile(credential.user, { displayName });
        await exchange(credential.user, async () => {
          // Branded email through Resend; a failure here must not undo the sign-up.
          await authPost('/api/auth/verify-email', { locale }).catch((error) => {
            console.error('[auth] verification email failed:', error);
          });
        });
      },

      async sendPasswordReset(email) {
        await authPost('/api/auth/password-reset', { email: email.trim(), locale });
      },

      async confirmPasswordReset(code, newPassword) {
        const { sdk, auth } = await loadFirebase();
        await sdk.confirmPasswordReset(auth, code, newPassword);
      },

      async verifyPasswordResetCode(code) {
        const { sdk, auth } = await loadFirebase();
        return sdk.verifyPasswordResetCode(auth, code);
      },

      async applyActionCode(code) {
        const { sdk, auth } = await loadFirebase();
        const info = await sdk.checkActionCode(auth, code);
        await sdk.applyActionCode(auth, code);
        await refreshUser().catch(() => {});
        return info.operation === sdk.ActionCodeOperation.RECOVER_EMAIL ? (info.data.email ?? null) : null;
      },

      async resendVerification() {
        await authPost('/api/auth/verify-email', { locale });
      },

      async updateDisplayName(displayName) {
        const { user: updated } = await authPost<{ user: AppUser }>('/api/auth/profile', { displayName });
        setUser(updated);
      },

      async deleteAccount(password) {
        if (!user) throw new AuthUnavailableError();
        const { sdk, auth } = await loadFirebase();
        let firebaseUser: FirebaseUser | null;
        if (password !== undefined) {
          if (!user.email) throw new AuthUnavailableError();
          firebaseUser = (await sdk.signInWithEmailAndPassword(auth, user.email, password)).user;
        } else {
          const provider = new sdk.GoogleAuthProvider();
          provider.setCustomParameters({ prompt: 'select_account' });
          firebaseUser = (await sdk.signInWithPopup(auth, provider)).user;
        }
        try {
          if (firebaseUser.uid !== user.uid) throw new AccountMismatchError();
          const idToken = await firebaseUser.getIdToken(true);
          await authPost('/api/auth/delete', { idToken });
          setUser(null);
        } finally {
          await sdk.signOut(auth).catch(() => {});
        }
      },

      async signOut() {
        try {
          await authPost('/api/auth/logout');
        } finally {
          setUser(null);
        }
      },
    };
  }, [user, loading, refreshUser, exchange, locale]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Current auth state and actions. Works outside the provider too (anonymous). */
export function useAuth(): AuthContextValue {
  return useContext(AuthContext) ?? ANONYMOUS;
}

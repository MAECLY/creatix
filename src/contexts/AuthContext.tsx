'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { AppUser } from '@/types/auth';

export type { AppUser };

/**
 * Single switch for every auth screen. While `false`, login / register /
 * reset-password render a disabled "coming soon" state instead of a working
 * form.
 * TODO(P3): flip to `true` once Firebase Auth is wired in.
 */
export const AUTH_ENABLED = false;

/** Thrown by the auth actions while no provider is wired in (pre-P3). */
export class AuthUnavailableError extends Error {
  constructor() {
    super('Authentication is not available yet');
    this.name = 'AuthUnavailableError';
  }
}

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
  signInWithGoogle: () => Promise<void>;
  signUpWithPassword: (input: SignUpInput) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  /** Completes a password reset from the emailed link (`oobCode`). */
  confirmPasswordReset: (code: string, newPassword: string) => Promise<void>;
}

const unavailable = async () => {
  throw new AuthUnavailableError();
};

/**
 * Anonymous, provider-less implementation.
 * TODO(P3): back these with Firebase Auth (`onIdTokenChanged`,
 * `signInWithEmailAndPassword`, `signInWithPopup(GoogleAuthProvider)`,
 * `createUserWithEmailAndPassword`, `sendPasswordResetEmail`,
 * `confirmPasswordReset`) and exchange the ID token for a session cookie.
 */
const ANONYMOUS: AuthContextValue = {
  user: null,
  loading: false,
  signOut: async () => {},
  signInWithPassword: unavailable,
  signInWithGoogle: unavailable,
  signUpWithPassword: unavailable,
  sendPasswordReset: unavailable,
  confirmPasswordReset: unavailable,
};

const AuthContext = createContext<AuthContextValue | null>(null);

/** Client auth seam. Until P3 the visitor is always anonymous. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const value = useMemo<AuthContextValue>(() => ANONYMOUS, []);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Current auth state and actions. Works outside the provider too (anonymous). */
export function useAuth(): AuthContextValue {
  return useContext(AuthContext) ?? ANONYMOUS;
}

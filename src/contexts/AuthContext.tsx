'use client';

import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import type { AppUser } from '@/types/auth';

export type { AppUser };

/**
 * Single switch for every auth screen. While `false`, login / register /
 * reset-password render a disabled "coming soon" state instead of a form.
 * TODO(P3): flip to `true` once Firebase Auth is wired in.
 */
export const AUTH_ENABLED = false;

export interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Client auth seam.
 * TODO(P3): subscribe to Firebase Auth (`onIdTokenChanged`), exchange the ID
 * token for a session cookie and expose the mapped `AppUser`. Until then the
 * visitor is always anonymous.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const signOut = useCallback(async () => {
    // TODO(P3): Firebase signOut + clear the session cookie.
  }, []);

  const value = useMemo<AuthContextValue>(() => ({ user: null, loading: false, signOut }), [signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

const ANONYMOUS: AuthContextValue = { user: null, loading: false, signOut: async () => {} };

/** Current auth state. Works outside the provider too (anonymous). */
export function useAuth(): AuthContextValue {
  return useContext(AuthContext) ?? ANONYMOUS;
}

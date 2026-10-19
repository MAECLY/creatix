/**
 * Provider-agnostic user shape shared by the server session seam
 * (`src/server/auth/session.ts`) and the client `useAuth()` hook.
 * P3 maps Firebase Auth users onto it.
 */
export interface AppUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  emailVerified: boolean;
  /**
   * Linked sign-in providers (`password`, `google.com`). Filled from the user
   * record when available (profile, `/api/auth/session`); otherwise the
   * provider used for the current session.
   */
  providerIds?: string[];
}

import { getApp, getApps, initializeApp, type FirebaseOptions } from 'firebase/app';
import {
  browserPopupRedirectResolver,
  browserSessionPersistence,
  connectAuthEmulator,
  inMemoryPersistence,
  initializeAuth,
  type Auth,
} from 'firebase/auth';

/**
 * Lazy Firebase web SDK (Auth only). Nothing is initialized until the first
 * auth action, so pages that never sign in do not pay for it.
 *
 * Persistence: `inMemoryPersistence`. The browser never stores Firebase
 * tokens; after each sign-in `AuthContext` exchanges the ID token for the
 * httpOnly `__session` cookie and signs the client SDK out (Firebase
 * "manage session cookies" guidance). The server cookie is the only session.
 *
 * Exception: the Google redirect fallback (popup blocked) must survive a full
 * page navigation, so when a redirect is pending the SDK is initialized with
 * `browserSessionPersistence` (tab-scoped) and signed out right after the
 * exchange.
 */

export const REDIRECT_PENDING_KEY = 'creatix:auth-redirect';

export function getFirebaseConfig(): FirebaseOptions | null {
  // Literal `process.env.NEXT_PUBLIC_*` reads so Next inlines them at build time.
  const config: FirebaseOptions = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  };
  return config.apiKey && config.authDomain && config.projectId ? config : null;
}

export function isFirebaseConfigured(): boolean {
  return getFirebaseConfig() !== null;
}

export function isRedirectPending(): boolean {
  try {
    return typeof window !== 'undefined' && window.sessionStorage.getItem(REDIRECT_PENDING_KEY) === '1';
  } catch {
    return false;
  }
}

export function setRedirectPending(pending: boolean) {
  try {
    if (pending) window.sessionStorage.setItem(REDIRECT_PENDING_KEY, '1');
    else window.sessionStorage.removeItem(REDIRECT_PENDING_KEY);
  } catch {
    // Storage blocked: the redirect fallback simply will not resume.
  }
}

let auth: Auth | null = null;

/** The shared Auth instance. Throws when the web config is missing. */
export function getFirebaseAuth(): Auth {
  if (auth) return auth;
  const config = getFirebaseConfig();
  if (!config) throw new Error('Firebase web config (NEXT_PUBLIC_FIREBASE_*) is missing');

  const app = getApps().length ? getApp() : initializeApp(config);
  auth = initializeAuth(app, {
    persistence: isRedirectPending() ? browserSessionPersistence : inMemoryPersistence,
    popupRedirectResolver: browserPopupRedirectResolver,
  });

  const emulatorHost = process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST;
  if (emulatorHost) {
    connectAuthEmulator(auth, `http://${emulatorHost}`, { disableWarnings: true });
  }
  return auth;
}

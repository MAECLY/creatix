/**
 * Environment checks for firebase-admin, with no SDK import, so callers can
 * decide whether to load firebase-admin at all (the data store factory, the
 * session seam). `admin.ts` re-exports everything here.
 */

export type Env = Record<string, string | undefined>;

export type AdminCredentialMode = 'emulator' | 'wif' | 'service-account';

export interface WifConfig {
  projectNumber: string;
  poolId: string;
  providerId: string;
  serviceAccountEmail: string;
}

export function getProjectId(env: Env = process.env): string | undefined {
  return env.FIREBASE_PROJECT_ID || env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || env.GCLOUD_PROJECT || undefined;
}

export function readWifConfig(env: Env = process.env): WifConfig | null {
  const projectNumber = env.GCP_PROJECT_NUMBER;
  const poolId = env.GCP_WORKLOAD_IDENTITY_POOL_ID;
  const providerId = env.GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID;
  const serviceAccountEmail = env.GCP_SERVICE_ACCOUNT_EMAIL;
  if (!projectNumber || !poolId || !providerId || !serviceAccountEmail) return null;
  return { projectNumber, poolId, providerId, serviceAccountEmail };
}

/** Which credential source `getAdminApp()` would use with this env. */
export function resolveCredentialMode(env: Env = process.env): AdminCredentialMode | null {
  if (env.FIREBASE_AUTH_EMULATOR_HOST || env.FIRESTORE_EMULATOR_HOST) return 'emulator';
  // On Vercel the OIDC token arrives per request (header) or as VERCEL_OIDC_TOKEN;
  // `getVercelOidcToken()` reads either, so the VERCEL marker is enough here.
  if ((env.VERCEL || env.VERCEL_OIDC_TOKEN) && readWifConfig(env)) return 'wif';
  if (env.FIREBASE_CLIENT_EMAIL && env.FIREBASE_PRIVATE_KEY) return 'service-account';
  return null;
}

/** True when `getAdminApp()` can initialize with the current env. */
export function isAdminConfigured(env: Env = process.env): boolean {
  return resolveCredentialMode(env) !== null && Boolean(getProjectId(env));
}

/**
 * True when Firestore can be used: the Firestore emulator is running, or real
 * credentials (WIF or a service account key) are configured. The Auth emulator
 * alone does not count, so auth-only emulator runs keep the in-memory stores.
 */
export function isFirestoreConfigured(env: Env = process.env): boolean {
  if (!getProjectId(env)) return false;
  if (env.FIRESTORE_EMULATOR_HOST) return true;
  const mode = resolveCredentialMode(env);
  return mode === 'wif' || mode === 'service-account';
}

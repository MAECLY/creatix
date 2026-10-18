import 'server-only';

import { cert, getApps, initializeApp, type App, type Credential } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { Firestore, getFirestore } from 'firebase-admin/firestore';
import { ExternalAccountClient, type BaseExternalAccountClient } from 'google-auth-library';
import { getVercelOidcToken } from '@vercel/oidc';
import { getProjectId, readWifConfig, resolveCredentialMode, type AdminCredentialMode, type Env, type WifConfig } from './env';

export {
  getProjectId,
  isAdminConfigured,
  isFirestoreConfigured,
  readWifConfig,
  resolveCredentialMode,
  type AdminCredentialMode,
  type WifConfig,
} from './env';

/**
 * firebase-admin, initialized once per server instance.
 *
 * Credential selection, first match wins:
 *   1. `FIREBASE_AUTH_EMULATOR_HOST` or `FIRESTORE_EMULATOR_HOST` set -> emulator,
 *      project id only (no credentials). firebase-admin reads both hosts itself.
 *   2. Running on Vercel with the four `GCP_*` WIF vars -> Workload Identity
 *      Federation: the Vercel OIDC token is exchanged at Google STS and the
 *      `GCP_SERVICE_ACCOUNT_EMAIL` service account is impersonated. No keys.
 *   3. `FIREBASE_CLIENT_EMAIL` + `FIREBASE_PRIVATE_KEY` -> service account key (fallback).
 *
 * Nothing runs at import time, so `next build` needs no credentials. Firestore
 * (`getAdminFirestore()`) reuses the same app and credential. All Firestore
 * access is server side through this module; client rules deny everything.
 */

const APP_NAME = 'creatix-admin';

/** Thrown when no credential source is configured for firebase-admin. */
export class AdminNotConfiguredError extends Error {
  constructor(message = 'firebase-admin is not configured (no emulator, WIF or service account env)') {
    super(message);
    this.name = 'AdminNotConfiguredError';
  }
}

export function wifAudience(config: WifConfig): string {
  return (
    `//iam.googleapis.com/projects/${config.projectNumber}/locations/global/` +
    `workloadIdentityPools/${config.poolId}/providers/${config.providerId}`
  );
}

/** External account client that trades the Vercel OIDC token for a Google access token. */
export function createWifClient(
  config: WifConfig,
  getSubjectToken: () => Promise<string> = () => getVercelOidcToken(),
): BaseExternalAccountClient {
  const client = ExternalAccountClient.fromJSON({
    type: 'external_account',
    audience: wifAudience(config),
    subject_token_type: 'urn:ietf:params:oauth:token-type:jwt',
    token_url: 'https://sts.googleapis.com/v1/token',
    service_account_impersonation_url:
      `https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/` +
      `${config.serviceAccountEmail}:generateAccessToken`,
    subject_token_supplier: { getSubjectToken },
  });
  if (!client) throw new AdminNotConfiguredError('Could not build the WIF external account client');
  return client;
}

/** Wraps a google-auth-library client as a firebase-admin `Credential`. */
export function credentialFromAuthClient(client: BaseExternalAccountClient, now: () => number = Date.now): Credential {
  return {
    async getAccessToken() {
      const { token } = await client.getAccessToken();
      if (!token) throw new Error('WIF token exchange returned no access token');
      const expiry = client.credentials.expiry_date;
      // firebase-admin refreshes a few minutes before `expires_in` runs out.
      const expiresIn = expiry ? Math.max(0, Math.floor((expiry - now()) / 1000)) : 3600;
      return { access_token: token, expires_in: expiresIn };
    },
  };
}

function buildCredential(mode: AdminCredentialMode, env: Env): Credential | undefined {
  switch (mode) {
    case 'emulator':
      return undefined;
    case 'wif':
      return credentialFromAuthClient(createWifClient(readWifConfig(env)!));
    case 'service-account':
      return cert({
        projectId: getProjectId(env),
        clientEmail: env.FIREBASE_CLIENT_EMAIL,
        // Vercel stores multi-line values with literal "\n".
        privateKey: env.FIREBASE_PRIVATE_KEY!.replace(/\\n/g, '\n'),
      });
  }
}

/** The shared firebase-admin app. Throws `AdminNotConfiguredError` when no source is configured. */
export function getAdminApp(env: Env = process.env): App {
  const existing = getApps().find((app) => app.name === APP_NAME);
  if (existing) return existing;

  const mode = resolveCredentialMode(env);
  if (!mode) throw new AdminNotConfiguredError();

  const projectId = getProjectId(env);
  if (!projectId) throw new AdminNotConfiguredError('FIREBASE_PROJECT_ID is not set');

  const credential = buildCredential(mode, env);
  return initializeApp(credential ? { projectId, credential } : { projectId }, APP_NAME);
}

export function getAdminAuth(env: Env = process.env): Auth {
  return getAuth(getAdminApp(env));
}

let firestore: Firestore | null = null;

/**
 * The shared Firestore instance (default database). `ignoreUndefinedProperties`
 * lets optional fields be passed as `undefined` instead of being stripped by hand.
 *
 * With WIF, firebase-admin's `getFirestore()` refuses custom credentials (it
 * only accepts a service account key or application default credentials), so
 * the Firestore client is built directly with the WIF external account client
 * as its `authClient`. The emulator and service account modes go through
 * `getFirestore(getAdminApp())`.
 */
export function getAdminFirestore(env: Env = process.env): Firestore {
  if (firestore) return firestore;

  if (resolveCredentialMode(env) === 'wif') {
    const projectId = getProjectId(env);
    if (!projectId) throw new AdminNotConfiguredError('FIREBASE_PROJECT_ID is not set');
    firestore = new Firestore({
      projectId,
      authClient: createWifClient(readWifConfig(env)!),
      ignoreUndefinedProperties: true,
    });
    return firestore;
  }
  const db = getFirestore(getAdminApp(env));
  try {
    db.settings({ ignoreUndefinedProperties: true });
  } catch {
    // Already configured: a dev-server reload re-imports this module but
    // firebase-admin keeps the same Firestore instance.
  }
  firestore = db;
  return db;
}

import 'server-only';

import { cert, getApps, initializeApp, type App, type Credential } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { ExternalAccountClient, type BaseExternalAccountClient } from 'google-auth-library';
import { getVercelOidcToken } from '@vercel/oidc';

/**
 * firebase-admin, initialized once per server instance.
 *
 * Credential selection, first match wins:
 *   1. `FIREBASE_AUTH_EMULATOR_HOST` set  -> emulator, project id only (no credentials).
 *   2. Running on Vercel with the four `GCP_*` WIF vars -> Workload Identity
 *      Federation: the Vercel OIDC token is exchanged at Google STS and the
 *      `GCP_SERVICE_ACCOUNT_EMAIL` service account is impersonated. No keys.
 *   3. `FIREBASE_CLIENT_EMAIL` + `FIREBASE_PRIVATE_KEY` -> service account key (fallback).
 *
 * Nothing runs at import time, so `next build` needs no credentials. P4 reuses
 * this module for Firestore (`getFirestore(getAdminApp())`).
 */

const APP_NAME = 'creatix-admin';

export type AdminCredentialMode = 'emulator' | 'wif' | 'service-account';

/** Thrown when no credential source is configured for firebase-admin. */
export class AdminNotConfiguredError extends Error {
  constructor(message = 'firebase-admin is not configured (no emulator, WIF or service account env)') {
    super(message);
    this.name = 'AdminNotConfiguredError';
  }
}

type Env = Record<string, string | undefined>;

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
  if (env.FIREBASE_AUTH_EMULATOR_HOST) return 'emulator';
  // On Vercel the OIDC token arrives per request (header) or as VERCEL_OIDC_TOKEN;
  // `getVercelOidcToken()` reads either, so the VERCEL marker is enough here.
  if ((env.VERCEL || env.VERCEL_OIDC_TOKEN) && readWifConfig(env)) return 'wif';
  if (env.FIREBASE_CLIENT_EMAIL && env.FIREBASE_PRIVATE_KEY) return 'service-account';
  return null;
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

/** True when `getAdminApp()` can initialize with the current env. */
export function isAdminConfigured(env: Env = process.env): boolean {
  return resolveCredentialMode(env) !== null && Boolean(getProjectId(env));
}

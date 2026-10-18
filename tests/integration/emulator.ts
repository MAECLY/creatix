/**
 * Helpers for the Firebase Auth emulator REST API (no real project involved).
 * https://firebase.google.com/docs/reference/rest/auth and the emulator-only
 * `/emulator/v1` endpoints.
 */

export const PROJECT_ID = 'demo-creatix';

export function emulatorHost(): string {
  const host = process.env.FIREBASE_AUTH_EMULATOR_HOST;
  if (!host) throw new Error('FIREBASE_AUTH_EMULATOR_HOST is not set: run through `npm run test:integration`');
  return host;
}

const base = () => `http://${emulatorHost()}`;

async function toolkit<T>(method: string, body: unknown): Promise<T> {
  const res = await fetch(`${base()}/identitytoolkit.googleapis.com/v1/accounts:${method}?key=fake-api-key`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = (await res.json()) as T & { error?: { message: string } };
  if (!res.ok) throw new Error(`${method} failed: ${data.error?.message ?? res.status}`);
  return data;
}

export async function signUp(email: string, password: string, displayName?: string) {
  const user = await toolkit<{ idToken: string; localId: string }>('signUp', { email, password, returnSecureToken: true });
  if (displayName) await toolkit('update', { idToken: user.idToken, displayName, returnSecureToken: true });
  return signIn(email, password);
}

export function signIn(email: string, password: string) {
  return toolkit<{ idToken: string; localId: string }>('signInWithPassword', { email, password, returnSecureToken: true });
}

export function applyOobCode(oobCode: string) {
  return toolkit<{ email: string; emailVerified?: boolean }>('update', { oobCode });
}

export interface OobCode {
  email: string;
  requestType: 'VERIFY_EMAIL' | 'PASSWORD_RESET' | string;
  oobCode: string;
  oobLink: string;
}

export async function listOobCodes(): Promise<OobCode[]> {
  const res = await fetch(`${base()}/emulator/v1/projects/${PROJECT_ID}/oobCodes`);
  const data = (await res.json()) as { oobCodes?: OobCode[] };
  return data.oobCodes ?? [];
}

export async function clearAccounts() {
  await fetch(`${base()}/emulator/v1/projects/${PROJECT_ID}/accounts`, { method: 'DELETE' });
}

export function firestoreHost(): string {
  const host = process.env.FIRESTORE_EMULATOR_HOST;
  if (!host) throw new Error('FIRESTORE_EMULATOR_HOST is not set: run through `npm run test:integration`');
  return host;
}

/** Deletes every document in the Firestore emulator (emulator-only endpoint). */
export async function clearFirestore() {
  const res = await fetch(`http://${firestoreHost()}/emulator/v1/projects/${PROJECT_ID}/databases/(default)/documents`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error(`clearFirestore failed: ${res.status}`);
}

export const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let counter = 0;
export function uniqueEmail(prefix = 'user') {
  counter += 1;
  return `${prefix}.${Date.now()}.${counter}@example.com`;
}

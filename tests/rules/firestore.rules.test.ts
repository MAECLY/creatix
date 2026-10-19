import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, it } from 'vitest';
import {
  assertFails,
  initializeTestEnvironment,
  type RulesTestContext,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  addDoc,
  collection,
  collectionGroup,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  type Firestore,
} from 'firebase/firestore';

/**
 * Proves that firestore.rules deny every client read and write, for
 * anonymous visitors and for signed-in users (including on their own
 * `users/{uid}` paths). The app only reaches Firestore through firebase-admin
 * on the server, which these rules do not apply to.
 */

const PROJECT_ID = 'demo-creatix-rules';
const OWNER = 'alice';

let env: RulesTestEnvironment;

/** Every document path the app writes, plus an unknown one. */
const DOCS = [
  'channelHandleCache/mrbeast',
  'usage/analysis_ip_0123456789abcdef0123456789abcdef_20261018',
  `users/${OWNER}`,
  `users/${OWNER}/history/UCabc`,
  'feedback/fb1',
  `reports/${OWNER}`,
  `reports/${OWNER}/channels/UCabc`,
  'somethingElse/x',
];

const COLLECTIONS = ['channelHandleCache', 'usage', 'users', `users/${OWNER}/history`, 'feedback', 'reports', `reports/${OWNER}/channels`, 'somethingElse'];

beforeAll(async () => {
  const host = process.env.FIRESTORE_EMULATOR_HOST;
  if (!host) throw new Error('FIRESTORE_EMULATOR_HOST is not set: run through `npm run test:rules`');
  const [hostname, port] = host.split(':');
  env = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: { host: hostname, port: Number(port), rules: readFileSync('firestore.rules', 'utf8') },
  });
  await env.clearFirestore();
  // Seed every path so reads target documents that exist.
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore() as unknown as Firestore;
    for (const path of DOCS) await setDoc(doc(db, path), { seeded: true, uid: OWNER });
  });
});

afterAll(async () => {
  await env?.clearFirestore();
  await env?.cleanup();
});

const contexts: Array<[string, () => RulesTestContext]> = [
  ['anonymous visitor', () => env.unauthenticatedContext()],
  ['signed-in owner', () => env.authenticatedContext(OWNER, { email: 'alice@example.com', email_verified: true })],
  ['another signed-in user', () => env.authenticatedContext('mallory')],
];

describe.each(contexts)('%s', (_label, makeContext) => {
  const db = () => makeContext().firestore() as unknown as Firestore;

  it.each(DOCS)('cannot get %s', async (path) => {
    await assertFails(getDoc(doc(db(), path)));
  });

  it.each(DOCS)('cannot create or overwrite %s', async (path) => {
    await assertFails(setDoc(doc(db(), path), { injected: true }));
  });

  it.each(DOCS)('cannot update %s', async (path) => {
    await assertFails(updateDoc(doc(db(), path), { injected: true }));
  });

  it.each(DOCS)('cannot delete %s', async (path) => {
    await assertFails(deleteDoc(doc(db(), path)));
  });

  it.each(COLLECTIONS)('cannot list or add to %s', async (path) => {
    await assertFails(getDocs(collection(db(), path)));
    await assertFails(addDoc(collection(db(), path), { injected: true }));
  });

  it.each(['history', 'channels'])('cannot run collection group queries on %s', async (group) => {
    await assertFails(getDocs(collectionGroup(db(), group)));
  });
});

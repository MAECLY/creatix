/**
 * Data seams. Routes import from here, never from a storage SDK directly.
 *
 * Backend selection (`resolveDataBackend`), first match wins:
 *   1. `DATA_BACKEND=memory|firestore` forces one (tests, debugging).
 *   2. Firestore when it is usable: `FIRESTORE_EMULATOR_HOST` is set, or real
 *      firebase-admin credentials exist (Vercel WIF or a service account key).
 *   3. Memory otherwise (local development without credentials, unit tests,
 *      the auth-only emulator runs). Memory stores are per process: limits and
 *      history are not shared between server instances.
 *
 * The backend is chosen on the first call and the Firestore module is loaded
 * lazily, so importing this file (and `next build`) needs no credentials.
 */
import { isFirestoreConfigured, type Env } from '@/server/firebase/env';
import { createMemoryAccountDataStore, type AccountDataStore } from './account';
import { createMemoryFeedbackStore, type FeedbackStore } from './feedback';
import { createMemoryHandleCache, type HandleCacheStore } from './handleCache';
import { createMemoryHistoryStore, type HistoryStore } from './history';
import { createMemoryUsageStore, type UsageStore } from './usage';

export { isCacheableHandle, normalizeHandle } from './handleCache';
export type { HandleCacheEntry, HandleCacheStore } from './handleCache';
export type { UsageBucket, UsageResult, UsageStore, UsageSubject } from './usage';
export type { HistoryStore } from './history';
export type { FeedbackInput, FeedbackRecord, FeedbackStore } from './feedback';
export type { AccountDataStore } from './account';

export type DataBackend = 'firestore' | 'memory';

export interface DataStores {
  handleCache: HandleCacheStore;
  usage: UsageStore;
  history: HistoryStore;
  feedback: FeedbackStore;
  account: AccountDataStore;
}

export function resolveDataBackend(env: Env = process.env): DataBackend {
  const forced = env.DATA_BACKEND;
  if (forced === 'memory' || forced === 'firestore') return forced;
  return isFirestoreConfigured(env) ? 'firestore' : 'memory';
}

export function createMemoryStores(): DataStores {
  const history = createMemoryHistoryStore();
  const feedback = createMemoryFeedbackStore();
  return {
    handleCache: createMemoryHandleCache(),
    usage: createMemoryUsageStore(),
    history,
    feedback,
    account: createMemoryAccountDataStore(history, feedback),
  };
}

let stores: Promise<DataStores> | null = null;
let backend: DataBackend | null = null;

function getStores(): Promise<DataStores> {
  if (!stores) {
    backend = resolveDataBackend();
    stores =
      backend === 'firestore'
        ? import('./firestore').then((m) => m.createFirestoreStores())
        : Promise.resolve(createMemoryStores());
    // A failed Firestore init (bad credentials) is retried on the next call.
    stores.catch(() => {
      stores = null;
    });
  }
  return stores;
}

/** The backend picked on first use (`null` before any data call). */
export function getDataBackend(): DataBackend | null {
  return backend;
}

/** Test hook: use these stores (or reset the selection with `null`). */
export function __setDataStores(next: DataStores | null) {
  stores = next ? Promise.resolve(next) : null;
  backend = next ? 'memory' : null;
}

/** An object implementing `T` whose methods forward to the selected backend. */
function delegate<K extends keyof DataStores>(key: K, methods: Array<keyof DataStores[K]>): DataStores[K] {
  const target = {} as Record<string, (...args: unknown[]) => Promise<unknown>>;
  for (const method of methods) {
    target[method as string] = async (...args: unknown[]) => {
      const store = (await getStores())[key] as unknown as Record<string, (...a: unknown[]) => Promise<unknown>>;
      return store[method as string](...args);
    };
  }
  return target as unknown as DataStores[K];
}

export const handleCache = delegate('handleCache', ['get', 'set']);
export const usage = delegate('usage', ['checkAndIncrement', 'release']);
export const history = delegate('history', ['list', 'upsert', 'toggleBookmark', 'delete', 'clear']);
export const feedback = delegate('feedback', ['create', 'deleteByUser']);
export const accountData = delegate('account', ['deleteUserData']);

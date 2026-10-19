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
 * On Vercel, memory is never picked implicitly: if Firestore is not usable
 * (WIF or `FIREBASE_PROJECT_ID` missing or wrong) every data call fails
 * closed with `DataBackendMisconfiguredError` and the error is logged once,
 * instead of silently running per-instance limits (Resend guard, password
 * reset cap, per-IP limits) and losing history. `DATA_BACKEND=memory` opts
 * in explicitly.
 *
 * The backend is chosen on the first call and the Firestore module is loaded
 * lazily, so importing this file (and `next build`) needs no credentials.
 */
import { isFirestoreConfigured, type Env } from '@/server/firebase/env';
import { createMemoryAccountDataStore, type AccountDataStore } from './account';
import { createMemoryFeedbackStore, type FeedbackStore } from './feedback';
import { createMemoryHandleCache, type HandleCacheStore } from './handleCache';
import { createMemoryHistoryStore, type HistoryStore } from './history';
import { createMemoryMaintenanceStore, type MaintenanceStore } from './maintenance';
import { createMemoryReportsStore, type ReportsStore } from './reports';
import { createMemoryUsageStore, type UsageStore } from './usage';

export { isCacheableHandle, normalizeHandle } from './handleCache';
export type { HandleCacheEntry, HandleCacheStore } from './handleCache';
export type { UsageBucket, UsageResult, UsageStore, UsageSubject } from './usage';
export type { HistoryStore } from './history';
export type { FeedbackInput, FeedbackRecord, FeedbackStore } from './feedback';
export type { AccountDataStore } from './account';
export type { ReportLocale, ReportSubscription, ReportsStore } from './reports';
export type { ExpiringCollection, MaintenanceStore } from './maintenance';

export type DataBackend = 'firestore' | 'memory';

export interface DataStores {
  handleCache: HandleCacheStore;
  usage: UsageStore;
  history: HistoryStore;
  feedback: FeedbackStore;
  reports: ReportsStore;
  maintenance: MaintenanceStore;
  account: AccountDataStore;
}

export function resolveDataBackend(env: Env = process.env): DataBackend {
  const forced = env.DATA_BACKEND;
  if (forced === 'memory' || forced === 'firestore') return forced;
  return isFirestoreConfigured(env) ? 'firestore' : 'memory';
}

/** Thrown on Vercel when only the per-instance memory stores would be available. */
export class DataBackendMisconfiguredError extends Error {
  constructor() {
    super('Firestore is not configured on Vercel; refusing per-instance memory stores');
    this.name = 'DataBackendMisconfiguredError';
  }
}

/**
 * True when `backend` is the memory fallback on Vercel without an explicit
 * `DATA_BACKEND=memory`, i.e. a missing or broken Firestore configuration.
 */
export function isImplicitMemoryOnVercel(backend: DataBackend, env: Env = process.env): boolean {
  return backend === 'memory' && Boolean(env.VERCEL) && env.DATA_BACKEND !== 'memory';
}

export function createMemoryStores(): DataStores {
  const history = createMemoryHistoryStore();
  const feedback = createMemoryFeedbackStore();
  const reports = createMemoryReportsStore();
  return {
    handleCache: createMemoryHandleCache(),
    usage: createMemoryUsageStore(),
    history,
    feedback,
    reports,
    maintenance: createMemoryMaintenanceStore(),
    account: createMemoryAccountDataStore(history, feedback, reports),
  };
}

let stores: Promise<DataStores> | null = null;
let backend: DataBackend | null = null;
let misconfigurationLogged = false;

function getStores(): Promise<DataStores> {
  if (!stores) {
    const resolved = resolveDataBackend();
    if (isImplicitMemoryOnVercel(resolved)) {
      if (!misconfigurationLogged) {
        misconfigurationLogged = true;
        console.error(
          '[data] Firestore is not configured on Vercel (check FIREBASE_PROJECT_ID and the GCP_* WIF variables); ' +
            'data calls fail closed instead of using per-instance memory stores',
        );
      }
      // Not cached: the env is checked again on the next call.
      return Promise.reject(new DataBackendMisconfiguredError());
    }
    backend = resolved;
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
export const usage = delegate('usage', ['checkAndIncrement', 'release', 'peek']);
export const history = delegate('history', ['list', 'upsert', 'toggleBookmark', 'delete', 'clear']);
export const feedback = delegate('feedback', ['create', 'deleteByUser']);
export const reports = delegate('reports', [
  'list',
  'add',
  'update',
  'remove',
  'listDue',
  'claim',
  'markSent',
  'reschedule',
  'findByTokenHash',
  'removeByTokenHash',
  'clearStaleSnapshots',
  'clear',
]);
export const maintenance = delegate('maintenance', ['deleteExpired']);
export const accountData = delegate('account', ['deleteUserData']);

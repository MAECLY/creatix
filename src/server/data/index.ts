/**
 * Data seams. Routes import from here, never from a storage SDK directly.
 * Every export is currently an in-memory implementation (TODO(P4): Firestore).
 */
export { handleCache, normalizeHandle } from './handleCache';
export type { HandleCacheEntry, HandleCacheStore } from './handleCache';
export { usage } from './usage';
export type { UsageBucket, UsageResult, UsageStore, UsageSubject } from './usage';
export { history } from './history';
export type { HistoryStore } from './history';
export { feedback } from './feedback';
export type { FeedbackInput, FeedbackRecord, FeedbackStore, FeedbackRateLimit } from './feedback';

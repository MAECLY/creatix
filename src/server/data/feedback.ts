import { FEEDBACK_DAILY_LIMIT, FEEDBACK_HOURLY_LIMIT } from '@/config/limits';

/**
 * User feedback / feature requests. P4 backs this with the Firestore
 * `feedback` collection (write-only from the server).
 */

export interface FeedbackInput {
  /** Rate-limit subject: the uid when signed in, otherwise the client IP. */
  subject: string;
  uid: string | null;
  email: string | null;
  featureCategory: string;
  desiredFeatures: string;
  channelGoals: string;
  channelUrl: string | null;
  additionalContext: string | null;
  source: string;
  locale: string;
}

export interface FeedbackRecord extends FeedbackInput {
  id: string;
  status: 'new' | 'reviewed' | 'planned' | 'done';
  createdAt: string;
}

export type FeedbackRateLimit =
  | { allowed: true; remainingToday: number }
  | { allowed: false; reason: 'hourly_limit'; retryAfterMinutes: number }
  | { allowed: false; reason: 'daily_limit'; retryAfterHours: number };

export interface FeedbackStore {
  checkRateLimit(subject: string): Promise<FeedbackRateLimit>;
  create(input: FeedbackInput): Promise<FeedbackRecord>;
  /** Newest first. */
  listByUser(uid: string, limit?: number): Promise<FeedbackRecord[]>;
}

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

/**
 * Pure rolling-window rate limit over the subject's previous submissions.
 * Exported so the Firestore implementation (P4) reuses the same rules.
 */
export function evaluateFeedbackRateLimit(
  timestamps: number[],
  nowMs: number,
  limits: { hourly: number; daily: number } = { hourly: FEEDBACK_HOURLY_LIMIT, daily: FEEDBACK_DAILY_LIMIT },
): FeedbackRateLimit {
  const lastDay = timestamps.filter((t) => nowMs - t < DAY_MS).sort((a, b) => a - b);
  const lastHour = lastDay.filter((t) => nowMs - t < HOUR_MS);

  if (lastDay.length >= limits.daily) {
    const freesAt = lastDay[lastDay.length - limits.daily] + DAY_MS;
    return { allowed: false, reason: 'daily_limit', retryAfterHours: Math.max(1, Math.ceil((freesAt - nowMs) / HOUR_MS)) };
  }
  if (lastHour.length >= limits.hourly) {
    const freesAt = lastHour[lastHour.length - limits.hourly] + HOUR_MS;
    return { allowed: false, reason: 'hourly_limit', retryAfterMinutes: Math.max(1, Math.ceil((freesAt - nowMs) / 60000)) };
  }
  return { allowed: true, remainingToday: limits.daily - lastDay.length };
}

/**
 * TODO(P4): replace with the Firestore implementation. Process-local and lost
 * on every cold start; local development only.
 */
export function createMemoryFeedbackStore(now: () => Date = () => new Date()): FeedbackStore {
  const records: FeedbackRecord[] = [];
  let seq = 0;

  return {
    async checkRateLimit(subject) {
      const nowMs = now().getTime();
      const timestamps = records.filter((r) => r.subject === subject).map((r) => Date.parse(r.createdAt));
      return evaluateFeedbackRateLimit(timestamps, nowMs);
    },

    async create(input) {
      seq += 1;
      const record: FeedbackRecord = {
        ...input,
        id: `fb_${seq}`,
        status: 'new',
        createdAt: now().toISOString(),
      };
      records.push(record);
      return record;
    },

    async listByUser(uid, limit = 10) {
      return records
        .filter((r) => r.uid === uid)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, limit);
    },
  };
}

export const feedback: FeedbackStore = createMemoryFeedbackStore();

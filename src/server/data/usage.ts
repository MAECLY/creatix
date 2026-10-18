/**
 * Daily usage counters (rate limiting).
 *
 * Anonymous visitors are counted by IP, signed-in users by uid. Each subject
 * has one counter per bucket per UTC day, so the SSE analyzer and the
 * quota-heavy JSON endpoints are limited independently. P4 backs this with a
 * Firestore transaction on the `usage` collection.
 */

export type UsageSubject =
  | { kind: 'ip'; id: string }
  | { kind: 'uid'; id: string }
  /** SHA-256 of a normalized email address (never the address itself). */
  | { kind: 'email'; id: string }
  /** One counter for the whole deployment, e.g. the Resend daily quota. */
  | { kind: 'global'; id: string };

/**
 * `analysis`: full channel analyses through the SSE `/api/youtube` route.
 * `api`: JSON endpoints that can call `search.list` (100 units) or fan out
 * into many calls (related channels, comments analysis, compare, channel).
 * The auth buckets protect the Resend quota and stop email flooding.
 */
export type UsageBucket =
  | 'analysis'
  | 'api'
  /** Password reset emails (per IP and per email hash). */
  | 'passwordReset'
  /** Verification emails (per uid). */
  | 'verifyEmail'
  /** Every email sent through Resend (global guard for the free plan). */
  | 'email';

export interface UsageResult {
  allowed: boolean;
  /** Count after this call (unchanged when the call was rejected). */
  count: number;
  limit: number;
  remaining: number;
}

export interface UsageStore {
  /**
   * Atomically checks the subject's counter for today and, when it is below
   * `limit`, increments it. A rejected call does not increment.
   */
  checkAndIncrement(subject: UsageSubject, limit: number, bucket?: UsageBucket): Promise<UsageResult>;
  /**
   * Gives back one unit counted by `checkAndIncrement` (never below zero).
   * Routes call it when the request failed (upstream error, unknown channel)
   * so failures do not use up the visitor's daily allowance.
   */
  release(subject: UsageSubject, bucket?: UsageBucket): Promise<void>;
}

/** UTC day bucket, e.g. `2026-10-18`. */
export function usageDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function usageKey(subject: UsageSubject, date: Date, bucket: UsageBucket = 'analysis'): string {
  return `${usageDay(date)}:${bucket}:${subject.kind}:${subject.id}`;
}

/**
 * TODO(P4): replace with the Firestore implementation. Process-local, so on
 * Vercel each lambda instance keeps its own counters; local development only.
 */
export function createMemoryUsageStore(now: () => Date = () => new Date()): UsageStore {
  const counters = new Map<string, number>();

  return {
    async checkAndIncrement(subject, limit, bucket = 'analysis') {
      const today = now();
      const key = usageKey(subject, today, bucket);
      const current = counters.get(key) ?? 0;

      if (current >= limit) {
        return { allowed: false, count: current, limit, remaining: 0 };
      }

      // Drop counters from previous days so the map does not grow forever.
      const prefix = `${usageDay(today)}:`;
      for (const existing of counters.keys()) {
        if (!existing.startsWith(prefix)) counters.delete(existing);
      }

      const count = current + 1;
      counters.set(key, count);
      return { allowed: true, count, limit, remaining: Math.max(0, limit - count) };
    },

    async release(subject, bucket = 'analysis') {
      const key = usageKey(subject, now(), bucket);
      const current = counters.get(key) ?? 0;
      if (current <= 1) counters.delete(key);
      else counters.set(key, current - 1);
    },
  };
}

export const usage: UsageStore = createMemoryUsageStore();

import { createHmac } from 'node:crypto';
import { resolveCredentialMode } from '@/server/firebase/env';

/**
 * Daily usage counters (rate limiting).
 *
 * Anonymous visitors are counted by IP, signed-in users by uid. Each subject
 * has one counter per bucket per UTC day (per UTC hour for the hourly
 * buckets), so the SSE analyzer and the quota-heavy JSON endpoints are
 * limited independently.
 *
 * Backed by Firestore (`usage/{bucket}_{kind}_{hash}_{period}`, see
 * `./firestore/usage.ts`) when it is configured, in memory otherwise. Subject
 * ids are HMAC-SHA256 hashed with `USAGE_HASH_SECRET` before they reach a
 * document id, so raw IPs, uids or email hashes are never stored.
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
  /** Password reset emails (per IP and per email hash; one global cap on real sends). */
  | 'passwordReset'
  /** Verification emails (per uid). */
  | 'verifyEmail'
  /** Every email sent through Resend (global guard for the free plan). */
  | 'email'
  /** Low-value emails (feedback notifications): a sub-cap inside `email`. */
  | 'emailNotification'
  /** Scheduled report emails: a sub-cap inside `email`. */
  | 'emailReport'
  /** Every email sent through Resend, per UTC month (monthly guard for the free plan). */
  | 'emailMonth'
  /** Feedback submissions per subject per UTC day. */
  | 'feedback'
  /** Feedback submissions per subject per UTC hour. */
  | 'feedbackHour';

/** Buckets counted per UTC hour instead of per UTC day. */
const HOURLY_BUCKETS: ReadonlySet<UsageBucket> = new Set<UsageBucket>(['feedbackHour']);

/** Buckets counted per UTC month instead of per UTC day. */
const MONTHLY_BUCKETS: ReadonlySet<UsageBucket> = new Set<UsageBucket>(['emailMonth']);

export interface UsageResult {
  allowed: boolean;
  /** Count after this call (unchanged when the call was rejected). */
  count: number;
  limit: number;
  remaining: number;
}

export interface UsageStore {
  /**
   * Atomically checks the subject's counter for the current period and, when
   * it is below `limit`, increments it. A rejected call does not increment.
   */
  checkAndIncrement(subject: UsageSubject, limit: number, bucket?: UsageBucket): Promise<UsageResult>;
  /**
   * Gives back one unit counted by `checkAndIncrement` (never below zero).
   * Routes call it when the request failed (upstream error, unknown channel)
   * so failures do not use up the visitor's daily allowance.
   */
  release(subject: UsageSubject, bucket?: UsageBucket): Promise<void>;
  /** Current count of the subject's counter for this period, without changing it. */
  peek(subject: UsageSubject, bucket?: UsageBucket): Promise<number>;
}

/** UTC day, e.g. `2026-10-18`. */
export function usageDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Counter period: `yyyymmdd`, `yyyymmddHH` for hourly buckets, `yyyymm` for monthly ones (UTC). */
export function usagePeriod(date: Date, bucket: UsageBucket = 'analysis'): string {
  const iso = date.toISOString();
  const day = iso.slice(0, 10).replace(/-/g, '');
  if (MONTHLY_BUCKETS.has(bucket)) return day.slice(0, 6);
  return HOURLY_BUCKETS.has(bucket) ? `${day}${iso.slice(11, 13)}` : day;
}

/** Key of an in-memory counter (process-local, never persisted). */
export function usageKey(subject: UsageSubject, date: Date, bucket: UsageBucket = 'analysis'): string {
  return `${usagePeriod(date, bucket)}:${bucket}:${subject.kind}:${subject.id}`;
}

type Env = Record<string, string | undefined>;

const DEV_HASH_SECRET = 'creatix-dev-usage-salt';

/** Thrown when counters would reach a real Firestore without `USAGE_HASH_SECRET`. */
export class UsageHashSecretMissingError extends Error {
  constructor() {
    super('USAGE_HASH_SECRET is not set');
    this.name = 'UsageHashSecretMissingError';
  }
}

/**
 * Server salt for subject hashes. The fixed, published dev value is only
 * accepted for the Firestore emulator and for local runs without real
 * credentials. On Vercel, or whenever real credentials (WIF or a service
 * account key, e.g. a self-hosted `next start`) can reach a real database,
 * `USAGE_HASH_SECRET` is required: an HMAC keyed with a public constant would
 * let anyone brute-force the IPs behind the counter ids.
 */
export function getUsageHashSecret(env: Env = process.env): string {
  const secret = env.USAGE_HASH_SECRET;
  if (secret) return secret;
  if (env.FIRESTORE_EMULATOR_HOST) return DEV_HASH_SECRET;
  const mode = resolveCredentialMode(env);
  if (env.VERCEL || mode === 'wif' || mode === 'service-account') throw new UsageHashSecretMissingError();
  return DEV_HASH_SECRET;
}

/** HMAC-SHA256 of the subject (first 32 hex chars). Global keys stay readable. */
export function usageSubjectHash(subject: UsageSubject, secret: string): string {
  if (subject.kind === 'global') return subject.id.replace(/[^A-Za-z0-9-]/g, '-').slice(0, 64);
  return createHmac('sha256', secret).update(`${subject.kind}:${subject.id}`).digest('hex').slice(0, 32);
}

/** Firestore document id: `{bucket}_{kind}_{hash}_{period}`. */
export function usageDocId(subject: UsageSubject, date: Date, bucket: UsageBucket, secret: string): string {
  return `${bucket}_${subject.kind}_${usageSubjectHash(subject, secret)}_${usagePeriod(date, bucket)}`;
}

/**
 * Counters expire two days after they are written (`expiresAt`, deleted by
 * the cleanup cron since Spark has no TTL policies). Monthly counters live
 * for 62 days, so they always outlast their month.
 */
export const USAGE_TTL_MS = 2 * 24 * 60 * 60 * 1000;
export const USAGE_MONTHLY_TTL_MS = 62 * 24 * 60 * 60 * 1000;

export function usageTtlMs(bucket: UsageBucket): number {
  return MONTHLY_BUCKETS.has(bucket) ? USAGE_MONTHLY_TTL_MS : USAGE_TTL_MS;
}

/**
 * Process-local implementation for unit tests and local development without
 * Firestore. Each server instance keeps its own counters, so the factory
 * never picks it when Firestore is configured.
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

      // Drop counters from previous days (months for monthly buckets) so the map does not grow forever.
      const prefix = usagePeriod(today, 'analysis');
      const monthPrefix = `${usagePeriod(today, 'emailMonth')}:`;
      for (const existing of counters.keys()) {
        if (!existing.startsWith(prefix) && !existing.startsWith(monthPrefix)) counters.delete(existing);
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

    async peek(subject, bucket = 'analysis') {
      return counters.get(usageKey(subject, now(), bucket)) ?? 0;
    },
  };
}

/**
 * Daily usage counters (rate limiting).
 *
 * Anonymous visitors are counted by IP, signed-in users by uid. P4 backs this
 * with a Firestore transaction on the `usage` collection.
 */

export type UsageSubject = { kind: 'ip'; id: string } | { kind: 'uid'; id: string };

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
  checkAndIncrement(subject: UsageSubject, limit: number): Promise<UsageResult>;
}

/** UTC day bucket, e.g. `2026-10-18`. */
export function usageDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function usageKey(subject: UsageSubject, date: Date): string {
  return `${usageDay(date)}:${subject.kind}:${subject.id}`;
}

/**
 * TODO(P4): replace with the Firestore implementation. Process-local, so on
 * Vercel each lambda instance keeps its own counters; local development only.
 */
export function createMemoryUsageStore(now: () => Date = () => new Date()): UsageStore {
  const counters = new Map<string, number>();

  return {
    async checkAndIncrement(subject, limit) {
      const today = now();
      const key = usageKey(subject, today);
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
  };
}

export const usage: UsageStore = createMemoryUsageStore();

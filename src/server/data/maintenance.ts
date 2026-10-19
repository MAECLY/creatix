/**
 * Periodic cleanup of expired documents (`/api/cron/cleanup`). Firestore TTL
 * policies need billing, which the Spark plan does not have, so the daily
 * cron deletes what TTL would have:
 *
 * - `usage` counters whose `expiresAt` has passed (2 days, 62 for monthly ones)
 * - `channelHandleCache` entries whose `expiresAt` has passed (30 days)
 *
 * Deletes run in batches of at most `batchSize` (500, the Firestore maximum)
 * and at most `maxBatches` per collection per run, so one run stays bounded;
 * whatever is left is picked up the next day.
 */

export type ExpiringCollection = 'usage' | 'channelHandleCache';

export interface MaintenanceStore {
  /** Deletes documents of `target` with `expiresAt < now`; returns how many were deleted. */
  deleteExpired(target: ExpiringCollection, now: Date, batchSize: number, maxBatches: number): Promise<number>;
}

/** Memory stores drop their own expired entries on access: nothing to do. */
export function createMemoryMaintenanceStore(): MaintenanceStore {
  return {
    async deleteExpired() {
      return 0;
    },
  };
}

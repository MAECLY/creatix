import { CLEANUP_BATCH_SIZE, CLEANUP_MAX_BATCHES } from '@/config/limits';
import { maintenance, reports } from '@/server/data';
import { staleSnapshotCutoff } from '@/server/data/reports';

/**
 * The daily cleanup job behind `/api/cron/cleanup`. Replaces Firestore TTL
 * policies (not available on Spark):
 *
 * - `usage` counters past `expiresAt`
 * - `channelHandleCache` entries past `expiresAt` (30 days)
 * - report snapshots captured more than 30 days ago (YouTube API policy)
 *
 * Each step deletes at most `CLEANUP_MAX_BATCHES` x `CLEANUP_BATCH_SIZE`
 * documents; one failing step does not stop the others.
 */

export interface CleanupSummary {
  usage: number;
  channelHandleCache: number;
  snapshots: number;
  errors: string[];
}

export async function runCleanup(now: Date = new Date()): Promise<CleanupSummary> {
  const summary: CleanupSummary = { usage: 0, channelHandleCache: 0, snapshots: 0, errors: [] };

  const step = async (name: string, run: () => Promise<number>, assign: (count: number) => void) => {
    try {
      assign(await run());
    } catch (error) {
      console.error(`[cleanup] ${name} failed:`, error instanceof Error ? error.message : error);
      summary.errors.push(name);
    }
  };

  await step(
    'usage',
    () => maintenance.deleteExpired('usage', now, CLEANUP_BATCH_SIZE, CLEANUP_MAX_BATCHES),
    (n) => (summary.usage = n),
  );
  await step(
    'channelHandleCache',
    () => maintenance.deleteExpired('channelHandleCache', now, CLEANUP_BATCH_SIZE, CLEANUP_MAX_BATCHES),
    (n) => (summary.channelHandleCache = n),
  );
  await step(
    'snapshots',
    () => reports.clearStaleSnapshots(staleSnapshotCutoff(now), CLEANUP_BATCH_SIZE, CLEANUP_MAX_BATCHES),
    (n) => (summary.snapshots = n),
  );

  return summary;
}

import { YOUTUBE_DATA_RETENTION_MS } from '@/config/limits';

/**
 * The single previous snapshot kept per report subscription, used only to
 * show "since the last report" deltas.
 *
 * YouTube API Services policy: statistics of a channel obtained through the
 * API must not be stored for more than 30 days. So:
 *
 * - each subscription keeps at most ONE snapshot (subscribers, views, videos
 *   and when it was captured), overwritten on every send;
 * - a snapshot older than `YOUTUBE_DATA_RETENTION_DAYS` (30) is never used:
 *   the report shows current values only (common for monthly reports, whose
 *   previous snapshot is often 30-31 days old);
 * - the daily cleanup cron clears snapshots older than 30 days, so none
 *   outlives the window even when reports stop being sent.
 */

export interface ChannelStats {
  /** `null` when the channel hides its subscriber count. */
  subscriberCount: number | null;
  viewCount: number;
  videoCount: number;
}

export interface ChannelSnapshot extends ChannelStats {
  /** ISO timestamp. */
  capturedAt: string;
}

export interface StatDeltas {
  subscriberCount: number | null;
  viewCount: number;
  videoCount: number;
}

/** True when the snapshot can still be used (and kept): at most 30 days old. */
export function isSnapshotUsable(
  snapshot: ChannelSnapshot | null | undefined,
  now: Date,
  retentionMs: number = YOUTUBE_DATA_RETENTION_MS,
): snapshot is ChannelSnapshot {
  if (!snapshot) return false;
  const captured = Date.parse(snapshot.capturedAt);
  if (Number.isNaN(captured)) return false;
  const age = now.getTime() - captured;
  return age >= 0 && age <= retentionMs;
}

/** Deltas against the previous snapshot, or `null` when it is missing or too old. */
export function computeDeltas(
  current: ChannelStats,
  previous: ChannelSnapshot | null | undefined,
  now: Date,
  retentionMs: number = YOUTUBE_DATA_RETENTION_MS,
): StatDeltas | null {
  if (!isSnapshotUsable(previous, now, retentionMs)) return null;
  return {
    subscriberCount:
      current.subscriberCount !== null && previous.subscriberCount !== null
        ? current.subscriberCount - previous.subscriberCount
        : null,
    viewCount: current.viewCount - previous.viewCount,
    videoCount: current.videoCount - previous.videoCount,
  };
}

export function toSnapshot(stats: ChannelStats, capturedAt: Date): ChannelSnapshot {
  return { ...stats, capturedAt: capturedAt.toISOString() };
}

import { REPORTS_MAX_SUBSCRIPTIONS, YOUTUBE_DATA_RETENTION_MS } from '@/config/limits';
import type { ReportFrequency } from '@/server/reports/schedule';
import type { ChannelSnapshot } from '@/server/reports/snapshot';
import { pushTokenHash } from '@/server/reports/tokens';

/**
 * Scheduled email report subscriptions.
 *
 * Firestore: `reports/{uid}/channels/{channelId}` (`./firestore/reports.ts`),
 * at most `REPORTS_MAX_SUBSCRIPTIONS` (3) per user. `reports/{uid}` itself
 * only carries `updatedAt`; account deletion removes it recursively.
 *
 * Each subscription keeps the channel identity, the schedule, the locale of
 * the emails, the hashes of the latest unsubscribe tokens (never the tokens)
 * and at most ONE previous statistics snapshot, used for deltas and never
 * older than 30 days (see `src/server/reports/snapshot.ts`).
 */

export type ReportLocale = 'es' | 'en';

export interface ReportSubscription {
  uid: string;
  channelId: string;
  title: string;
  frequency: ReportFrequency;
  locale: ReportLocale;
  /** ISO timestamps. */
  nextSendAt: string;
  lastSentAt: string | null;
  createdAt: string;
  snapshot: ChannelSnapshot | null;
}

export interface NewReportSubscription {
  channelId: string;
  title: string;
  frequency: ReportFrequency;
  locale: ReportLocale;
  nextSendAt: Date;
}

export type AddReportResult =
  | { ok: true; subscription: ReportSubscription }
  | { ok: false; error: 'limit_reached' | 'already_subscribed' };

export interface ReportsStore {
  /** The user's subscriptions, oldest first. */
  list(uid: string): Promise<ReportSubscription[]>;
  /** Atomically enforces `max` subscriptions per user and one per channel. */
  add(uid: string, input: NewReportSubscription, max?: number): Promise<AddReportResult>;
  /**
   * Changes the frequency (and the locale when given); `null` when it does not
   * exist. `nextSendAt` gets the current subscription (read in the same
   * transaction) and returns the new next send, or `null` to keep it.
   */
  update(
    uid: string,
    channelId: string,
    patch: {
      frequency: ReportFrequency;
      locale?: ReportLocale;
      nextSendAt?: (current: ReportSubscription) => Date | null;
    },
  ): Promise<ReportSubscription | null>;
  remove(uid: string, channelId: string): Promise<boolean>;
  /** Subscriptions with `nextSendAt <= now`, oldest due first, across every user. */
  listDue(now: Date, limit: number): Promise<ReportSubscription[]>;
  /**
   * Takes one due subscription for sending: only when `nextSendAt` still
   * equals `expectedNextSendAt`, moves it to `leaseUntil` and records the
   * hash of the token the email will carry. `false` when another run took it,
   * or it changed or was removed meanwhile.
   */
  claim(uid: string, channelId: string, expectedNextSendAt: string, leaseUntil: Date, tokenHash: string): Promise<boolean>;
  /**
   * After a sent report: overwrites the single snapshot, refreshes the channel
   * title (API data, kept fresh within 30 days) and schedules the next one.
   */
  markSent(
    uid: string,
    channelId: string,
    update: { lastSentAt: Date; nextSendAt: Date; snapshot: ChannelSnapshot | null; title?: string },
  ): Promise<void>;
  /**
   * Moves `nextSendAt` (deferred or skipped); no-op when it was removed.
   * `title`, when given, replaces the stored channel title (30-day rule).
   */
  reschedule(uid: string, channelId: string, nextSendAt: Date, title?: string): Promise<void>;
  /** The subscription whose recent unsubscribe tokens include this hash. */
  findByTokenHash(hash: string): Promise<ReportSubscription | null>;
  /** Deletes the subscription carrying this token hash; `false` when none does. */
  removeByTokenHash(hash: string): Promise<boolean>;
  /** Clears snapshots captured before `cutoff`; returns how many were cleared. */
  clearStaleSnapshots(cutoff: Date, batchSize: number, maxBatches: number): Promise<number>;
  /** Every subscription of the user (account deletion). */
  clear(uid: string): Promise<void>;
}

export function isValidChannelId(id: string): boolean {
  return /^[A-Za-z0-9_-]{1,64}$/.test(id);
}

interface MemoryRecord extends ReportSubscription {
  tokenHashes: string[];
}

function toPublic({ tokenHashes: _tokenHashes, ...subscription }: MemoryRecord): ReportSubscription {
  return { ...subscription, snapshot: subscription.snapshot ? { ...subscription.snapshot } : null };
}

/** Process-local implementation for unit tests and local development without Firestore. */
export function createMemoryReportsStore(now: () => Date = () => new Date()): ReportsStore {
  const byUser = new Map<string, Map<string, MemoryRecord>>();

  const bucket = (uid: string) => {
    let entries = byUser.get(uid);
    if (!entries) {
      entries = new Map();
      byUser.set(uid, entries);
    }
    return entries;
  };
  const all = () => [...byUser.values()].flatMap((m) => [...m.values()]);
  const byHash = (hash: string) => all().find((r) => r.tokenHashes.includes(hash)) ?? null;

  return {
    async list(uid) {
      return [...(byUser.get(uid)?.values() ?? [])]
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
        .map(toPublic);
    },

    async add(uid, input, max = REPORTS_MAX_SUBSCRIPTIONS) {
      const entries = bucket(uid);
      if (entries.has(input.channelId)) return { ok: false, error: 'already_subscribed' };
      if (entries.size >= max) return { ok: false, error: 'limit_reached' };
      const record: MemoryRecord = {
        uid,
        channelId: input.channelId,
        title: input.title,
        frequency: input.frequency,
        locale: input.locale,
        nextSendAt: input.nextSendAt.toISOString(),
        lastSentAt: null,
        createdAt: now().toISOString(),
        snapshot: null,
        tokenHashes: [],
      };
      entries.set(input.channelId, record);
      return { ok: true, subscription: toPublic(record) };
    },

    async update(uid, channelId, patch) {
      const record = byUser.get(uid)?.get(channelId);
      if (!record) return null;
      const nextSendAt = patch.nextSendAt?.(toPublic(record)) ?? null;
      record.frequency = patch.frequency;
      if (patch.locale) record.locale = patch.locale;
      if (nextSendAt) record.nextSendAt = nextSendAt.toISOString();
      return toPublic(record);
    },

    async remove(uid, channelId) {
      return byUser.get(uid)?.delete(channelId) ?? false;
    },

    async listDue(at, limit) {
      const cutoff = at.toISOString();
      return all()
        .filter((r) => r.nextSendAt <= cutoff)
        .sort((a, b) => a.nextSendAt.localeCompare(b.nextSendAt))
        .slice(0, limit)
        .map(toPublic);
    },

    async claim(uid, channelId, expectedNextSendAt, leaseUntil, tokenHash) {
      const record = byUser.get(uid)?.get(channelId);
      if (!record || record.nextSendAt !== expectedNextSendAt) return false;
      record.nextSendAt = leaseUntil.toISOString();
      record.tokenHashes = pushTokenHash(record.tokenHashes, tokenHash);
      return true;
    },

    async markSent(uid, channelId, update) {
      const record = byUser.get(uid)?.get(channelId);
      if (!record) return;
      if (update.title) record.title = update.title;
      record.lastSentAt = update.lastSentAt.toISOString();
      record.nextSendAt = update.nextSendAt.toISOString();
      record.snapshot = update.snapshot ? { ...update.snapshot } : null;
    },

    async reschedule(uid, channelId, nextSendAt, title) {
      const record = byUser.get(uid)?.get(channelId);
      if (!record) return;
      record.nextSendAt = nextSendAt.toISOString();
      if (title) record.title = title;
    },

    async findByTokenHash(hash) {
      const record = byHash(hash);
      return record ? toPublic(record) : null;
    },

    async removeByTokenHash(hash) {
      const record = byHash(hash);
      if (!record) return false;
      return byUser.get(record.uid)?.delete(record.channelId) ?? false;
    },

    async clearStaleSnapshots(cutoff, batchSize, maxBatches) {
      let cleared = 0;
      for (const record of all()) {
        if (cleared >= batchSize * maxBatches) break;
        if (record.snapshot && Date.parse(record.snapshot.capturedAt) < cutoff.getTime()) {
          record.snapshot = null;
          cleared += 1;
        }
      }
      return cleared;
    },

    async clear(uid) {
      byUser.delete(uid);
    },
  };
}

/** Snapshots captured before this instant are past the YouTube retention window. */
export function staleSnapshotCutoff(now: Date, retentionMs: number = YOUTUBE_DATA_RETENTION_MS): Date {
  return new Date(now.getTime() - retentionMs);
}

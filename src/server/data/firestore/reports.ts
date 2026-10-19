import { Timestamp, type DocumentSnapshot, type Firestore } from 'firebase-admin/firestore';
import { REPORTS_MAX_SUBSCRIPTIONS } from '@/config/limits';
import { isReportFrequency } from '@/server/reports/schedule';
import type { ChannelSnapshot } from '@/server/reports/snapshot';
import { pushTokenHash } from '@/server/reports/tokens';
import type { ReportLocale, ReportSubscription, ReportsStore } from '../reports';
import { REPORTS_COLLECTION } from './account';

/** Subcollection of `reports/{uid}`; also the collection group the cron queries. */
export const REPORT_CHANNELS_SUBCOLLECTION = 'channels';

/**
 * `reports/{uid}/channels/{channelId}`:
 * `{ channelId, title, frequency, locale, nextSendAt, lastSentAt, createdAt,
 *    snapshot: { subscriberCount, viewCount, videoCount, capturedAt } | null,
 *    unsubscribeTokenHashes: string[] }`.
 *
 * The cron and the unsubscribe route query the `channels` collection group
 * (`nextSendAt`, `unsubscribeTokenHashes` array-contains, `snapshot.capturedAt`);
 * the indexes are declared in `firestore.indexes.json` (field overrides).
 */
export function createFirestoreReportsStore(db: Firestore, now: () => Date = () => new Date()): ReportsStore {
  const userDoc = (uid: string) => db.collection(REPORTS_COLLECTION).doc(uid);
  const channels = (uid: string) => userDoc(uid).collection(REPORT_CHANNELS_SUBCOLLECTION);
  const group = () => db.collectionGroup(REPORT_CHANNELS_SUBCOLLECTION);

  const iso = (value: unknown): string | null => (value instanceof Timestamp ? value.toDate().toISOString() : null);

  function toSnapshot(value: unknown): ChannelSnapshot | null {
    if (!value || typeof value !== 'object') return null;
    const v = value as Record<string, unknown>;
    const capturedAt = iso(v.capturedAt);
    if (!capturedAt || typeof v.viewCount !== 'number' || typeof v.videoCount !== 'number') return null;
    return {
      subscriberCount: typeof v.subscriberCount === 'number' ? v.subscriberCount : null,
      viewCount: v.viewCount,
      videoCount: v.videoCount,
      capturedAt,
    };
  }

  function toSubscription(doc: DocumentSnapshot): ReportSubscription | null {
    const uid = doc.ref.parent.parent?.id;
    const data = doc.data();
    if (!uid || !data) return null;
    const frequency = data.frequency;
    const nextSendAt = iso(data.nextSendAt);
    if (!isReportFrequency(frequency) || !nextSendAt) return null;
    return {
      uid,
      channelId: doc.id,
      title: typeof data.title === 'string' ? data.title : doc.id,
      frequency,
      locale: (data.locale === 'en' ? 'en' : 'es') as ReportLocale,
      nextSendAt,
      lastSentAt: iso(data.lastSentAt),
      createdAt: iso(data.createdAt) ?? nextSendAt,
      snapshot: toSnapshot(data.snapshot),
    };
  }

  const snapshotData = (snapshot: ChannelSnapshot | null) =>
    snapshot
      ? {
          subscriberCount: snapshot.subscriberCount,
          viewCount: snapshot.viewCount,
          videoCount: snapshot.videoCount,
          capturedAt: Timestamp.fromDate(new Date(snapshot.capturedAt)),
        }
      : null;

  async function findDocByHash(hash: string) {
    const result = await group().where('unsubscribeTokenHashes', 'array-contains', hash).limit(1).get();
    return result.docs[0] ?? null;
  }

  return {
    async list(uid) {
      const result = await channels(uid).orderBy('createdAt', 'asc').get();
      return result.docs.map(toSubscription).filter((s): s is ReportSubscription => s !== null);
    },

    async add(uid, input, max = REPORTS_MAX_SUBSCRIPTIONS) {
      const at = now();
      const ref = channels(uid).doc(input.channelId);
      return db.runTransaction(async (tx) => {
        const existing = await tx.get(channels(uid));
        if (existing.docs.some((d) => d.id === input.channelId)) {
          return { ok: false, error: 'already_subscribed' } as const;
        }
        if (existing.size >= max) return { ok: false, error: 'limit_reached' } as const;
        tx.set(userDoc(uid), { updatedAt: Timestamp.fromDate(at) }, { merge: true });
        tx.set(ref, {
          channelId: input.channelId,
          title: input.title,
          frequency: input.frequency,
          locale: input.locale,
          nextSendAt: Timestamp.fromDate(input.nextSendAt),
          lastSentAt: null,
          createdAt: Timestamp.fromDate(at),
          snapshot: null,
          unsubscribeTokenHashes: [],
        });
        return {
          ok: true,
          subscription: {
            uid,
            channelId: input.channelId,
            title: input.title,
            frequency: input.frequency,
            locale: input.locale,
            nextSendAt: input.nextSendAt.toISOString(),
            lastSentAt: null,
            createdAt: at.toISOString(),
            snapshot: null,
          },
        } as const;
      });
    },

    async update(uid, channelId, patch) {
      const ref = channels(uid).doc(channelId);
      return db.runTransaction(async (tx) => {
        const doc = await tx.get(ref);
        if (!doc.exists) return null;
        const current = toSubscription(doc);
        if (!current) return null;
        const nextSendAt = patch.nextSendAt?.(current) ?? null;
        tx.update(ref, {
          frequency: patch.frequency,
          ...(patch.locale ? { locale: patch.locale } : {}),
          ...(nextSendAt ? { nextSendAt: Timestamp.fromDate(nextSendAt) } : {}),
        });
        return {
          ...current,
          frequency: patch.frequency,
          locale: patch.locale ?? current.locale,
          nextSendAt: nextSendAt ? nextSendAt.toISOString() : current.nextSendAt,
        };
      });
    },

    async remove(uid, channelId) {
      const ref = channels(uid).doc(channelId);
      const doc = await ref.get();
      if (!doc.exists) return false;
      await ref.delete();
      return true;
    },

    async listDue(at, limit) {
      const result = await group()
        .where('nextSendAt', '<=', Timestamp.fromDate(at))
        .orderBy('nextSendAt', 'asc')
        .limit(limit)
        .get();
      return result.docs.map(toSubscription).filter((s): s is ReportSubscription => s !== null);
    },

    async claim(uid, channelId, expectedNextSendAt, leaseUntil, tokenHash) {
      const ref = channels(uid).doc(channelId);
      return db.runTransaction(async (tx) => {
        const doc = await tx.get(ref);
        if (!doc.exists || iso(doc.get('nextSendAt')) !== expectedNextSendAt) return false;
        const hashes = doc.get('unsubscribeTokenHashes');
        tx.update(ref, {
          nextSendAt: Timestamp.fromDate(leaseUntil),
          unsubscribeTokenHashes: pushTokenHash(Array.isArray(hashes) ? hashes : [], tokenHash),
        });
        return true;
      });
    },

    async markSent(uid, channelId, update) {
      const ref = channels(uid).doc(channelId);
      await ref
        .update({
          lastSentAt: Timestamp.fromDate(update.lastSentAt),
          nextSendAt: Timestamp.fromDate(update.nextSendAt),
          snapshot: snapshotData(update.snapshot),
          ...(update.title ? { title: update.title } : {}),
        })
        .catch((error: { code?: number }) => {
          // 5 = NOT_FOUND: unsubscribed while the email was being sent.
          if (error?.code !== 5) throw error;
        });
    },

    async reschedule(uid, channelId, nextSendAt, title) {
      await channels(uid)
        .doc(channelId)
        .update({ nextSendAt: Timestamp.fromDate(nextSendAt), ...(title ? { title } : {}) })
        .catch((error: { code?: number }) => {
          if (error?.code !== 5) throw error;
        });
    },

    async findByTokenHash(hash) {
      const doc = await findDocByHash(hash);
      return doc ? toSubscription(doc) : null;
    },

    async removeByTokenHash(hash) {
      const doc = await findDocByHash(hash);
      if (!doc) return false;
      await doc.ref.delete();
      return true;
    },

    async clearStaleSnapshots(cutoff, batchSize, maxBatches) {
      let cleared = 0;
      for (let i = 0; i < maxBatches; i++) {
        const result = await group()
          .where('snapshot.capturedAt', '<', Timestamp.fromDate(cutoff))
          .limit(batchSize)
          .get();
        if (result.empty) break;
        const batch = db.batch();
        for (const doc of result.docs) batch.update(doc.ref, { snapshot: null });
        await batch.commit();
        cleared += result.size;
        if (result.size < batchSize) break;
      }
      return cleared;
    },

    async clear(uid) {
      await db.recursiveDelete(userDoc(uid));
    },
  };
}

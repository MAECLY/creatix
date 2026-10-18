import { FieldValue, Timestamp, type Firestore } from 'firebase-admin/firestore';
import { USAGE_TTL_MS, usageDocId, type UsageStore } from '../usage';

export const USAGE_COLLECTION = 'usage';

/**
 * `usage/{bucket}_{kind}_{hash}_{period}`: `{ count, expiresAt }`.
 *
 * `checkAndIncrement` runs in a transaction (one read, at most one write), so
 * concurrent requests on different instances cannot both take the last unit.
 * The subject is HMAC-hashed with `USAGE_HASH_SECRET` (`getSecret`), so raw IPs
 * never reach Firestore. A TTL policy on `expiresAt` deletes old counters.
 */
export function createFirestoreUsageStore(
  db: Firestore,
  getSecret: () => string,
  now: () => Date = () => new Date(),
): UsageStore {
  const collection = db.collection(USAGE_COLLECTION);

  const countOf = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : 0);

  return {
    async checkAndIncrement(subject, limit, bucket = 'analysis') {
      const at = now();
      const ref = collection.doc(usageDocId(subject, at, bucket, getSecret()));

      return db.runTransaction(async (tx) => {
        const snapshot = await tx.get(ref);
        const current = countOf(snapshot.get('count'));
        if (current >= limit) return { allowed: false, count: current, limit, remaining: 0 };

        tx.set(
          ref,
          { count: FieldValue.increment(1), expiresAt: Timestamp.fromMillis(at.getTime() + USAGE_TTL_MS) },
          { merge: true },
        );
        const count = current + 1;
        return { allowed: true, count, limit, remaining: Math.max(0, limit - count) };
      });
    },

    async release(subject, bucket = 'analysis') {
      const ref = collection.doc(usageDocId(subject, now(), bucket, getSecret()));
      await db.runTransaction(async (tx) => {
        const snapshot = await tx.get(ref);
        if (!snapshot.exists || countOf(snapshot.get('count')) <= 0) return;
        tx.update(ref, { count: FieldValue.increment(-1) });
      });
    },
  };
}

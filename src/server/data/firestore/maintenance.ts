import { Timestamp, type Firestore } from 'firebase-admin/firestore';
import type { MaintenanceStore } from '../maintenance';

/**
 * Deletes expired documents in batches (`expiresAt < now`, single-field index
 * created automatically by Firestore). Replaces TTL policies, which need
 * billing (not available on Spark).
 */
export function createFirestoreMaintenanceStore(db: Firestore): MaintenanceStore {
  return {
    async deleteExpired(target, now, batchSize, maxBatches) {
      const cutoff = Timestamp.fromDate(now);
      let deleted = 0;
      for (let i = 0; i < maxBatches; i++) {
        const result = await db.collection(target).where('expiresAt', '<', cutoff).limit(batchSize).get();
        if (result.empty) break;
        const batch = db.batch();
        for (const doc of result.docs) batch.delete(doc.ref);
        await batch.commit();
        deleted += result.size;
        if (result.size < batchSize) break;
      }
      return deleted;
    },
  };
}

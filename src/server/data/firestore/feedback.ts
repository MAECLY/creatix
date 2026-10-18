import { Timestamp, type Firestore } from 'firebase-admin/firestore';
import type { FeedbackStore } from '../feedback';

export const FEEDBACK_COLLECTION = 'feedback';

/**
 * `feedback/{autoId}`: `{ category, message, goals, channelUrl?, context?,
 * email?, uid?, locale, source, status, createdAt }`. Write-only from the
 * server; nobody reads it through the app (the admin uses the console).
 */
export function createFirestoreFeedbackStore(db: Firestore, now: () => Date = () => new Date()): FeedbackStore {
  const collection = db.collection(FEEDBACK_COLLECTION);

  return {
    async create(input) {
      const createdAt = now();
      const ref = collection.doc();
      await ref.set({
        category: input.category,
        message: input.message,
        goals: input.goals,
        channelUrl: input.channelUrl ?? undefined,
        context: input.context ?? undefined,
        email: input.email ?? undefined,
        uid: input.uid ?? undefined,
        locale: input.locale,
        source: input.source,
        status: 'new',
        createdAt: Timestamp.fromDate(createdAt),
      });
      return { ...input, id: ref.id, status: 'new', createdAt: createdAt.toISOString() };
    },

    async deleteByUser(uid) {
      let deleted = 0;
      // Single-field equality: served by the automatic index, no composite needed.
      for (;;) {
        const page = await collection.where('uid', '==', uid).select().limit(400).get();
        if (page.empty) return deleted;
        const batch = db.batch();
        for (const doc of page.docs) batch.delete(doc.ref);
        await batch.commit();
        deleted += page.size;
        if (page.size < 400) return deleted;
      }
    },
  };
}

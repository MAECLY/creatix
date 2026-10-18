import type { Firestore } from 'firebase-admin/firestore';
import type { AccountDataStore } from '../account';
import type { FeedbackStore } from '../feedback';
import { USERS_COLLECTION } from './history';

/** Report subscriptions (P5) live at `reports/{uid}`; deleted here already. */
export const REPORTS_COLLECTION = 'reports';

/**
 * Deletes `users/{uid}` with every subcollection (history), `reports/{uid}`
 * with its subcollections, and the user's feedback records. `recursiveDelete`
 * also removes subcollections of documents that do not exist themselves.
 */
export function createFirestoreAccountDataStore(db: Firestore, feedback: FeedbackStore): AccountDataStore {
  return {
    async deleteUserData(uid) {
      await db.recursiveDelete(db.collection(USERS_COLLECTION).doc(uid));
      await db.recursiveDelete(db.collection(REPORTS_COLLECTION).doc(uid));
      await feedback.deleteByUser(uid);
    },
  };
}

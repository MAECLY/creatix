import type { FeedbackStore } from './feedback';
import type { HistoryStore } from './history';
import type { ReportsStore } from './reports';

/**
 * Everything stored about one user, removed when the account is deleted.
 * `deleteUserData` throws when anything could not be deleted, so the delete
 * route can stop before removing the Firebase user and the user can retry.
 */
export interface AccountDataStore {
  deleteUserData(uid: string): Promise<void>;
}

/** Memory backend: history, report subscriptions and feedback are all there is. */
export function createMemoryAccountDataStore(
  history: HistoryStore,
  feedback: FeedbackStore,
  reports?: ReportsStore,
): AccountDataStore {
  return {
    async deleteUserData(uid) {
      await history.clear(uid);
      await reports?.clear(uid);
      await feedback.deleteByUser(uid);
    },
  };
}

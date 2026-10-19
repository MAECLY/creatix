import { getAdminFirestore } from '@/server/firebase/admin';
import { getUsageHashSecret } from '../usage';
import { createFirestoreAccountDataStore } from './account';
import { createFirestoreFeedbackStore } from './feedback';
import { createFirestoreHandleCache } from './handleCache';
import { createFirestoreHistoryStore } from './history';
import { createFirestoreMaintenanceStore } from './maintenance';
import { createFirestoreReportsStore } from './reports';
import { createFirestoreUsageStore } from './usage';

export { createFirestoreAccountDataStore, REPORTS_COLLECTION } from './account';
export { createFirestoreFeedbackStore, FEEDBACK_COLLECTION } from './feedback';
export { createFirestoreHandleCache, HANDLE_CACHE_COLLECTION } from './handleCache';
export { createFirestoreHistoryStore, HISTORY_SUBCOLLECTION, USERS_COLLECTION } from './history';
export { createFirestoreMaintenanceStore } from './maintenance';
export { createFirestoreReportsStore, REPORT_CHANNELS_SUBCOLLECTION } from './reports';
export { createFirestoreUsageStore, USAGE_COLLECTION } from './usage';

/** Every store, on the shared firebase-admin Firestore instance. Loaded lazily by the factory. */
export function createFirestoreStores() {
  const db = getAdminFirestore();
  const feedback = createFirestoreFeedbackStore(db);
  return {
    handleCache: createFirestoreHandleCache(db),
    usage: createFirestoreUsageStore(db, () => getUsageHashSecret()),
    history: createFirestoreHistoryStore(db),
    feedback,
    reports: createFirestoreReportsStore(db),
    maintenance: createFirestoreMaintenanceStore(db),
    account: createFirestoreAccountDataStore(db, feedback),
  };
}

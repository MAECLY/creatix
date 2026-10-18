/**
 * User feedback / feature requests. Backed by the Firestore `feedback`
 * collection (`./firestore/feedback.ts`, write-only from the server; the
 * admin reads it in the Firebase console) when it is configured, in memory
 * otherwise.
 *
 * Rate limiting is not part of this store: `POST /api/feedback` counts
 * submissions in the `feedback` / `feedbackHour` usage buckets, so no raw IP
 * is ever written next to a feedback record.
 */

export interface FeedbackInput {
  category: string;
  /** What the user would like to see (required). */
  message: string;
  /** The user's channel goals (required by the form). */
  goals: string;
  channelUrl: string | null;
  context: string | null;
  /** Set only when the user is signed in. */
  uid: string | null;
  email: string | null;
  locale: 'es' | 'en';
  source: string;
}

export interface FeedbackRecord extends FeedbackInput {
  id: string;
  status: 'new' | 'reviewed' | 'planned' | 'done';
  createdAt: string;
}

export interface FeedbackStore {
  create(input: FeedbackInput): Promise<FeedbackRecord>;
  /** Deletes every record written by `uid` (account deletion). Returns how many. */
  deleteByUser(uid: string): Promise<number>;
}

/** Process-local implementation for unit tests and local development without Firestore. */
export function createMemoryFeedbackStore(now: () => Date = () => new Date()): FeedbackStore & {
  /** Test helper: every stored record, oldest first. */
  all(): FeedbackRecord[];
} {
  let records: FeedbackRecord[] = [];
  let seq = 0;

  return {
    async create(input) {
      seq += 1;
      const record: FeedbackRecord = { ...input, id: `fb_${seq}`, status: 'new', createdAt: now().toISOString() };
      records.push(record);
      return record;
    },

    async deleteByUser(uid) {
      const before = records.length;
      records = records.filter((r) => r.uid !== uid);
      return before - records.length;
    },

    all() {
      return [...records];
    },
  };
}

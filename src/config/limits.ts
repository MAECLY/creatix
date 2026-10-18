/**
 * Usage limits for the free relaunch.
 *
 * Every tool is free for everyone. These limits only exist to protect the
 * shared YouTube Data API quota (10,000 units/day), so they are generous and
 * live in one place. The `usage` data seam enforces them.
 */

/** Daily channel analyses (SSE analyzer) per anonymous visitor, keyed by IP. */
export const ANONYMOUS_DAILY_ANALYSIS_LIMIT = 5;

/** Daily channel analyses per signed-in user, keyed by uid. */
export const AUTHENTICATED_DAILY_ANALYSIS_LIMIT = 25;

/**
 * Daily requests per anonymous visitor (IP) to the quota-heavy JSON endpoints
 * (related channels, comments analysis, compare, channel lookup). Shared by
 * all of them; a compare of 5 channels uses 5.
 */
export const ANONYMOUS_DAILY_API_LIMIT = 20;

/** Same as `ANONYMOUS_DAILY_API_LIMIT`, per signed-in user (uid). */
export const AUTHENTICATED_DAILY_API_LIMIT = 60;

/**
 * Days we may keep YouTube API data about third-party channels (YouTube API
 * Services policy: refresh or delete after 30 days). Handle cache entries
 * older than this are misses; history never stores channel statistics.
 */
export const YOUTUBE_DATA_RETENTION_DAYS = 30;

export const YOUTUBE_DATA_RETENTION_MS = YOUTUBE_DATA_RETENTION_DAYS * 24 * 60 * 60 * 1000;

/** Feedback submissions allowed per subject (uid or IP) in a rolling hour. */
export const FEEDBACK_HOURLY_LIMIT = 3;

/** Feedback submissions allowed per subject (uid or IP) in a rolling day. */
export const FEEDBACK_DAILY_LIMIT = 10;

/** Maximum entries kept in a user's search history (bookmarks are never trimmed). */
export const HISTORY_MAX_ENTRIES = 100;

/** Entries returned by one history list (newest first): bounds Firestore reads per page view. */
export const HISTORY_LIST_LIMIT = 50;

/**
 * Bookmarks returned by one history list on top of the newest entries, however
 * old they are, so a saved channel never drops out of the Saved tab or the
 * compare sidebar.
 */
export const HISTORY_BOOKMARK_LIST_LIMIT = 100;

/** Channels that can be compared side by side. */
export const COMPARE_MAX_CHANNELS = 5;

/** Videos fetched per channel by the compare tool (same for everyone). */
export const COMPARE_MAX_VIDEOS = 50;

/** Password reset emails requested per client IP per UTC day. */
export const PASSWORD_RESET_DAILY_LIMIT_PER_IP = 5;

/** Password reset emails per email address per UTC day (counted whether or not the account exists). */
export const PASSWORD_RESET_DAILY_LIMIT_PER_EMAIL = 3;

/** Password reset requests accepted per UTC day across the whole deployment. */
export const PASSWORD_RESET_GLOBAL_DAILY_LIMIT = 40;

/** Verification emails a signed-in user can request per UTC day. */
export const VERIFY_EMAIL_DAILY_LIMIT_PER_UID = 5;

/** Resend free plan: 100 emails per day. */
export const RESEND_DAILY_QUOTA = 100;

/**
 * Emails we allow ourselves per UTC day, below the Resend quota so a burst
 * never gets the account throttled. Checked before every send.
 */
export const EMAIL_DAILY_SEND_LIMIT = 90;

/**
 * Low-value emails (feedback notifications to the admin) allowed per UTC day.
 * They count against `EMAIL_DAILY_SEND_LIMIT` too, so auth emails always keep
 * at least `EMAIL_DAILY_SEND_LIMIT - EMAIL_NOTIFICATION_DAILY_LIMIT` (70) a day.
 */
export const EMAIL_NOTIFICATION_DAILY_LIMIT = 20;

export function getDailyAnalysisLimit(isAuthenticated: boolean): number {
  return isAuthenticated ? AUTHENTICATED_DAILY_ANALYSIS_LIMIT : ANONYMOUS_DAILY_ANALYSIS_LIMIT;
}

export function getDailyApiLimit(isAuthenticated: boolean): number {
  return isAuthenticated ? AUTHENTICATED_DAILY_API_LIMIT : ANONYMOUS_DAILY_API_LIMIT;
}
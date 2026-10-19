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

/**
 * Account lookups (`generatePasswordResetLink`) allowed per UTC day across the
 * whole deployment, checked before the lookup: a hard bound on Firebase Auth
 * calls made for addresses that may not exist (they never reach the send cap
 * above). It is a last-resort backstop, not the main control: the per-IP
 * limit (IPv6 grouped by /64) and the per-address limit stop floods first.
 * Once reached it also skips lookups for real accounts, so it is set far
 * above real use: filling it takes 400 distinct networks (5 each) in one day.
 */
export const PASSWORD_RESET_LOOKUP_GLOBAL_DAILY_LIMIT = 2000;

/** Resend free plan: 100 emails per day. */
export const RESEND_DAILY_QUOTA = 100;

/** Resend free plan: 3,000 emails per month. */
export const RESEND_MONTHLY_QUOTA = 3000;

/**
 * Emails we allow ourselves per UTC day, below the Resend quota so a burst
 * never gets the account throttled. Checked before every send.
 */
export const EMAIL_DAILY_SEND_LIMIT = 90;

/** Emails we allow ourselves per UTC month (every kind), below the Resend monthly quota. */
export const EMAIL_MONTHLY_SEND_LIMIT = 2800;

/**
 * Email budget buckets inside `EMAIL_DAILY_SEND_LIMIT` (90/day):
 *
 * - feedback notifications to the admin: at most `EMAIL_NOTIFICATION_DAILY_LIMIT` (10)
 * - scheduled reports: at most `EMAIL_REPORT_DAILY_LIMIT` (30)
 * - auth emails (verification, password reset): everything else, never less
 *   than `EMAIL_AUTH_RESERVED_DAILY` (50), because the other buckets are capped.
 */
export const EMAIL_NOTIFICATION_DAILY_LIMIT = 10;

/** Scheduled report emails per UTC day; due reports over it are deferred to the next day. */
export const EMAIL_REPORT_DAILY_LIMIT = 30;

/** Daily sends always left for auth emails: what the capped buckets cannot take. */
export const EMAIL_AUTH_RESERVED_DAILY =
  EMAIL_DAILY_SEND_LIMIT - EMAIL_NOTIFICATION_DAILY_LIMIT - EMAIL_REPORT_DAILY_LIMIT;

/** Channel report subscriptions per user. */
export const REPORTS_MAX_SUBSCRIPTIONS = 3;

/** Recent uploads looked at for the "top recent videos" block of a report. */
export const REPORT_RECENT_UPLOADS = 10;

/** Videos listed in a report (most viewed among the recent uploads). */
export const REPORT_TOP_VIDEOS = 3;

/** Due subscriptions read by one cron run (sent up to the budget, the rest deferred). */
export const REPORT_CRON_MAX_DUE = 200;

/** Documents deleted per Firestore batch by the cleanup cron (Firestore maximum: 500). */
export const CLEANUP_BATCH_SIZE = 500;

/** Batches per collection per cleanup run, so one run stays bounded (10 x 500 docs). */
export const CLEANUP_MAX_BATCHES = 10;

export function getDailyAnalysisLimit(isAuthenticated: boolean): number {
  return isAuthenticated ? AUTHENTICATED_DAILY_ANALYSIS_LIMIT : ANONYMOUS_DAILY_ANALYSIS_LIMIT;
}

export function getDailyApiLimit(isAuthenticated: boolean): number {
  return isAuthenticated ? AUTHENTICATED_DAILY_API_LIMIT : ANONYMOUS_DAILY_API_LIMIT;
}
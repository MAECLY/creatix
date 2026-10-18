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
 * older than this are misses; history drops channel statistics older than this.
 */
export const YOUTUBE_DATA_RETENTION_DAYS = 30;

export const YOUTUBE_DATA_RETENTION_MS = YOUTUBE_DATA_RETENTION_DAYS * 24 * 60 * 60 * 1000;

/** Feedback submissions allowed per subject (uid or IP) in a rolling hour. */
export const FEEDBACK_HOURLY_LIMIT = 3;

/** Feedback submissions allowed per subject (uid or IP) in a rolling day. */
export const FEEDBACK_DAILY_LIMIT = 10;

/** Maximum entries kept in a user's search history. */
export const HISTORY_MAX_ENTRIES = 100;

/** Channels that can be compared side by side. */
export const COMPARE_MAX_CHANNELS = 5;

/** Videos fetched per channel by the compare tool (same for everyone). */
export const COMPARE_MAX_VIDEOS = 50;

export function getDailyAnalysisLimit(isAuthenticated: boolean): number {
  return isAuthenticated ? AUTHENTICATED_DAILY_ANALYSIS_LIMIT : ANONYMOUS_DAILY_ANALYSIS_LIMIT;
}

export function getDailyApiLimit(isAuthenticated: boolean): number {
  return isAuthenticated ? AUTHENTICATED_DAILY_API_LIMIT : ANONYMOUS_DAILY_API_LIMIT;
}
/**
 * Scheduling math for report subscriptions (pure, UTC only).
 *
 * The cron (`/api/cron/reports`) runs once a day and sends every subscription
 * whose `nextSendAt` is at or before the run time. Every computed date is the
 * start of a UTC day, so a subscription becomes due on a given day no matter
 * at which hour the cron runs:
 *
 * - created: due from the start of the next UTC day (first report tomorrow)
 * - sent: due again 7 days (weekly) or one calendar month (monthly) after the
 *   start of the day it was sent, clamped to the last day of shorter months
 * - deferred (over the email budget, or a transient failure): due again the
 *   next UTC day
 */

export type ReportFrequency = 'weekly' | 'monthly';

export const REPORT_FREQUENCIES: readonly ReportFrequency[] = ['weekly', 'monthly'];

const DAY_MS = 24 * 60 * 60 * 1000;

export function isReportFrequency(value: unknown): value is ReportFrequency {
  return value === 'weekly' || value === 'monthly';
}

export function startOfUtcDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

function daysInUtcMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
}

/** Same day of the month `months` later, clamped (Jan 31 + 1 month = Feb 28/29). */
export function addUtcMonths(date: Date, months: number): Date {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + months;
  const targetYear = year + Math.floor(month / 12);
  const targetMonth = ((month % 12) + 12) % 12;
  const day = Math.min(date.getUTCDate(), daysInUtcMonth(targetYear, targetMonth));
  return new Date(
    Date.UTC(
      targetYear,
      targetMonth,
      day,
      date.getUTCHours(),
      date.getUTCMinutes(),
      date.getUTCSeconds(),
      date.getUTCMilliseconds(),
    ),
  );
}

/** When a new subscription gets its first report: the start of the next UTC day. */
export function firstSendAt(now: Date): Date {
  return new Date(startOfUtcDay(now).getTime() + DAY_MS);
}

/** When a subscription is due again after a report was sent at `sentAt`. */
export function nextSendAfter(sentAt: Date, frequency: ReportFrequency): Date {
  const day = startOfUtcDay(sentAt);
  return frequency === 'weekly' ? new Date(day.getTime() + 7 * DAY_MS) : addUtcMonths(day, 1);
}

/** When a deferred subscription is due again: the start of the next UTC day. */
export function deferredSendAt(now: Date): Date {
  return firstSendAt(now);
}

/**
 * Lease taken by a cron run before it sends one report: the subscription is
 * moved out of the due window until then, so an overlapping run (Vercel can
 * deliver a cron invocation twice) cannot send it again.
 */
export const REPORT_CLAIM_LEASE_MS = 6 * 60 * 60 * 1000;

/** Report period length used for copy ("last 7 days" / "last month"). */
export function frequencyDays(frequency: ReportFrequency): number {
  return frequency === 'weekly' ? 7 : 30;
}

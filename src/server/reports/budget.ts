import { EMAIL_DAILY_SEND_LIMIT, EMAIL_MONTHLY_SEND_LIMIT, EMAIL_REPORT_DAILY_LIMIT } from '@/config/limits';

/**
 * How many report emails one cron run may send: what is left of the report
 * bucket, never more than what is left of the global daily guard or of the
 * monthly guard. Auth emails keep their reserve because the report bucket is
 * capped (see `EMAIL_AUTH_RESERVED_DAILY` in `src/config/limits.ts`);
 * `sendEmail` still checks every bucket atomically per email.
 */
export interface EmailUsage {
  reportsToday: number;
  allToday: number;
  allThisMonth: number;
}

export function reportBudget(
  used: EmailUsage,
  limits = { report: EMAIL_REPORT_DAILY_LIMIT, daily: EMAIL_DAILY_SEND_LIMIT, monthly: EMAIL_MONTHLY_SEND_LIMIT },
): number {
  return Math.max(
    0,
    Math.min(limits.report - used.reportsToday, limits.daily - used.allToday, limits.monthly - used.allThisMonth),
  );
}

/** Splits due items: the first `budget` are sent now, the rest wait for the next day. */
export function allocate<T>(due: readonly T[], budget: number): { send: T[]; defer: T[] } {
  const n = Math.max(0, Math.min(due.length, Math.floor(budget)));
  return { send: due.slice(0, n), defer: due.slice(n) };
}

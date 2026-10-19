import { enUS, es } from 'date-fns/locale';
import type { Locale as DateFnsLocale } from 'date-fns';

/**
 * Locale-aware formatting helpers for UI that renders on both locales.
 * Pure functions (no React) so they can be unit tested and reused by hooks.
 */

export type AppLocale = 'es' | 'en';

/** BCP 47 tag used with `Intl` for an app locale. Anything unknown is English. */
export function intlLocale(locale: string): string {
  return locale === 'es' ? 'es-ES' : 'en-US';
}

/** date-fns locale object for an app locale. */
export function dateFnsLocale(locale: string): DateFnsLocale {
  return locale === 'es' ? es : enUS;
}

/**
 * Compact count in the active locale: 1,234,567 → "1.23M" (en) / "1,23 M" (es),
 * 12,300 → "12.3K" (en) / "12,3 mil" (es). Values under 1,000 keep at most one
 * decimal so averages never print raw floats.
 */
export function formatCompactNumber(value: number, locale: string): string {
  if (!Number.isFinite(value)) return '0';
  const abs = Math.abs(value);
  if (abs < 1000) {
    return new Intl.NumberFormat(intlLocale(locale), { maximumFractionDigits: 1 }).format(value);
  }
  return new Intl.NumberFormat(intlLocale(locale), {
    notation: 'compact',
    compactDisplay: 'short',
    maximumFractionDigits: abs >= 1_000_000 ? 2 : 1,
  }).format(value);
}

/** Full number with grouping in the active locale: 12345 → "12,345" (en) / "12.345" (es). */
export function formatFullNumber(value: number, locale: string): string {
  return new Intl.NumberFormat(intlLocale(locale)).format(value);
}

/**
 * "Time ago" text for a past date in the active locale, e.g. "5 min ago" /
 * "hace 5 min". Older than a week falls back to a short date ("12 Mar").
 */
export function formatTimeAgo(date: Date, locale: string, now: Date = new Date()): string {
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60_000);
  const rtf = new Intl.RelativeTimeFormat(intlLocale(locale), { numeric: 'auto', style: 'short' });
  if (diffMins < 1) return rtf.format(0, 'second');
  if (diffMins < 60) return rtf.format(-diffMins, 'minute');
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return rtf.format(-diffHours, 'hour');
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return rtf.format(-diffDays, 'day');
  return new Intl.DateTimeFormat(intlLocale(locale), { day: 'numeric', month: 'short' }).format(date);
}

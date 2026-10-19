import { formatCompactNumber } from '@/lib/i18n/format';

/**
 * Helpers for the thumbnail previewer's search result mockup. The editable
 * fields hold raw values (a view count and a "time ago" amount such as
 * "2 days"); each card template adds the localized "views" / "ago" wording
 * exactly once through the messages (`metaViews`, `metaUploadedAgo`).
 */

// Suffixes/prefixes a user may still type; stripped so they are never doubled.
const VIEWS_WORDS = /\s*\b(views?|vistas?|visualizaciones|reproducciones)\s*$/i;
const AGO_PREFIX = /^\s*hace\s+/i;
const AGO_SUFFIX = /\s+ago\s*$/i;

/**
 * Raw views input → the number shown on the cards. Plain numbers ("1200000",
 * "1,200,000", "1.200.000") are formatted compactly in the active locale;
 * anything else ("1.2M", "12 mil") is kept as typed, minus a trailing
 * "views"/"vistas" word.
 */
export function formatMockupViews(raw: string, locale: string): string {
  const value = raw.replace(VIEWS_WORDS, '').trim();
  if (/^\d{1,3}([.,\s]\d{3})+$|^\d+$/.test(value)) {
    const digits = Number(value.replace(/[.,\s]/g, ''));
    if (Number.isFinite(digits)) return formatCompactNumber(digits, locale);
  }
  return value;
}

/** Raw "time ago" input → the amount only ("hace 2 días" → "2 días", "2 days ago" → "2 days"). */
export function normalizeMockupAgo(raw: string): string {
  return raw.replace(AGO_PREFIX, '').replace(AGO_SUFFIX, '').trim();
}

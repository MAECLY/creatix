import { describe, expect, it } from 'vitest';
import { enUS, es } from 'date-fns/locale';
import {
  dateFnsLocale,
  formatCompactNumber,
  formatFullNumber,
  formatTimeAgo,
  intlLocale,
} from '@/lib/i18n/format';
import { formatMockupViews, normalizeMockupAgo } from '@/lib/thumbnail-mockup';

// Intl may use (narrow) no-break spaces between the number and its unit.
const plain = (s: string) => s.replace(/[  ]/g, ' ');

describe('intlLocale / dateFnsLocale', () => {
  it('maps the app locales and falls back to English', () => {
    expect(intlLocale('es')).toBe('es-ES');
    expect(intlLocale('en')).toBe('en-US');
    expect(intlLocale('fr')).toBe('en-US');
    expect(dateFnsLocale('es')).toBe(es);
    expect(dateFnsLocale('en')).toBe(enUS);
  });
});

describe('formatCompactNumber', () => {
  it.each([
    [12345, '12.3K', '12,3 mil'],
    [67890, '67.9K', '67,9 mil'],
    [1234567, '1.23M', '1,23 M'],
    [1200000, '1.2M', '1,2 M'],
    [999, '999', '999'],
    [12.34, '12.3', '12,3'],
    [0, '0', '0'],
  ])('%d → %s (en) / %s (es)', (value, enOut, esOut) => {
    expect(plain(formatCompactNumber(value, 'en'))).toBe(enOut);
    expect(plain(formatCompactNumber(value, 'es'))).toBe(esOut);
  });

  it('never prints Spanish words in English or vice versa', () => {
    expect(formatCompactNumber(45000, 'en')).not.toMatch(/mil/);
    expect(formatCompactNumber(45000, 'es')).not.toMatch(/K/);
  });

  it('handles non-finite input', () => {
    expect(formatCompactNumber(Number.NaN, 'en')).toBe('0');
  });
});

describe('formatFullNumber', () => {
  it('groups digits with the locale separator', () => {
    expect(formatFullNumber(1234567, 'en')).toBe('1,234,567');
    expect(plain(formatFullNumber(1234567, 'es'))).toBe('1.234.567');
  });
});

describe('formatTimeAgo', () => {
  const now = new Date('2026-10-19T12:00:00Z');
  const ago = (ms: number) => new Date(now.getTime() - ms);

  it('uses the active locale wording', () => {
    expect(plain(formatTimeAgo(ago(5 * 60_000), 'en', now))).toBe('5 min. ago');
    expect(plain(formatTimeAgo(ago(5 * 60_000), 'es', now))).toBe('hace 5 min');
    expect(plain(formatTimeAgo(ago(3 * 3_600_000), 'es', now))).toBe('hace 3 h');
    expect(formatTimeAgo(ago(10_000), 'en', now)).toBe('now');
    expect(formatTimeAgo(ago(10_000), 'es', now)).toBe('ahora');
  });

  it('falls back to a short date after a week', () => {
    const old = new Date('2026-03-12T12:00:00Z');
    expect(formatTimeAgo(old, 'en', now)).toBe('Mar 12');
    expect(formatTimeAgo(old, 'es', now)).toBe('12 mar');
  });
});

describe('formatMockupViews', () => {
  it('formats plain numbers compactly in the active locale', () => {
    expect(formatMockupViews('1200000', 'en')).toBe('1.2M');
    expect(plain(formatMockupViews('1200000', 'es'))).toBe('1,2 M');
    expect(formatMockupViews('1,200,000', 'en')).toBe('1.2M');
    expect(plain(formatMockupViews('1.200.000', 'es'))).toBe('1,2 M');
    expect(formatMockupViews('850', 'en')).toBe('850');
  });

  it('keeps free text but strips a typed views word so it is never doubled', () => {
    expect(formatMockupViews('1.2M views', 'en')).toBe('1.2M');
    expect(formatMockupViews('1.2M vistas', 'es')).toBe('1.2M');
    expect(formatMockupViews('  12K  ', 'en')).toBe('12K');
    expect(formatMockupViews('', 'en')).toBe('');
  });
});

describe('normalizeMockupAgo', () => {
  it('returns only the amount of time', () => {
    expect(normalizeMockupAgo('2 days ago')).toBe('2 days');
    expect(normalizeMockupAgo('hace 2 días')).toBe('2 días');
    expect(normalizeMockupAgo('  3 weeks ')).toBe('3 weeks');
    expect(normalizeMockupAgo('Hace 1 semana')).toBe('1 semana');
  });
});

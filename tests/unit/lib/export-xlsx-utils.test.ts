import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  calculateColumnWidths,
  calculateStats,
  chunkArray,
  formatCurrency,
  formatDateForExcel,
  formatDuration,
  formatDurationForExcel,
  formatNumber,
  formatNumberForExcel,
  formatPercentage,
  formatPercentageForExcel,
  generateFilename,
  getNumberFormat,
  groupBy,
  hexToArgb,
  isBrowser,
  parseIsoDuration,
  rgbToArgb,
  sanitizeForExcel,
  sortData,
  truncateText,
} from '@/lib/export-xlsx/core/utils';

afterEach(() => {
  vi.useRealTimers();
});

describe('number formatting', () => {
  it.each([
    [999, '999'],
    [1_500, '1.5K'],
    [2_500_000, '2.5M'],
    [3_200_000_000, '3.2B'],
  ])('formatNumber(%i) = %s', (n, s) => {
    expect(formatNumber(n)).toBe(s);
  });

  it('coerces values for Excel cells', () => {
    expect(formatNumberForExcel(12)).toBe(12);
    expect(formatNumberForExcel('12.5')).toBe(12.5);
    expect(formatNumberForExcel('abc')).toBeNull();
    expect(formatNumberForExcel(null)).toBeNull();
    expect(formatNumberForExcel(undefined)).toBeNull();
  });

  it('formats percentages and currency', () => {
    expect(formatPercentage(12.345)).toBe('12.35%');
    expect(formatPercentage(5, 0)).toBe('5%');
    expect(formatPercentageForExcel(50)).toBe(0.5);
    expect(formatPercentageForExcel(0.25)).toBe(0.25);
    expect(formatCurrency(1234.5)).toBe('$1,234.5');
    expect(formatCurrency(10)).toBe('$10');
  });

  it('maps column types to number formats', () => {
    for (const type of ['number', 'decimal', 'percentage', 'currency', 'date', 'duration', 'views']) {
      expect(getNumberFormat(type)).not.toBe('');
    }
    expect(getNumberFormat('text')).toBe('');
  });
});

describe('durations and dates', () => {
  it.each([
    [45, '45s'],
    [125, '2:05'],
    [3725, '1:02:05'],
  ])('formatDuration(%i) = %s', (sec, s) => {
    expect(formatDuration(sec)).toBe(s);
  });

  it.each([
    ['PT17M23S', '17:23'],
    ['PT1H2M3S', '1:02:03'],
    ['PT45S', '0:45'],
    ['', ''],
    ['5:00', '5:00'],
  ])('parseIsoDuration(%j) = %j', (iso, s) => {
    expect(parseIsoDuration(iso)).toBe(s);
  });

  it('converts seconds to a fraction of a day', () => {
    expect(formatDurationForExcel(86_400)).toBe(1);
    expect(formatDurationForExcel(43_200)).toBe(0.5);
  });

  it('parses dates defensively', () => {
    expect(formatDateForExcel('2024-01-02T00:00:00Z')?.toISOString()).toBe('2024-01-02T00:00:00.000Z');
    expect(formatDateForExcel('not a date')).toBeNull();
  });
});

describe('text safety', () => {
  it('neutralizes spreadsheet formula injection', () => {
    expect(sanitizeForExcel('=HYPERLINK("http://evil")')).toBe('\'=HYPERLINK("http://evil")');
    expect(sanitizeForExcel('+1')).toBe("'+1");
    expect(sanitizeForExcel('-1')).toBe("'-1");
    expect(sanitizeForExcel('@cmd')).toBe("'@cmd");
    expect(sanitizeForExcel('Normal title')).toBe('Normal title');
    expect(sanitizeForExcel(null)).toBe('');
  });

  it('truncates with an ellipsis', () => {
    expect(truncateText('abcdefghij', 8)).toBe('abcde...');
    expect(truncateText('short', 8)).toBe('short');
    expect(truncateText('', 8)).toBe('');
  });

  it('builds safe, dated filenames', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2024-06-01T10:00:00Z'));
    expect(generateFilename('Channel Analyzer', 'My Channel! ñ', 'videos')).toBe(
      'channel-analyzer_my-channel-_2024-06-01_videos.xlsx',
    );
    expect(generateFilename('Tags')).toBe('tags_2024-06-01.xlsx');
  });
});

describe('collections', () => {
  it('chunks arrays', () => {
    expect(chunkArray([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(chunkArray([], 3)).toEqual([]);
  });

  it('sorts numbers and strings without mutating the input', () => {
    const data = [
      { name: 'b', views: 2 },
      { name: 'a', views: 10 },
    ];
    expect(sortData(data, 'views').map((d) => d.views)).toEqual([10, 2]);
    expect(sortData(data, 'name', 'asc').map((d) => d.name)).toEqual(['a', 'b']);
    expect(data[0].name).toBe('b');
  });

  it('computes stats', () => {
    expect(calculateStats([2, 4, 6])).toEqual({ sum: 12, avg: 4, min: 2, max: 6, count: 3 });
    expect(calculateStats([])).toEqual({ sum: 0, avg: 0, min: 0, max: 0, count: 0 });
  });

  it('groups by key with an "Other" bucket', () => {
    const groups = groupBy([{ c: 'x' }, { c: 'x' }, { c: '' }], 'c');
    expect(Object.keys(groups)).toEqual(['x', 'Other']);
    expect(groups.x).toHaveLength(2);
  });

  it('sizes columns from content within min/max', () => {
    expect(calculateColumnWidths(['Name'], [{ name: 'a very long value here' }])).toEqual([27]);
    expect(calculateColumnWidths(['N'], [{ n: 'x' }])).toEqual([10]);
    expect(calculateColumnWidths(['N'], [{ n: 'x'.repeat(200) }])).toEqual([50]);
  });
});

describe('colors and environment', () => {
  it('converts colors to ARGB', () => {
    expect(rgbToArgb(255, 0, 128)).toBe('FFFF0080');
    expect(rgbToArgb(0, 0, 0, 0)).toBe('00000000');
    expect(hexToArgb('#abc')).toBe('FFAABBCC');
    expect(hexToArgb('ff0000')).toBe('FFFF0000');
    expect(hexToArgb('zz')).toBe('FF000000');
  });

  it('detects a non-browser environment in Node', () => {
    expect(isBrowser()).toBe(false);
  });
});

import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  BASE_CPM,
  COUNTRIES,
  NICHE_MULTIPLIERS,
  SEASONAL_MULTIPLIERS,
  analyzeChannelRevenue,
  calculateRevenue,
  formatCurrency,
  formatNumber,
  getCountriesByTier,
  getCountryByCode,
  getCurrentQuarter,
  getFormatMultiplier,
  getMonthlyMultiplier,
  getNicheMultiplier,
  getSeasonalMultiplier,
  getYearlyAverageMultiplier,
} from '@/lib/revenue';
import type { RevenueCalculatorInput } from '@/types/revenue';
import { generateAnalytics } from '@/lib/youtube';
import { daysAgo, makeChannel, makeVideo } from '../fixtures';

const baseInput: RevenueCalculatorInput = {
  monthlyViews: 100_000,
  countryCode: 'US',
  niche: 'tech',
  formatMix: { shorts: 0, regular: 100, long: 0 },
  includeSeasonality: false,
};

afterEach(() => {
  vi.useRealTimers();
});

describe('CPM reference data', () => {
  it('has unique country codes with sane CPM ranges', () => {
    const codes = COUNTRIES.map((c) => c.code);
    expect(new Set(codes).size).toBe(codes.length);
    for (const c of COUNTRIES) {
      expect(c.cpmRange.min).toBeGreaterThan(0);
      expect(c.cpmRange.max).toBeGreaterThanOrEqual(c.cpmRange.min);
    }
  });

  it('looks up countries, tiers and multipliers', () => {
    expect(getCountryByCode('US')).toMatchObject({ tier: 'tier1', cpmRange: { min: 8, max: 15 } });
    expect(getCountryByCode('XX')).toBeUndefined();
    expect(getCountriesByTier('tier1').every((c) => c.tier === 'tier1')).toBe(true);
    expect(getNicheMultiplier('finance')).toBe(2.5);
    expect(getNicheMultiplier('unknown' as never)).toBe(0.8);
    expect(getFormatMultiplier('shorts')).toBe(0.05);
    expect(getFormatMultiplier('long')).toBe(1.3);
    expect(NICHE_MULTIPLIERS.every((n) => n.multiplier > 0)).toBe(true);
    expect(BASE_CPM).toBe(4);
  });
});

describe('seasonality', () => {
  it.each([
    ['2024-02-15T00:00:00Z', 'Q1', 0.8],
    ['2024-05-15T00:00:00Z', 'Q2', 0.93],
    ['2024-08-15T00:00:00Z', 'Q3', 0.95],
    ['2024-11-15T00:00:00Z', 'Q4', 1.27],
  ])('on %s the quarter is %s (x%d)', (date, quarter, multiplier) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(date));
    expect(getCurrentQuarter()).toBe(quarter);
    expect(getSeasonalMultiplier()).toBe(multiplier);
  });

  it('averages the four quarters for yearly estimates', () => {
    const expected = SEASONAL_MULTIPLIERS.reduce((s, q) => s + q.multiplier, 0) / 4;
    expect(getYearlyAverageMultiplier()).toBeCloseTo(expected);
    expect(getYearlyAverageMultiplier()).toBeCloseTo(0.9875);
  });

  it('returns a monthly multiplier for every month and defaults sanely', () => {
    for (let m = 0; m < 12; m++) {
      expect(getMonthlyMultiplier(m)).toBeGreaterThan(0);
    }
  });
});

describe('calculateRevenue', () => {
  it('multiplies views by the country CPM range and niche multiplier', () => {
    const r = calculateRevenue(baseInput);
    expect(r.baseCPM).toBe(11.5);
    expect(r.adjustedCPM).toBeCloseTo(20.7);
    expect(r.monthlyRevenue).toEqual({ low: 1440, mid: 2070, high: 2700 });
    expect(r.yearlyRevenue).toEqual({ low: 17280, mid: 24840, high: 32400 });
    expect(r.breakdown).toEqual({
      countryMultiplier: 11.5 / BASE_CPM,
      nicheMultiplier: 1.8,
      formatMultiplier: 1,
      seasonalMultiplier: undefined,
    });
  });

  it('keeps low <= mid <= high for every country', () => {
    for (const c of COUNTRIES) {
      const r = calculateRevenue({ ...baseInput, countryCode: c.code });
      expect(r.monthlyRevenue.low).toBeLessThanOrEqual(r.monthlyRevenue.mid);
      expect(r.monthlyRevenue.mid).toBeLessThanOrEqual(r.monthlyRevenue.high);
    }
  });

  it('falls back to a $2-$5 CPM for unknown countries', () => {
    const r = calculateRevenue({ ...baseInput, countryCode: 'ZZ', niche: 'other' });
    expect(r.baseCPM).toBe(3.5);
    expect(r.monthlyRevenue.low).toBe(160); // 100 * 2 * 0.8
  });

  it('weights the format mix (Shorts ~5%, long-form 1.3x)', () => {
    expect(calculateRevenue({ ...baseInput, formatMix: { shorts: 100, regular: 0, long: 0 } }).breakdown.formatMultiplier)
      .toBeCloseTo(0.05);
    expect(calculateRevenue({ ...baseInput, formatMix: { shorts: 0, regular: 50, long: 50 } }).breakdown.formatMultiplier)
      .toBeCloseTo(1.15);
    expect(calculateRevenue({ ...baseInput, formatMix: { shorts: 0, regular: 0, long: 0 } }).breakdown.formatMultiplier)
      .toBe(1);
  });

  it('applies the current quarter and the yearly average when seasonality is on', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2024-11-15T00:00:00Z'));
    const r = calculateRevenue({ ...baseInput, includeSeasonality: true });
    expect(r.breakdown.seasonalMultiplier).toBe(1.27);
    expect(r.monthlyRevenue.low).toBeCloseTo(1440 * 1.27, 1);
    expect(r.yearlyRevenue.low).toBeCloseTo(1440 * 1.27 * 12 * 0.9875, 0);
  });

  it('returns zero revenue for zero views', () => {
    expect(calculateRevenue({ ...baseInput, monthlyViews: 0 }).monthlyRevenue).toEqual({ low: 0, mid: 0, high: 0 });
  });
});

describe('analyzeChannelRevenue', () => {
  it('builds an estimate from the last three months of uploads', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2024-06-15T00:00:00Z'));

    const videos = [10, 30, 50].map((d) => makeVideo({ publishedAt: daysAgo(d), viewCount: 3000, durationSeconds: 300 }));
    const analysis = generateAnalytics(makeChannel({ subscriberCount: 5000 }), videos);

    const r = analyzeChannelRevenue(analysis, videos, 'US');

    expect(r.avgViewsPerMonth).toBe(3000);
    expect(r.viewGrowthRate).toBe(0); // fewer than 6 videos
    expect(r.formatDistribution).toEqual({ shorts: 0, regular: 100, long: 0 });
    // US mid CPM 11.5 * niche "other" 0.8 = 9.2
    expect(r.estimatedMonthlyRevenue.mid).toBeCloseTo(27.6);
    expect(r.projections.threeMonth).toMatchObject({ period: '3m', estimatedViews: 9000, growthApplied: 0 });
    expect(r.projections.threeMonth.estimatedRevenue.mid).toBeCloseTo(82.8);
    expect(r.projections.twelveMonth.estimatedViews).toBe(36000);
    expect(r.sponsorshipRates.integration).toEqual({ low: 105, high: 195 });
    expect(r.sponsorshipRates.basis).toBe('5K subscribers');
    const insightKeys = r.insights.map((i) => i.titleKey);
    expect(insightKeys).toContain('insightHighEngagement');
    expect(insightKeys).toContain('insightHighCPM');
  });

  it('falls back to lifetime views / channel age when there are no recent uploads', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2024-06-15T00:00:00Z'));
    const videos = [makeVideo({ publishedAt: daysAgo(300), viewCount: 100_000 })];
    const analysis = generateAnalytics(makeChannel(), videos);
    expect(analyzeChannelRevenue(analysis, videos).avgViewsPerMonth).toBe(10_000);
  });

  it('warns about Shorts-heavy channels', () => {
    const videos = [makeVideo({ durationSeconds: 30, publishedAt: daysAgo(5) }), makeVideo({ durationSeconds: 45, publishedAt: daysAgo(6) })];
    const r = analyzeChannelRevenue(generateAnalytics(makeChannel(), videos), videos);
    expect(r.formatDistribution.shorts).toBe(100);
    expect(r.insights.map((i) => i.titleKey)).toContain('insightShortsHeavy');
  });
});

describe('formatters', () => {
  it('formats currency without decimals', () => {
    expect(formatCurrency(1234.56)).toBe('$1,235');
    expect(formatCurrency(0)).toBe('$0');
    expect(formatCurrency(99, 'EUR')).toBe('€99');
  });

  it('formats compact numbers with one decimal', () => {
    expect(formatNumber(950)).toBe('950');
    expect(formatNumber(1500)).toBe('1.5K');
    expect(formatNumber(2_500_000)).toBe('2.5M');
  });
});

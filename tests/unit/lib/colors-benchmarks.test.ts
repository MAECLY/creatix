import { describe, expect, it } from 'vitest';
import { calculateContrastRatio, getColorCategory, isVibrant, passesWCAG_AA } from '@/lib/colorAnalysis';
import {
  CATEGORY_BENCHMARKS,
  compareToBenchmarks,
  getAvailableCategories,
  getBenchmarkForCategory,
  type ChannelMetrics,
} from '@/lib/benchmarks';

describe('color analysis helpers', () => {
  it('computes WCAG contrast ratios', () => {
    expect(calculateContrastRatio('#000000', '#ffffff')).toBeCloseTo(21);
    expect(calculateContrastRatio('#ffffff', '#000000')).toBeCloseTo(21);
    expect(calculateContrastRatio('#777777', '#777777')).toBeCloseTo(1);
  });

  it('applies the AA threshold of 4.5:1', () => {
    expect(passesWCAG_AA(4.5)).toBe(true);
    expect(passesWCAG_AA(4.49)).toBe(false);
  });

  it.each([
    ['#ff0000', 'red'],
    ['#ffa500', 'orange'],
    ['#ffff00', 'yellow'],
    ['#00ff00', 'green'],
    ['#00ffff', 'cyan'],
    ['#0000ff', 'blue'],
    ['#800080', 'purple'],
    ['#ff69b4', 'pink'],
    ['#000000', 'black'],
    ['#ffffff', 'white'],
    ['#808080', 'gray'],
  ])('categorizes %s as %s', (hex, category) => {
    expect(getColorCategory(hex)).toBe(category);
  });

  it('detects vibrant colors', () => {
    expect(isVibrant('#ff0000')).toBe(true);
    expect(isVibrant('#808080')).toBe(false);
    expect(isVibrant('#ffffff')).toBe(false);
    expect(isVibrant('#1a0000')).toBe(false);
  });
});

describe('category benchmarks', () => {
  const gaming = getBenchmarkForCategory('20');

  const metricsAt = (factor: number): ChannelMetrics => ({
    avgViewsPerVideo: gaming.avgViewsPerVideo * factor,
    avgEngagementRate: gaming.avgEngagementRate * factor,
    uploadsPerMonth: gaming.avgUploadsPerMonth * factor,
    avgVideoDurationMinutes: gaming.avgVideoDurationMinutes,
    viewsToSubRatio: gaming.avgViewsToSubRatio * factor,
  });

  it('exposes every category and falls back to a default benchmark', () => {
    const categories = getAvailableCategories();
    expect(categories.length).toBe(Object.keys(CATEGORY_BENCHMARKS).length);
    expect(categories.find((c) => c.id === '20')?.name).toBe(gaming.categoryName);
    expect(getBenchmarkForCategory('does-not-exist')).toEqual(getBenchmarkForCategory('default'));
  });

  it('rates a channel matching the benchmark as average', () => {
    const r = compareToBenchmarks(metricsAt(1), '20');
    expect(r.categoryId).toBe('20');
    expect(r.overallRating).toBe('average');
    expect(r.metrics.viewsPerVideo).toMatchObject({ percentDiff: 0, difference: 0, rating: 'average' });
    expect(r.strengths).toEqual([]);
    expect(r.improvements).toEqual([]);
  });

  it('rates a channel at 2x the benchmark as a top performer', () => {
    const r = compareToBenchmarks(metricsAt(2), '20');
    expect(r.overallRating).toBe('top_performer');
    expect(r.metrics.viewsPerVideo).toMatchObject({ percentDiff: 100, rating: 'excellent' });
    expect(r.strengths).toHaveLength(3);
    expect(r.strengths[0]).toEqual({ key: 'viewsAboveAverage', params: { percent: '100' } });
  });

  it('rates a channel at half the benchmark as below average', () => {
    const r = compareToBenchmarks(metricsAt(0.5), '20');
    expect(r.overallRating).toBe('below_average');
    expect(r.improvements.map((i) => i.key)).toEqual(['viewsBelowAverage', 'engagementBelowAverage', 'uploadFrequencyLow']);
  });

  it('uses the primary category from metrics when no id is passed', () => {
    expect(compareToBenchmarks({ ...metricsAt(1), primaryCategoryId: '20' }).categoryId).toBe('20');
  });
});

import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  analyzeCategoryPerformance,
  calculateChannelHealthScore,
  detectViralVideos,
  extractChannelId,
  formatDuration,
  formatNumber,
  generateAnalytics,
  generateEngagementMetrics,
  generateMonetizationInsights,
  generateShortsBreakdown,
  generateTagAnalysis,
  generateTitleAnalysis,
  generateUploadScheduleAnalysis,
  parseDuration,
  predictGrowth,
  MAX_MONTHLY_GROWTH_RATE,
  MIN_MONTHLY_GROWTH_RATE,
} from '@/lib/youtube';
import { daysAgo, makeChannel, makeVideo } from '../fixtures';

describe('extractChannelId', () => {
  it.each([
    ['https://www.youtube.com/channel/UC1234567890abcdef', { type: 'id', value: 'UC1234567890abcdef' }],
    ['https://youtube.com/@MrBeast', { type: 'handle', value: 'MrBeast' }],
    ['https://www.youtube.com/@MrBeast/videos', { type: 'handle', value: 'MrBeast' }],
    ['https://m.youtube.com/@creator?si=tracking', { type: 'handle', value: 'creator' }],
    ['youtube.com/user/legacyname', { type: 'username', value: 'legacyname' }],
    ['https://www.youtube.com/c/CustomName', { type: 'handle', value: 'CustomName' }],
    // Bare forms, as the reports form accepts them (P7 QA: '@GoogleDevelopers' was rejected).
    ['@GoogleDevelopers', { type: 'handle', value: 'GoogleDevelopers' }],
    [' @handle-without-domain ', { type: 'handle', value: 'handle-without-domain' }],
    ['UC_x5XG1OV2P6uZZ5FSM9Ttw', { type: 'id', value: 'UC_x5XG1OV2P6uZZ5FSM9Ttw' }],
  ])('parses %s', (url, expected) => {
    expect(extractChannelId(url)).toEqual(expected);
  });

  it.each([
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    'https://youtu.be/dQw4w9WgXcQ',
    'https://vimeo.com/@someone',
    'handle-without-at',
    '@a',
    '@has spaces',
    '',
  ])('returns null for non-channel input %s', (url) => {
    expect(extractChannelId(url)).toBeNull();
  });
});

describe('parseDuration / formatDuration', () => {
  it.each([
    ['PT1H2M3S', 3723],
    ['PT10M', 600],
    ['PT45S', 45],
    ['PT2H', 7200],
    ['PT', 0],
    ['P1D', 0],
    ['garbage', 0],
  ])('parseDuration(%s) = %i', (iso, seconds) => {
    expect(parseDuration(iso)).toBe(seconds);
  });

  it.each([
    [3723, '1h 2m 3s'],
    [3600, '1h 0m 0s'],
    [125, '2m 5s'],
    [59, '59s'],
    [0, '0s'],
  ])('formatDuration(%i) = %s', (seconds, text) => {
    expect(formatDuration(seconds)).toBe(text);
  });

  it('round-trips through both helpers', () => {
    expect(formatDuration(parseDuration('PT1H30M15S'))).toBe('1h 30m 15s');
  });
});

describe('formatNumber', () => {
  it.each([
    [0, '0'],
    [999, '999'],
    [1000, '1.0K'],
    [1500, '1.5K'],
    [999_999, '1000.0K'],
    [1_000_000, '1.00M'],
    [2_345_678, '2.35M'],
    // Averages below 1,000 are rounded, never printed as raw floats.
    [29.84390243902439, '29.8'],
    [21.63492971559333, '21.6'],
  ])('formatNumber(%d) = %s', (n, text) => {
    expect(formatNumber(n)).toBe(text);
  });
});

describe('generateAnalytics', () => {
  it('aggregates totals, averages and monthly/yearly buckets', () => {
    const channel = makeChannel();
    const videos = [
      makeVideo({ publishedAt: '2024-01-05T10:00:00Z', viewCount: 100, durationSeconds: 60 }),
      makeVideo({ publishedAt: '2024-01-20T10:00:00Z', viewCount: 300, durationSeconds: 180 }),
      makeVideo({ publishedAt: '2024-02-01T10:00:00Z', viewCount: 200, durationSeconds: 120 }),
      makeVideo({ publishedAt: '2023-12-31T10:00:00Z', viewCount: 400, durationSeconds: 240 }),
    ];

    const result = generateAnalytics(channel, videos);

    expect(result.channel).toBe(channel);
    expect(result.totalVideos).toBe(4);
    expect(result.totalViews).toBe(1000);
    expect(result.totalDuration).toBe(600);
    expect(result.avgViews).toBe(250);
    expect(result.avgDuration).toBe(150);

    expect(Object.keys(result.monthlyStats).sort()).toEqual(['2023-12', '2024-01', '2024-02']);
    expect(result.monthlyStats['2024-01']).toEqual({
      count: 2,
      totalViews: 400,
      avgViews: 200,
      totalDuration: 240,
      avgDuration: 120,
    });
    expect(result.yearlyStats['2024']).toMatchObject({ count: 3, totalViews: 600, avgViews: 200 });
    expect(result.yearlyStats['2023']).toMatchObject({ count: 1, totalViews: 400, avgViews: 400 });
  });

  it('returns zeroed averages for a channel with no videos', () => {
    const result = generateAnalytics(makeChannel(), []);
    expect(result).toMatchObject({
      totalVideos: 0,
      totalViews: 0,
      avgViews: 0,
      avgDuration: 0,
      monthlyStats: {},
      yearlyStats: {},
    });
  });
});

describe('generateShortsBreakdown', () => {
  it('splits by duration boundaries (<60s shorts, <20min standard, >=20min long)', () => {
    const result = generateShortsBreakdown([
      makeVideo({ durationSeconds: 59 }),
      makeVideo({ durationSeconds: 60 }),
      makeVideo({ durationSeconds: 1199 }),
      makeVideo({ durationSeconds: 1200 }),
    ]);
    expect(result.shorts.count).toBe(1);
    expect(result.standard.count).toBe(2);
    expect(result.longForm.count).toBe(1);
  });

  it('picks the format with the highest engagement and recommends accordingly', () => {
    const result = generateShortsBreakdown([
      makeVideo({ durationSeconds: 30, viewCount: 1000, likeCount: 100, commentCount: 0 }),
      makeVideo({ durationSeconds: 300, viewCount: 1000, likeCount: 20, commentCount: 0 }),
      makeVideo({ durationSeconds: 1500, viewCount: 1000, likeCount: 30, commentCount: 0 }),
    ]);
    expect(result.shorts.engagementRate).toBeCloseTo(10);
    expect(result.standard.engagementRate).toBeCloseTo(2);
    expect(result.bestPerforming).toBe('shorts');
    expect(result.recommendation).toEqual({ key: 'shortsPerformWell' });
  });

  it('suggests trying Shorts when the channel has none', () => {
    const result = generateShortsBreakdown([makeVideo({ durationSeconds: 300 })]);
    expect(result.recommendation).toEqual({ key: 'considerShorts' });
    expect(result.bestPerforming).toBe('standard');
  });

  it('falls back to standard / balancedMix when there are no videos', () => {
    const result = generateShortsBreakdown([]);
    expect(result.bestPerforming).toBe('standard');
    expect(result.recommendation).toEqual({ key: 'balancedMix' });
    expect(result.shorts).toMatchObject({ count: 0, avgViews: 0, engagementRate: 0 });
  });
});

describe('generateUploadScheduleAnalysis', () => {
  it('finds the best day and hour by average views', () => {
    const result = generateUploadScheduleAnalysis([
      makeVideo({ publishedAt: '2024-03-10T12:00:00Z', viewCount: 1000 }), // Sunday
      makeVideo({ publishedAt: '2024-03-11T18:00:00Z', viewCount: 5000 }), // Monday
      makeVideo({ publishedAt: '2024-03-18T18:00:00Z', viewCount: 3000 }), // Monday
    ]);
    expect(result.bestDayOfWeek).toBe('Monday');
    expect(result.bestHour).toBe(18);
    expect(result.uploadsByDay.Monday).toBe(2);
    expect(result.avgViewsByDay.Monday).toBe(4000);
    expect(result.avgViewsByHour[12]).toBe(1000);
    expect(result.consistency).toBe('low');
    expect(result.recommendation).toEqual({ key: 'bestUploadTime', params: { day: 'Monday', hour: 18 } });
  });

  it('rates consistency high when uploads span 5+ weekdays', () => {
    const days = ['2024-03-10', '2024-03-11', '2024-03-12', '2024-03-13', '2024-03-14'];
    const result = generateUploadScheduleAnalysis(days.map((d) => makeVideo({ publishedAt: `${d}T09:00:00Z` })));
    expect(result.consistency).toBe('high');
  });

  it('returns defaults without videos', () => {
    const result = generateUploadScheduleAnalysis([]);
    expect(result.bestDayOfWeek).toBe('N/A');
    expect(result.bestHour).toBe(12);
    expect(result.recommendation).toEqual({ key: 'uploadMoreForRecommendations' });
    expect(Object.keys(result.uploadsByHour)).toHaveLength(24);
  });
});

describe('generateEngagementMetrics', () => {
  it('scores 4% likes + 0.5% comments as excellent (100)', () => {
    const m = generateEngagementMetrics([makeVideo({ viewCount: 10_000, likeCount: 400, commentCount: 50 })]);
    expect(m.likeToViewRatio).toBe(4);
    expect(m.commentToViewRatio).toBe(0.5);
    expect(m.overallScore).toBe(100);
    expect(m.rating).toBe('excellent');
  });

  it('weights likes 70% and comments 30%', () => {
    const m = generateEngagementMetrics([makeVideo({ viewCount: 10_000, likeCount: 200, commentCount: 25 })]);
    expect(m.overallScore).toBe(50);
    expect(m.rating).toBe('average');
    expect(m.avgLikesPerVideo).toBe(200);
  });

  it('caps each component at 100', () => {
    const m = generateEngagementMetrics([makeVideo({ viewCount: 100, likeCount: 90, commentCount: 90 })]);
    expect(m.overallScore).toBe(100);
  });

  it('handles empty input and zero views', () => {
    expect(generateEngagementMetrics([])).toMatchObject({ overallScore: 0, rating: 'low' });
    expect(generateEngagementMetrics([makeVideo({ viewCount: 0, likeCount: 0, commentCount: 0 })])).toMatchObject({
      likeToViewRatio: 0,
      overallScore: 0,
      rating: 'low',
    });
  });
});

describe('generateMonetizationInsights', () => {
  it('estimates revenue, partner requirements and sponsorship rate', () => {
    const channel = makeChannel({ subscriberCount: 150_000 });
    const videos = [
      makeVideo({
        publishedAt: '2020-01-01T00:00:00Z',
        durationSeconds: 300,
        viewCount: 100_000,
        likeCount: 4_000,
        commentCount: 500,
      }),
    ];

    const insights = generateMonetizationInsights(channel, videos);

    // No uploads in the last 30 days -> avg views * 4 uploads/month at $2.5 CPM.
    expect(insights.estimatedMonthlyRevenue).toBe(1000);
    expect(insights.estimatedYearlyRevenue).toBe(12000);
    expect(insights.estimatedCPM).toBe(2.5);
    expect(insights.revenueByFormat).toEqual({ shorts: 0, standard: 250, longForm: 0 });
    expect(insights.partnerRequirements.subscribers).toEqual({ current: 150_000, required: 1000, met: true });
    // 100k views * 300s * 40% watch time = 3333h < 4000h
    expect(insights.partnerRequirements.watchHours).toEqual({ estimated: 3333, required: 4000, met: false });
    expect(insights.isPartnerEligible).toBe(false);
    // high tier: 1000 + 15 * 100 = 2500, excellent engagement x1.5
    expect(insights.sponsorshipPotential).toBe('high');
    expect(insights.estimatedSponsorshipRate).toBe(3750);
  });

  it('values Shorts views at a fraction of the base CPM', () => {
    const insights = generateMonetizationInsights(makeChannel({ subscriberCount: 500 }), [
      makeVideo({ durationSeconds: 30, viewCount: 1_000_000, likeCount: 0, commentCount: 0 }),
    ]);
    expect(insights.revenueByFormat.shorts).toBe(100);
    expect(insights.sponsorshipPotential).toBe('low');
    expect(insights.estimatedSponsorshipRate).toBe(5);
  });

  it('uses only last-30-day views when the channel uploaded recently', () => {
    const insights = generateMonetizationInsights(makeChannel(), [
      makeVideo({ publishedAt: daysAgo(3), viewCount: 2000, likeCount: 0, commentCount: 0 }),
      makeVideo({ publishedAt: '2019-01-01T00:00:00Z', viewCount: 1_000_000, likeCount: 0, commentCount: 0 }),
    ]);
    expect(insights.estimatedMonthlyRevenue).toBe(5);
  });
});

describe('generateTitleAnalysis', () => {
  const numbered = Array.from({ length: 3 }, (_, i) =>
    makeVideo({ title: `Top ${i + 10} tips for growth`, viewCount: 3000 }),
  );
  const plain = Array.from({ length: 3 }, () => makeVideo({ title: 'How I edit my videos fast', viewCount: 1000 }));

  it('detects number patterns that outperform the channel average', () => {
    const result = generateTitleAnalysis([...numbered, ...plain]);
    expect(result.titlesWithNumbers).toEqual({ count: 3, avgViews: 3000 });
    expect(result.titlesWithQuestions.count).toBe(0);
    expect(result.topPerformingPatterns).toEqual([{ pattern: 'numbers', avgViews: 3000, count: 3 }]);
    expect(result.recommendations).toContainEqual({ key: 'numbersPerformBetter' });
    expect(result.recommendations).not.toContainEqual({ key: 'questionsDriveEngagement' });
    expect(result.optimalTitleLength).toEqual({ min: 20, max: 30 });
  });

  it('recommends longer or shorter titles based on average length', () => {
    expect(generateTitleAnalysis([makeVideo({ title: 'Short' })]).recommendations).toContainEqual({
      key: 'considerLongerTitles',
    });
    expect(generateTitleAnalysis([makeVideo({ title: 'x'.repeat(80) })]).recommendations).toContainEqual({
      key: 'shorterTitlesImprove',
    });
  });

  it('returns a neutral analysis with no videos', () => {
    expect(generateTitleAnalysis([])).toMatchObject({
      avgTitleLength: 0,
      optimalTitleLength: { min: 40, max: 60 },
      recommendations: [],
    });
  });
});

describe('generateTagAnalysis', () => {
  it('normalizes tags (case/whitespace) and ranks them', () => {
    const result = generateTagAnalysis([
      makeVideo({ tags: ['React', 'JS'], viewCount: 100 }),
      makeVideo({ tags: ['react ', 'js'], viewCount: 200 }),
      makeVideo({ tags: [' REACT', 'Next'], viewCount: 300 }),
    ]);
    expect(result.totalUniqueTags).toBe(3);
    expect(result.avgTagsPerVideo).toBe(2);
    expect(result.topTags[0]).toEqual({ tag: 'react', count: 3, avgViews: 200 });
    expect(result.tagEffectiveness).toEqual([{ tag: 'react', viewsPerUse: 200 }]);
    expect(result.recommendations).toEqual([
      { key: 'addMoreTags' },
      { key: 'bestPerformingTag', params: { tag: 'react' } },
    ]);
  });

  it('warns about tag stuffing', () => {
    const tags = Array.from({ length: 25 }, (_, i) => `tag${i}`);
    expect(generateTagAnalysis([makeVideo({ tags })]).recommendations).toContainEqual({ key: 'focusOnFewerTags' });
  });

  it('tolerates videos without tags', () => {
    expect(generateTagAnalysis([makeVideo()])).toMatchObject({ totalUniqueTags: 0, avgTagsPerVideo: 0 });
  });
});

describe('detectViralVideos', () => {
  it('flags videos at 3x the average and explains why', () => {
    const normal = Array.from({ length: 9 }, () => makeVideo({ viewCount: 100, title: 'Regular upload of the week' }));
    const viral = makeVideo({ viewCount: 10_000, title: 'Why 3 cats?', publishedAt: '2024-03-10T12:00:00Z' });

    const result = detectViralVideos([...normal, viral]);

    expect(result.avgViews).toBe(1090);
    expect(result.viralThreshold).toBe(3270);
    expect(result.viralRate).toBe(10);
    expect(result.viralVideos).toHaveLength(1);
    expect(result.viralVideos[0].video.id).toBe(viral.id);
    expect(result.viralVideos[0].viralScore).toBe(9.2);
    expect(result.viralVideos[0].possibleReasons.map((r) => r.key)).toEqual([
      'shortTitle',
      'numberInTitle',
      'questionFormat',
      'postedOnWeekend',
    ]);
  });

  it('keeps one decimal in the viral rate (a rare viral video is not 0%)', () => {
    const normal = Array.from({ length: 499 }, () => makeVideo({ viewCount: 100 }));
    const result = detectViralVideos([...normal, makeVideo({ viewCount: 1_000_000 })]);
    expect(result.viralVideos).toHaveLength(1);
    expect(result.viralRate).toBe(0.2);
  });

  it('returns nothing for an empty or uniform channel', () => {
    expect(detectViralVideos([])).toEqual({ viralVideos: [], viralThreshold: 0, avgViews: 0, viralRate: 0 });
    expect(detectViralVideos([makeVideo(), makeVideo()]).viralVideos).toHaveLength(0);
  });
});

describe('calculateChannelHealthScore', () => {
  it('is critical with no videos', () => {
    const result = calculateChannelHealthScore(makeChannel(), []);
    expect(result.healthRating).toBe('critical');
    expect(result.improvements).toEqual([{ key: 'needMoreVideos' }]);
  });

  it('rates a daily, highly engaged channel as thriving', () => {
    const videos = ['2024-03-01', '2024-03-02', '2024-03-03', '2024-03-04'].map((d) =>
      makeVideo({ publishedAt: `${d}T10:00:00Z`, viewCount: 1000, likeCount: 40, commentCount: 5 }),
    );
    const result = calculateChannelHealthScore(makeChannel({ subscriberCount: 10_000 }), videos);

    expect(result.metrics.uploadConsistency.score).toBe(100);
    expect(result.metrics.engagementHealth.score).toBe(100);
    expect(result.metrics.growthMomentum.score).toBe(50);
    expect(result.metrics.contentQuality.score).toBe(100);
    expect(result.metrics.audienceRetention.score).toBe(100);
    expect(result.metrics.uploadConsistency.rating).toBe('Excellent');
    expect(result.healthRating).toBe('thriving');
    expect(result.strengths.map((s) => s.key)).toEqual([
      'consistentUploads',
      'strongEngagement',
      'goodViewsToSubRatio',
    ]);
    expect(result.improvements).toEqual([]);
  });

  it('flags declining views and infrequent uploads', () => {
    const videos = [
      makeVideo({ publishedAt: '2024-03-01T00:00:00Z', viewCount: 100, likeCount: 0, commentCount: 0 }),
      makeVideo({ publishedAt: '2024-01-01T00:00:00Z', viewCount: 10_000, likeCount: 0, commentCount: 0 }),
    ];
    const result = calculateChannelHealthScore(makeChannel({ subscriberCount: 1_000_000 }), videos);
    const keys = result.improvements.map((i) => i.key);
    expect(keys).toContain('uploadMoreConsistently');
    expect(keys).toContain('viewsDeclining');
    expect(keys).toContain('improveEngagement');
    expect(result.metrics.uploadConsistency.score).toBe(0);
  });
});

describe('predictGrowth', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('derives growth from the last two 30-day windows', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2024-06-01T00:00:00Z'));

    const channel = makeChannel({ subscriberCount: 5000, viewCount: 100_000 });
    const result = predictGrowth(channel, [
      makeVideo({ publishedAt: daysAgo(10), viewCount: 1100 }),
      makeVideo({ publishedAt: daysAgo(45), viewCount: 1000 }),
    ]);

    expect(result.monthlyViewGrowthRate).toBe(10);
    expect(result.monthlySubGrowthRate).toBe(8);
    expect(result.growthTrend).toBe('growing');
    expect(result.predictions.map((p) => p.period)).toEqual(['3m', '6m', '1y', '2y']);
    // 5000 * 1.08^3
    expect(result.predictions[0].subscribers).toBe(6299);
    // Each horizon compounds from today's numbers, not from the previous horizon.
    expect(result.predictions[1].subscribers).toBe(Math.round(5000 * Math.pow(1.08, 6)));
    expect(result.predictions[2].subscribers).toBe(Math.round(5000 * Math.pow(1.08, 12)));
    expect(result.predictions[3].views).toBe(Math.round(100_000 * Math.pow(1.1, 24)));

    const subMilestone = result.milestones.find((m) => m.type === 'subscribers');
    expect(subMilestone?.target).toBe(10_000);
    expect(subMilestone?.daysAway).toBeGreaterThan(0);
  });

  it('clamps the monthly rate so one viral upload cannot project absurd numbers', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-10-18T00:00:00Z'));
    // QA case: 2.68M subscribers, one viral upload in the last 30 days (+677%/month before).
    const channel = makeChannel({ subscriberCount: 2_680_000, viewCount: 300_000_000 });
    const result = predictGrowth(channel, [
      makeVideo({ publishedAt: daysAgo(5), viewCount: 7_773_000 }),
      makeVideo({ publishedAt: daysAgo(40), viewCount: 1_000_000 }),
    ]);
    expect(result.monthlyViewGrowthRate).toBe(MAX_MONTHLY_GROWTH_RATE * 100);
    expect(result.monthlySubGrowthRate).toBe(8);
    expect(result.predictions[3].subscribers).toBe(Math.round(2_680_000 * Math.pow(1.08, 24)));
    expect(result.predictions[3].subscribers).toBeLessThan(2_680_000 * 10);
    const tenMillion = result.milestones.find((m) => m.type === 'subscribers');
    expect(tenMillion?.target).toBe(10_000_000);
    expect(tenMillion?.daysAway).toBeGreaterThan(365);

    const crash = predictGrowth(channel, [
      makeVideo({ publishedAt: daysAgo(5), viewCount: 1 }),
      makeVideo({ publishedAt: daysAgo(40), viewCount: 1_000_000 }),
    ]);
    expect(crash.monthlyViewGrowthRate).toBe(MIN_MONTHLY_GROWTH_RATE * 100);
    expect(crash.growthTrend).toBe('declining');
  });

  it('is stable with no milestones when there is no recent activity', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2024-06-01T00:00:00Z'));
    const result = predictGrowth(makeChannel(), [makeVideo({ publishedAt: '2020-01-01T00:00:00Z' })]);
    expect(result.growthTrend).toBe('stable');
    expect(result.milestones).toEqual([]);
    expect(result.predictions[3].subscribers).toBe(5000);
  });
});

describe('analyzeCategoryPerformance', () => {
  it('ranks known categories and ignores videos without one', () => {
    const result = analyzeCategoryPerformance([
      makeVideo({ categoryId: '20', viewCount: 9000, likeCount: 90, commentCount: 0 }),
      makeVideo({ categoryId: '27', viewCount: 100, likeCount: 1, commentCount: 0 }),
      makeVideo({ categoryId: '27', viewCount: 100, likeCount: 1, commentCount: 0 }),
      makeVideo({ viewCount: 50 }),
    ]);

    expect(result.categories.map((c) => c.categoryName)).toEqual(['Gaming', 'Education']);
    expect(result.categories[0]).toMatchObject({ videoCount: 1, avgViews: 9000, avgEngagement: 1 });
    expect(result.bestCategory).toEqual({ categoryId: '20', categoryName: 'Gaming' });
    expect(result.recommendations).toEqual([
      { key: 'categoryPerformsBetter', params: { categoryId: '20' } },
      { key: 'considerReducingCategory', params: { categoryId: '27' } },
    ]);
  });

  it('labels unknown category ids generically', () => {
    const result = analyzeCategoryPerformance([makeVideo({ categoryId: '999' })]);
    expect(result.categories[0].categoryName).toBe('Category 999');
    expect(result.recommendations).toEqual([]);
  });

  it('returns null best category for empty input', () => {
    expect(analyzeCategoryPerformance([])).toEqual({ categories: [], bestCategory: null, recommendations: [] });
  });
});

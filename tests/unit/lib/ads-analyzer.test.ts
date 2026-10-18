import { describe, expect, it } from 'vitest';
import {
  CPV_BENCHMARKS,
  NICHE_OPTIONS,
  REGION_MULTIPLIERS,
  REGION_OPTIONS,
  analyzeChannelForPaidPromotion,
  calculateBudgetPlan,
  calculateROIEstimate,
  calculateVideoPromotionScore,
  detectAdsIndicators,
  selectBestVideosForPromotion,
} from '@/lib/ads-analyzer';
import { makeVideo } from '../fixtures';

const channel = { id: 'UC1', title: 'Chan', thumbnailUrl: 'https://x/y.jpg', subscriberCount: 10_000 };

describe('benchmarks', () => {
  it('defines a benchmark and a dropdown option for every niche and region', () => {
    for (const { value } of NICHE_OPTIONS) {
      const b = CPV_BENCHMARKS[value];
      expect(b, value).toBeDefined();
      expect(b.cpvRange.min).toBeLessThanOrEqual(b.cpvRange.max);
      expect(b.cpcRange.min).toBeLessThanOrEqual(b.cpcRange.max);
      expect(b.cpsRange.min).toBeLessThanOrEqual(b.cpsRange.max);
    }
    for (const { value } of REGION_OPTIONS) {
      expect(REGION_MULTIPLIERS[value], value).toBeGreaterThan(0);
    }
  });
});

describe('calculateROIEstimate', () => {
  it('estimates views from the region-adjusted CPV range', () => {
    const r = calculateROIEstimate({ budget: 1000, objective: 'video_views', niche: 'finance', targetRegion: 'us' });
    expect(r.regionMultiplier).toBe(1.3);
    expect(r.resultType).toBe('views');
    expect(r.estimatedViews).toEqual({ max: 7692, mid: 3846, min: 2564 });
    expect(r.estimatedSubscribers).toBeNull();
    expect(r.estimatedClicks).toBeNull();
    expect(r.costPerResult.min).toBeCloseTo(0.13);
    expect(r.costPerResult.max).toBeCloseTo(0.39);
    expect(r.estimatedROIPercentage).toBe(-99);
    expect(r.recommendations).toEqual([
      'US/EU regions have higher CPV but better conversion rates',
      'High-competition niche - consider micro-targeting to reduce costs',
    ]);
  });

  it('estimates subscribers for audience growth', () => {
    const r = calculateROIEstimate({ budget: 1000, objective: 'audience_growth', niche: 'finance', targetRegion: 'us' });
    expect(r.resultType).toBe('subscribers');
    expect(r.estimatedSubscribers).toEqual({ max: 384, mid: 153, min: 96 });
    expect(r.estimatedROIPercentage).toBe(-96);
    expect(r.recommendations).toContain('For subscriber growth, use compelling CTAs and channel trailers');
  });

  it('estimates clicks for website traffic', () => {
    const r = calculateROIEstimate({ budget: 1000, objective: 'website_traffic', niche: 'education', targetRegion: 'latam' });
    expect(r.resultType).toBe('clicks');
    expect(r.estimatedClicks?.mid).toBe(1010);
    expect(r.estimatedROIPercentage).toBe(-70);
    expect(r.recommendations).toEqual([
      'LATAM/Asia regions offer lower CPV - good for volume',
      'Ensure your landing page is optimized for conversions',
    ]);
  });

  it('nudges very small budgets', () => {
    const r = calculateROIEstimate({ budget: 20, objective: 'video_views', niche: 'education', targetRegion: 'global' });
    expect(r.recommendations[0]).toMatch(/minimum budget/);
  });
});

describe('calculateBudgetPlan', () => {
  it('converts a subscriber goal into budget, duration and campaign type', () => {
    const r = calculateBudgetPlan({ goalType: 'subscribers', targetAmount: 100, niche: 'education', targetRegion: 'global' });
    expect(r.estimatedBudget).toEqual({ min: 100, mid: 250, max: 400 });
    expect(r.estimatedDurationDays).toEqual({ min: 4, mid: 9, max: 14 });
    expect(r.recommendedDailyBudget).toBe(10); // clamped to the $10 floor
    expect(r.recommendedCampaignType).toBe('in-stream');
    expect(r.strategyRecommendations).toContain('Create a compelling channel trailer');
  });

  it('suggests a mixed, phased campaign for large view goals', () => {
    const r = calculateBudgetPlan({ goalType: 'views', targetAmount: 200_000, niche: 'finance', targetRegion: 'asia' });
    expect(r.recommendedCampaignType).toBe('mixed');
    expect(r.recommendedDailyBudget).toBe(50); // clamped to the $50 ceiling
    expect(r.strategyRecommendations).toEqual(
      expect.arrayContaining([
        'Consider phased rollout to optimize targeting',
        'Lower CPV regions allow for more volume with the same budget',
        'Competitive niche - consider long-tail keyword targeting',
      ]),
    );
  });

  it('uses discovery ads for click goals', () => {
    const r = calculateBudgetPlan({ goalType: 'clicks', targetAmount: 10, niche: 'tech', targetRegion: 'global' });
    expect(r.recommendedCampaignType).toBe('discovery');
    expect(r.estimatedBudget.min).toBeLessThanOrEqual(r.estimatedBudget.max);
  });
});

describe('video promotion scoring', () => {
  const tutorial = makeVideo({
    title: 'How to edit videos: complete tutorial guide',
    viewCount: 5000,
    likeCount: 400,
    commentCount: 50,
    durationSeconds: 600,
    publishedAt: '2024-01-01T00:00:00Z',
  });
  const vlog = makeVideo({
    title: 'my vlog day in the life',
    viewCount: 500,
    likeCount: 2,
    commentCount: 0,
    durationSeconds: 300,
    publishedAt: '2024-01-01T00:00:00Z',
  });

  it('keeps every sub-score and the overall score within 0-100', () => {
    const s = calculateVideoPromotionScore(tutorial, 2750, 0.05);
    for (const v of [...Object.values(s.scores), s.overallScore]) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(100);
    }
    expect(s.scores.topicRelevance).toBeGreaterThan(50);
  });

  it('ranks evergreen, engaging videos above low-engagement vlogs', () => {
    const r = selectBestVideosForPromotion([vlog, tutorial], channel);
    expect(r.totalVideosAnalyzed).toBe(2);
    expect(r.rankedVideos[0].video.id).toBe(tutorial.id);
    expect(r.rankedVideos[0].overallScore).toBeGreaterThan(r.rankedVideos[1].overallScore);
    expect(r.insights.topicsWithHighEngagement).toContain('How-to/Tutorials');
  });

  it('handles a channel with no videos', () => {
    const r = selectBestVideosForPromotion([], channel);
    expect(r.rankedVideos).toEqual([]);
    expect(r.insights.avgEngagementRate).toBe(0);
  });
});

describe('paid promotion detector', () => {
  const metrics = {
    avgEngagementRate: 0.045,
    avgLikeToViewRatio: 0.04,
    avgCommentToViewRatio: 0.005,
    viewsToSubsRatio: 1,
    avgViewsPerVideo: 1000,
  };

  it('reports no indicators for an organic video', () => {
    const d = detectAdsIndicators(makeVideo({ viewCount: 1000, likeCount: 40, commentCount: 5 }), metrics);
    expect(d.indicators).toEqual([]);
    expect(d.paidPromotionProbability).toBe(0);
    expect(d.confidenceLevel).toBe('low');
    expect(d.analysis).toMatch(/No indicators/);
  });

  it('stacks indicators for a view spike with very low engagement', () => {
    const d = detectAdsIndicators(
      makeVideo({ viewCount: 6000, likeCount: 30, commentCount: 0, publishedAt: '2020-01-01T00:00:00Z' }),
      metrics,
    );
    expect(d.indicators.map((i) => i.type)).toEqual([
      'view_spike',
      'low_engagement',
      'comment_ratio',
      'like_ratio',
      'velocity_anomaly',
    ]);
    expect(d.indicators[0].severity).toBe('high');
    expect(d.paidPromotionProbability).toBe(100);
    expect(d.confidenceLevel).toBe('high');
    expect(d.analysis).toMatch(/^Strong indicators/);
  });

  it('assesses a whole channel', () => {
    const organic = Array.from({ length: 9 }, () => makeVideo({ viewCount: 1000, likeCount: 40, commentCount: 5 }));
    expect(analyzeChannelForPaidPromotion(organic, channel)).toMatchObject({
      overallAssessment: 'likely_organic',
      flaggedVideos: [],
      summary: 'Channel metrics appear mostly organic. No anomalies detected.',
    });

    const spike = makeVideo({ viewCount: 20_000, likeCount: 10, commentCount: 0, publishedAt: '2020-01-01T00:00:00Z' });
    const result = analyzeChannelForPaidPromotion([...organic, spike], channel);
    expect(result.flaggedVideos.map((f) => f.video.id)).toEqual([spike.id]);
    expect(result.overallAssessment).toBe('mixed_signals');
    expect(result.channelMetrics.avgViewsPerVideo).toBe(2900);
  });
});

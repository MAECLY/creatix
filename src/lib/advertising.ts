// Advertising Analysis Module
// Provides tools for analyzing advertising potential and detecting ad usage

import type { AnalyticsData, YouTubeVideo } from './youtube';

// Types for advertising analysis
export type RecommendationType = 'yes' | 'no' | 'conditional';
export type AdProbability = 'high' | 'medium' | 'low';
export type ChannelPhase = 'startup' | 'growth' | 'established' | 'mature';

export interface ShouldAdvertiseResult {
  recommendation: RecommendationType;
  confidence: number; // 0-100
  channelPhase: ChannelPhase;
  growthVelocity: {
    monthlyGrowthRate: number;
    isStagnant: boolean;
    trend: 'declining' | 'stable' | 'growing' | 'accelerating';
  };
  contentMarketFit: {
    engagementVsAverage: number; // ratio vs industry average (1.0 = average)
    subscriberToViewRatio: number;
    rating: 'poor' | 'average' | 'good' | 'excellent';
  };
  reasons: string[];
  suggestions: AdvertisingSuggestion[];
  estimatedROI: {
    costPerSubscriber: number;
    expectedNewSubscribers: number;
    breakEvenDays: number;
  } | null;
}

export interface AdvertisingSuggestion {
  type: 'boost_video' | 'awareness_campaign' | 'focus_organic' | 'wait';
  priority: 'high' | 'medium' | 'low';
  titleKey: string;
  descriptionKey: string;
  videoId?: string;
  videoTitle?: string;
  estimatedBudget?: { min: number; max: number };
}

export interface AdDetectionResult {
  probability: AdProbability;
  confidence: number; // 0-100
  indicators: AdIndicator[];
  suspiciousVideos: SuspiciousVideo[];
  overallPattern: 'organic' | 'mixed' | 'promoted';
  summary: {
    totalIndicators: number;
    strongIndicators: number;
    videosWithSpikes: number;
  };
}

export interface AdIndicator {
  type: 'view_spike' | 'low_engagement' | 'atypical_ratio' | 'growth_pattern' | 'retention_estimate';
  weight: number; // 0-100
  detected: boolean;
  value: number;
  threshold: number;
  descriptionKey: string;
}

export interface SuspiciousVideo {
  id: string;
  title: string;
  views: number;
  avgChannelViews: number;
  spikeMultiplier: number;
  engagementRate: number;
  avgEngagementRate: number;
  reasons: string[];
}

export interface AdInvestmentOptimization {
  bestVideosToPromote: VideoPromoCandidate[];
  budgetAllocation: BudgetAllocation;
  projections: ROIProjection[];
  recommendations: string[];
}

export interface VideoPromoCandidate {
  id: string;
  title: string;
  thumbnailUrl: string;
  currentViews: number;
  engagementRate: number;
  potentialScore: number; // 0-100
  reasons: string[];
  suggestedBudget: { min: number; max: number };
  expectedROI: number;
}

export interface BudgetAllocation {
  totalBudget: number;
  allocation: {
    videoId: string;
    videoTitle: string;
    amount: number;
    percentage: number;
  }[];
}

export interface ROIProjection {
  budget: number;
  expectedViews: number;
  expectedSubscribers: number;
  costPerView: number;
  costPerSubscriber: number;
  breakEvenDays: number;
}

// Industry averages for comparison
const INDUSTRY_AVERAGES = {
  engagementRate: 3.5, // likes + comments / views * 100
  subscriberToViewRatio: 0.02, // 2% of views convert to action
  viewsToSubRatio: 100, // 100 views per subscriber
  cpm: 2.5, // USD per 1000 views
  cps: 0.5, // USD per subscriber (cost per subscriber from ads)
};

// Channel phase thresholds
const PHASE_THRESHOLDS = {
  startup: { maxSubs: 1000 },
  growth: { maxSubs: 10000 },
  established: { maxSubs: 100000 },
  mature: { minSubs: 100000 },
};

/**
 * Determines if a channel should invest in advertising
 */
export function shouldAdvertise(
  analytics: AnalyticsData,
  videos: YouTubeVideo[]
): ShouldAdvertiseResult {
  const subscribers = analytics.channel.subscriberCount;
  const _totalViews = analytics.totalViews;
  const _totalVideos = analytics.totalVideos;

  // Calculate channel phase
  const channelPhase = getChannelPhase(subscribers);

  // Calculate growth velocity
  const growthVelocity = calculateGrowthVelocity(analytics, videos);

  // Calculate content-market fit
  const contentMarketFit = calculateContentMarketFit(analytics, videos);

  // Generate reasons and suggestions
  const { reasons, suggestions, recommendation, confidence } = generateRecommendation(
    channelPhase,
    growthVelocity,
    contentMarketFit,
    analytics,
    videos
  );

  // Calculate estimated ROI if recommendation is positive
  const estimatedROI =
    recommendation !== 'no'
      ? calculateEstimatedROI(subscribers, growthVelocity.monthlyGrowthRate, contentMarketFit)
      : null;

  return {
    recommendation,
    confidence,
    channelPhase,
    growthVelocity,
    contentMarketFit,
    reasons,
    suggestions,
    estimatedROI,
  };
}

/**
 * Detects if a channel is using paid advertising
 */
export function detectAdUsage(
  analytics: AnalyticsData,
  videos: YouTubeVideo[]
): AdDetectionResult {
  const indicators: AdIndicator[] = [];
  const suspiciousVideos: SuspiciousVideo[] = [];

  // Calculate channel averages
  const avgViews = analytics.avgViews;
  const avgEngagement = calculateAverageEngagement(videos);

  // Indicator 1: View spikes (30% weight)
  const viewSpikeIndicator = detectViewSpikes(videos, avgViews);
  indicators.push(viewSpikeIndicator);

  // Indicator 2: Low engagement ratio (25% weight)
  const lowEngagementIndicator = detectLowEngagement(videos, avgEngagement);
  indicators.push(lowEngagementIndicator);

  // Indicator 3: Atypical view-to-subscriber ratio (20% weight)
  const atypicalRatioIndicator = detectAtypicalRatio(analytics);
  indicators.push(atypicalRatioIndicator);

  // Indicator 4: Non-organic growth pattern (15% weight)
  const growthPatternIndicator = detectNonOrganicGrowth(analytics, videos);
  indicators.push(growthPatternIndicator);

  // Indicator 5: Estimated low retention (10% weight)
  const retentionIndicator = estimateRetention(videos);
  indicators.push(retentionIndicator);

  // Find suspicious videos
  const suspicious = findSuspiciousVideos(videos, avgViews, avgEngagement);
  suspiciousVideos.push(...suspicious);

  // Calculate overall probability
  const totalWeight = indicators.reduce((sum, i) => sum + (i.detected ? i.weight : 0), 0);
  const maxWeight = indicators.reduce((sum, i) => sum + i.weight, 0);
  const probabilityScore = (totalWeight / maxWeight) * 100;

  const probability: AdProbability =
    probabilityScore >= 60 ? 'high' : probabilityScore >= 30 ? 'medium' : 'low';

  const confidence = Math.min(100, Math.round(probabilityScore * 1.2));

  const strongIndicators = indicators.filter((i) => i.detected && i.weight >= 20).length;

  return {
    probability,
    confidence,
    indicators,
    suspiciousVideos,
    overallPattern:
      probabilityScore >= 50 ? 'promoted' : probabilityScore >= 20 ? 'mixed' : 'organic',
    summary: {
      totalIndicators: indicators.filter((i) => i.detected).length,
      strongIndicators,
      videosWithSpikes: suspiciousVideos.length,
    },
  };
}

/**
 * Optimizes advertising investment (VIP feature)
 */
export function optimizeAdInvestment(
  analytics: AnalyticsData,
  videos: YouTubeVideo[],
  budget: number = 100
): AdInvestmentOptimization {
  // Find best videos to promote
  const candidates = findBestVideosToPromote(videos, analytics.avgViews);

  // Generate budget allocation
  const allocation = generateBudgetAllocation(candidates, budget);

  // Calculate ROI projections
  const projections = calculateROIProjections(budget, analytics);

  // Generate recommendations
  const recommendations = generateInvestmentRecommendations(
    candidates,
    analytics,
    budget
  );

  return {
    bestVideosToPromote: candidates,
    budgetAllocation: allocation,
    projections,
    recommendations,
  };
}

// Helper functions

function getChannelPhase(subscribers: number): ChannelPhase {
  if (subscribers < PHASE_THRESHOLDS.startup.maxSubs) return 'startup';
  if (subscribers < PHASE_THRESHOLDS.growth.maxSubs) return 'growth';
  if (subscribers < PHASE_THRESHOLDS.established.maxSubs) return 'established';
  return 'mature';
}

function calculateGrowthVelocity(
  analytics: AnalyticsData,
  videos: YouTubeVideo[]
): ShouldAdvertiseResult['growthVelocity'] {
  // Calculate views from last 3 months vs previous 3 months
  const now = new Date();
  const threeMonthsAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
  const sixMonthsAgo = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);

  const recentVideos = videos.filter(
    (v) => new Date(v.publishedAt) > threeMonthsAgo
  );
  const olderVideos = videos.filter(
    (v) =>
      new Date(v.publishedAt) > sixMonthsAgo &&
      new Date(v.publishedAt) <= threeMonthsAgo
  );

  const recentViews = recentVideos.reduce((sum, v) => sum + v.viewCount, 0);
  const olderViews = olderVideos.reduce((sum, v) => sum + v.viewCount, 0);

  const monthlyGrowthRate =
    olderViews > 0 ? ((recentViews - olderViews) / olderViews) * 100 : 0;

  const isStagnant = monthlyGrowthRate < 2;

  let trend: 'declining' | 'stable' | 'growing' | 'accelerating';
  if (monthlyGrowthRate < -5) trend = 'declining';
  else if (monthlyGrowthRate < 5) trend = 'stable';
  else if (monthlyGrowthRate < 20) trend = 'growing';
  else trend = 'accelerating';

  return {
    monthlyGrowthRate: Math.round(monthlyGrowthRate * 10) / 10,
    isStagnant,
    trend,
  };
}

function calculateContentMarketFit(
  analytics: AnalyticsData,
  videos: YouTubeVideo[]
): ShouldAdvertiseResult['contentMarketFit'] {
  const avgEngagement = calculateAverageEngagement(videos);
  const engagementVsAverage = avgEngagement / INDUSTRY_AVERAGES.engagementRate;

  const subscriberToViewRatio =
    analytics.totalViews > 0
      ? analytics.channel.subscriberCount / analytics.totalViews
      : 0;

  let rating: 'poor' | 'average' | 'good' | 'excellent';
  if (engagementVsAverage < 0.5) rating = 'poor';
  else if (engagementVsAverage < 1.0) rating = 'average';
  else if (engagementVsAverage < 1.5) rating = 'good';
  else rating = 'excellent';

  return {
    engagementVsAverage: Math.round(engagementVsAverage * 100) / 100,
    subscriberToViewRatio: Math.round(subscriberToViewRatio * 10000) / 10000,
    rating,
  };
}

function calculateAverageEngagement(videos: YouTubeVideo[]): number {
  if (videos.length === 0) return 0;

  const totalEngagement = videos.reduce((sum, v) => {
    const engagement =
      v.viewCount > 0
        ? ((v.likeCount + v.commentCount) / v.viewCount) * 100
        : 0;
    return sum + engagement;
  }, 0);

  return totalEngagement / videos.length;
}

function generateRecommendation(
  phase: ChannelPhase,
  growth: ShouldAdvertiseResult['growthVelocity'],
  fit: ShouldAdvertiseResult['contentMarketFit'],
  analytics: AnalyticsData,
  videos: YouTubeVideo[]
): {
  reasons: string[];
  suggestions: AdvertisingSuggestion[];
  recommendation: RecommendationType;
  confidence: number;
} {
  const reasons: string[] = [];
  const suggestions: AdvertisingSuggestion[] = [];
  let score = 50; // Start neutral

  // Phase-based adjustments
  if (phase === 'startup') {
    reasons.push('reasonStartup');
    score -= 20;
    suggestions.push({
      type: 'focus_organic',
      priority: 'high',
      titleKey: 'focusOrganic',
      descriptionKey: 'focusOrganicDesc',
    });
  } else if (phase === 'growth') {
    reasons.push('reasonGrowth');
    score += 10;
  } else if (phase === 'established') {
    reasons.push('reasonEstablished');
    score += 15;
  }

  // Growth-based adjustments
  if (growth.isStagnant) {
    reasons.push('reasonStagnant');
    score += 15;
    suggestions.push({
      type: 'awareness_campaign',
      priority: 'medium',
      titleKey: 'awarenessCampaign',
      descriptionKey: 'awarenessCampaignDesc',
      estimatedBudget: { min: 50, max: 200 },
    });
  } else if (growth.trend === 'accelerating') {
    reasons.push('reasonAccelerating');
    score -= 10;
  }

  // Content-market fit adjustments
  if (fit.rating === 'excellent') {
    reasons.push('reasonExcellentFit');
    score += 20;
  } else if (fit.rating === 'good') {
    reasons.push('reasonGoodFit');
    score += 10;
  } else if (fit.rating === 'poor') {
    reasons.push('reasonPoorFit');
    score -= 25;
    suggestions.push({
      type: 'focus_organic',
      priority: 'high',
      titleKey: 'improveContent',
      descriptionKey: 'improveContentDesc',
    });
  }

  // Find viral candidates
  const viralCandidates = findViralCandidates(videos, analytics.avgViews);
  if (viralCandidates.length > 0) {
    reasons.push('reasonViralCandidates');
    score += 10;
    viralCandidates.slice(0, 2).forEach((v) => {
      suggestions.push({
        type: 'boost_video',
        priority: 'high',
        titleKey: 'boostVideo',
        descriptionKey: 'boostVideoDesc',
        videoId: v.id,
        videoTitle: v.title,
        estimatedBudget: { min: 20, max: 100 },
      });
    });
  }

  // Determine final recommendation
  let recommendation: RecommendationType;
  if (score >= 65) recommendation = 'yes';
  else if (score >= 40) recommendation = 'conditional';
  else recommendation = 'no';

  const confidence = Math.min(100, Math.max(0, Math.abs(score - 50) * 2));

  return { reasons, suggestions, recommendation, confidence };
}

function findViralCandidates(
  videos: YouTubeVideo[],
  avgViews: number
): YouTubeVideo[] {
  return videos
    .filter((v) => {
      const engagement =
        v.viewCount > 0
          ? ((v.likeCount + v.commentCount) / v.viewCount) * 100
          : 0;
      return v.viewCount > avgViews * 1.5 && engagement > 3;
    })
    .slice(0, 5);
}

function calculateEstimatedROI(
  subscribers: number,
  growthRate: number,
  fit: ShouldAdvertiseResult['contentMarketFit']
): ShouldAdvertiseResult['estimatedROI'] {
  // Base cost per subscriber adjusted by fit
  const fitMultiplier =
    fit.rating === 'excellent' ? 0.7 : fit.rating === 'good' ? 0.85 : 1.2;
  const costPerSubscriber = INDUSTRY_AVERAGES.cps * fitMultiplier;

  // Expected new subscribers for $100 budget
  const budget = 100;
  const expectedNewSubscribers = Math.round(budget / costPerSubscriber);

  // Break-even calculation (days until ads pay for themselves via monetization)
  const monthlyRevenuePerSub = 0.05; // Rough estimate
  const breakEvenDays = Math.round(
    (costPerSubscriber / monthlyRevenuePerSub) * 30
  );

  return {
    costPerSubscriber: Math.round(costPerSubscriber * 100) / 100,
    expectedNewSubscribers,
    breakEvenDays,
  };
}

// Ad Detection Helper Functions

function detectViewSpikes(
  videos: YouTubeVideo[],
  avgViews: number
): AdIndicator {
  const spikeThreshold = avgViews * 5;
  const videosWithSpikes = videos.filter((v) => v.viewCount > spikeThreshold);
  const detected = videosWithSpikes.length > 0;

  return {
    type: 'view_spike',
    weight: 30,
    detected,
    value: videosWithSpikes.length,
    threshold: 1,
    descriptionKey: detected ? 'viewSpikeDetected' : 'viewSpikeNormal',
  };
}

function detectLowEngagement(
  videos: YouTubeVideo[],
  avgEngagement: number
): AdIndicator {
  const lowEngagementVideos = videos.filter((v) => {
    const engagement =
      v.viewCount > 0
        ? ((v.likeCount + v.commentCount) / v.viewCount) * 100
        : 0;
    return v.viewCount > 10000 && engagement < avgEngagement * 0.3;
  });

  const detected = lowEngagementVideos.length > 0;

  return {
    type: 'low_engagement',
    weight: 25,
    detected,
    value: lowEngagementVideos.length,
    threshold: 1,
    descriptionKey: detected ? 'lowEngagementDetected' : 'lowEngagementNormal',
  };
}

function detectAtypicalRatio(analytics: AnalyticsData): AdIndicator {
  const ratio =
    analytics.channel.subscriberCount > 0
      ? analytics.totalViews / analytics.channel.subscriberCount
      : 0;

  // Atypical if views per subscriber is very high (could indicate promoted content)
  const detected = ratio > 500;

  return {
    type: 'atypical_ratio',
    weight: 20,
    detected,
    value: Math.round(ratio),
    threshold: 500,
    descriptionKey: detected ? 'atypicalRatioDetected' : 'atypicalRatioNormal',
  };
}

function detectNonOrganicGrowth(
  analytics: AnalyticsData,
  videos: YouTubeVideo[]
): AdIndicator {
  // Check for sudden jumps in views between videos
  const sortedVideos = [...videos].sort(
    (a, b) => new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime()
  );

  let suddenJumps = 0;
  for (let i = 1; i < sortedVideos.length; i++) {
    const prev = sortedVideos[i - 1].viewCount;
    const curr = sortedVideos[i].viewCount;
    if (prev > 0 && curr > prev * 10) {
      suddenJumps++;
    }
  }

  const detected = suddenJumps >= 2;

  return {
    type: 'growth_pattern',
    weight: 15,
    detected,
    value: suddenJumps,
    threshold: 2,
    descriptionKey: detected ? 'growthPatternDetected' : 'growthPatternNormal',
  };
}

function estimateRetention(videos: YouTubeVideo[]): AdIndicator {
  // Estimate retention based on likes-to-views ratio
  // Low retention often indicates promoted content not resonating
  const avgLikeRatio =
    videos.reduce((sum, v) => {
      return sum + (v.viewCount > 0 ? v.likeCount / v.viewCount : 0);
    }, 0) / videos.length;

  // Industry average is around 4% like ratio
  const detected = avgLikeRatio < 0.01; // Less than 1% is suspicious

  return {
    type: 'retention_estimate',
    weight: 10,
    detected,
    value: Math.round(avgLikeRatio * 10000) / 100,
    threshold: 1,
    descriptionKey: detected ? 'retentionLow' : 'retentionNormal',
  };
}

function findSuspiciousVideos(
  videos: YouTubeVideo[],
  avgViews: number,
  avgEngagement: number
): SuspiciousVideo[] {
  return videos
    .filter((v) => {
      const spikeMultiplier = v.viewCount / avgViews;
      const engagement =
        v.viewCount > 0
          ? ((v.likeCount + v.commentCount) / v.viewCount) * 100
          : 0;
      return spikeMultiplier > 3 && engagement < avgEngagement * 0.5;
    })
    .map((v) => {
      const engagement =
        v.viewCount > 0
          ? ((v.likeCount + v.commentCount) / v.viewCount) * 100
          : 0;
      const reasons: string[] = [];

      if (v.viewCount > avgViews * 5) reasons.push('extremeViewSpike');
      if (engagement < avgEngagement * 0.3) reasons.push('veryLowEngagement');
      if (v.likeCount / v.viewCount < 0.01) reasons.push('lowLikeRatio');

      return {
        id: v.id,
        title: v.title,
        views: v.viewCount,
        avgChannelViews: avgViews,
        spikeMultiplier: Math.round((v.viewCount / avgViews) * 10) / 10,
        engagementRate: Math.round(engagement * 100) / 100,
        avgEngagementRate: Math.round(avgEngagement * 100) / 100,
        reasons,
      };
    })
    .slice(0, 5);
}

// Ad Investment Optimizer Functions

function findBestVideosToPromote(
  videos: YouTubeVideo[],
  avgViews: number
): VideoPromoCandidate[] {
  return videos
    .map((v) => {
      const engagement =
        v.viewCount > 0
          ? ((v.likeCount + v.commentCount) / v.viewCount) * 100
          : 0;

      // Calculate potential score based on multiple factors
      let score = 50;
      const reasons: string[] = [];

      // High engagement is good
      if (engagement > 5) {
        score += 20;
        reasons.push('highEngagement');
      } else if (engagement > 3) {
        score += 10;
        reasons.push('goodEngagement');
      }

      // Videos performing above average
      if (v.viewCount > avgViews * 1.5) {
        score += 15;
        reasons.push('aboveAvgViews');
      }

      // Recent videos are better for promotion
      const ageInDays =
        (Date.now() - new Date(v.publishedAt).getTime()) / (1000 * 60 * 60 * 24);
      if (ageInDays < 30) {
        score += 15;
        reasons.push('recentVideo');
      } else if (ageInDays < 90) {
        score += 5;
        reasons.push('fairlyRecent');
      }

      // Good like-to-dislike ratio (estimated from like count)
      if (v.likeCount > 100 && v.viewCount > 0) {
        const likeRatio = v.likeCount / v.viewCount;
        if (likeRatio > 0.05) {
          score += 10;
          reasons.push('highLikeRatio');
        }
      }

      // Expected ROI calculation
      const expectedROI = Math.round((score / 100) * 3 * 100) / 100; // 0-3x ROI range

      return {
        id: v.id,
        title: v.title,
        thumbnailUrl: v.thumbnailUrl,
        currentViews: v.viewCount,
        engagementRate: Math.round(engagement * 100) / 100,
        potentialScore: Math.min(100, score),
        reasons,
        suggestedBudget: {
          min: 20,
          max: score > 70 ? 150 : score > 50 ? 100 : 50,
        },
        expectedROI,
      };
    })
    .filter((v) => v.potentialScore > 40)
    .sort((a, b) => b.potentialScore - a.potentialScore)
    .slice(0, 5);
}

function generateBudgetAllocation(
  candidates: VideoPromoCandidate[],
  budget: number
): BudgetAllocation {
  const totalScore = candidates.reduce((sum, c) => sum + c.potentialScore, 0);

  const allocation = candidates.map((c) => ({
    videoId: c.id,
    videoTitle: c.title,
    amount: Math.round((c.potentialScore / totalScore) * budget * 100) / 100,
    percentage: Math.round((c.potentialScore / totalScore) * 100),
  }));

  return {
    totalBudget: budget,
    allocation,
  };
}

function calculateROIProjections(
  _budget: number,
  _analytics: AnalyticsData
): ROIProjection[] {
  const budgets = [25, 50, 100, 250, 500];

  return budgets.map((b) => {
    // Average CPV (cost per view) for YouTube ads
    const cpv = 0.02; // $0.02 per view
    const expectedViews = Math.round(b / cpv);

    // Conversion rate to subscribers (typically 1-3%)
    const conversionRate = 0.015;
    const expectedSubscribers = Math.round(expectedViews * conversionRate);

    // Calculate break-even based on estimated revenue
    const revenuePerView = 0.002; // $2 CPM
    const dailyViews = expectedViews / 30; // Spread over 30 days
    const dailyRevenue = dailyViews * revenuePerView;
    const breakEvenDays =
      dailyRevenue > 0 ? Math.round(b / dailyRevenue) : 999;

    return {
      budget: b,
      expectedViews,
      expectedSubscribers,
      costPerView: cpv,
      costPerSubscriber:
        expectedSubscribers > 0
          ? Math.round((b / expectedSubscribers) * 100) / 100
          : 0,
      breakEvenDays: Math.min(breakEvenDays, 365),
    };
  });
}

function generateInvestmentRecommendations(
  candidates: VideoPromoCandidate[],
  analytics: AnalyticsData,
  budget: number
): string[] {
  const recommendations: string[] = [];

  if (candidates.length === 0) {
    recommendations.push('noGoodCandidates');
    return recommendations;
  }

  const topCandidate = candidates[0];

  if (topCandidate.potentialScore > 70) {
    recommendations.push('strongCandidate');
  }

  if (budget < 50) {
    recommendations.push('lowBudgetWarning');
  } else if (budget > 200) {
    recommendations.push('considerSplitting');
  }

  if (analytics.channel.subscriberCount < 1000) {
    recommendations.push('buildAudienceFirst');
  }

  const recentHighPerformers = candidates.filter(
    (c) => c.reasons.includes('recentVideo') && c.potentialScore > 60
  );
  if (recentHighPerformers.length > 0) {
    recommendations.push('promoteRecent');
  }

  return recommendations;
}

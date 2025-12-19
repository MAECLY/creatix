// Ads Analyzer Utility Functions and Algorithms

import type {
  AdsNicheCategory,
  AdsTargetRegion,
  CPVBenchmark,
  ROIEstimatorInput,
  ROIEstimatorResult,
  BudgetPlannerInput,
  BudgetPlannerResult,
  VideoPromotionScore,
  VideoScoreBreakdown,
  VideoSelectorResult,
  VideoSelectorInsights,
  VideoAdsDetection,
  AdsDetectorResult,
  AdsIndicator,
  IndicatorSeverity,
  ChannelAdsMetrics,
  OverallAssessment,
  PromotionTier,
  CampaignType,
  EstimateRange,
  VideoFormat,
} from '@/types/ads-analyzer';

// ============================================
// CPV BENCHMARKS BY NICHE
// ============================================

export const CPV_BENCHMARKS: Record<AdsNicheCategory, CPVBenchmark> = {
  finance: {
    niche: 'finance',
    cpvRange: { min: 0.10, max: 0.30 },
    cpcRange: { min: 1.50, max: 5.00 },
    cpsRange: { min: 2.00, max: 8.00 },
  },
  tech: {
    niche: 'tech',
    cpvRange: { min: 0.08, max: 0.20 },
    cpcRange: { min: 1.00, max: 3.00 },
    cpsRange: { min: 1.50, max: 5.00 },
  },
  education: {
    niche: 'education',
    cpvRange: { min: 0.06, max: 0.15 },
    cpcRange: { min: 0.80, max: 2.50 },
    cpsRange: { min: 1.00, max: 4.00 },
  },
  business: {
    niche: 'business',
    cpvRange: { min: 0.08, max: 0.25 },
    cpcRange: { min: 1.20, max: 4.00 },
    cpsRange: { min: 1.80, max: 6.00 },
  },
  health: {
    niche: 'health',
    cpvRange: { min: 0.07, max: 0.18 },
    cpcRange: { min: 1.00, max: 3.50 },
    cpsRange: { min: 1.50, max: 5.00 },
  },
  travel: {
    niche: 'travel',
    cpvRange: { min: 0.05, max: 0.12 },
    cpcRange: { min: 0.60, max: 2.00 },
    cpsRange: { min: 1.00, max: 3.50 },
  },
  food: {
    niche: 'food',
    cpvRange: { min: 0.04, max: 0.10 },
    cpcRange: { min: 0.50, max: 1.50 },
    cpsRange: { min: 0.80, max: 2.50 },
  },
  gaming: {
    niche: 'gaming',
    cpvRange: { min: 0.02, max: 0.08 },
    cpcRange: { min: 0.50, max: 1.50 },
    cpsRange: { min: 0.50, max: 2.00 },
  },
  entertainment: {
    niche: 'entertainment',
    cpvRange: { min: 0.03, max: 0.10 },
    cpcRange: { min: 0.30, max: 1.00 },
    cpsRange: { min: 0.80, max: 2.50 },
  },
  lifestyle: {
    niche: 'lifestyle',
    cpvRange: { min: 0.04, max: 0.12 },
    cpcRange: { min: 0.50, max: 1.80 },
    cpsRange: { min: 0.90, max: 3.00 },
  },
  music: {
    niche: 'music',
    cpvRange: { min: 0.02, max: 0.06 },
    cpcRange: { min: 0.30, max: 1.00 },
    cpsRange: { min: 0.40, max: 1.50 },
  },
  sports: {
    niche: 'sports',
    cpvRange: { min: 0.04, max: 0.12 },
    cpcRange: { min: 0.50, max: 1.50 },
    cpsRange: { min: 0.80, max: 2.50 },
  },
  news: {
    niche: 'news',
    cpvRange: { min: 0.03, max: 0.08 },
    cpcRange: { min: 0.40, max: 1.20 },
    cpsRange: { min: 0.60, max: 2.00 },
  },
  beauty: {
    niche: 'beauty',
    cpvRange: { min: 0.05, max: 0.15 },
    cpcRange: { min: 0.70, max: 2.50 },
    cpsRange: { min: 1.00, max: 4.00 },
  },
  automotive: {
    niche: 'automotive',
    cpvRange: { min: 0.08, max: 0.22 },
    cpcRange: { min: 1.00, max: 3.50 },
    cpsRange: { min: 1.50, max: 5.00 },
  },
  other: {
    niche: 'other',
    cpvRange: { min: 0.04, max: 0.12 },
    cpcRange: { min: 0.50, max: 1.50 },
    cpsRange: { min: 0.80, max: 3.00 },
  },
};

// ============================================
// REGION MULTIPLIERS
// ============================================

export const REGION_MULTIPLIERS: Record<AdsTargetRegion, number> = {
  global: 1.0,
  us: 1.3,
  eu: 1.2,
  latam: 0.6,
  asia: 0.7,
};

// ============================================
// ROI ESTIMATOR
// ============================================

export function calculateROIEstimate(input: ROIEstimatorInput): ROIEstimatorResult {
  const benchmark = CPV_BENCHMARKS[input.niche];
  const regionMultiplier = REGION_MULTIPLIERS[input.targetRegion];

  // Adjust CPV/CPC/CPS by region
  const adjustedCpv = {
    min: benchmark.cpvRange.min * regionMultiplier,
    max: benchmark.cpvRange.max * regionMultiplier,
  };
  const adjustedCpc = {
    min: benchmark.cpcRange.min * regionMultiplier,
    max: benchmark.cpcRange.max * regionMultiplier,
  };
  const adjustedCps = {
    min: benchmark.cpsRange.min * regionMultiplier,
    max: benchmark.cpsRange.max * regionMultiplier,
  };

  // Calculate estimates based on objective
  const estimatedViews: EstimateRange = {
    max: Math.floor(input.budget / adjustedCpv.min),
    mid: Math.floor(input.budget / ((adjustedCpv.min + adjustedCpv.max) / 2)),
    min: Math.floor(input.budget / adjustedCpv.max),
  };

  let estimatedSubscribers: EstimateRange | null = null;
  let estimatedClicks: EstimateRange | null = null;
  let costPerResult: EstimateRange;
  let resultType: 'views' | 'subscribers' | 'clicks';

  switch (input.objective) {
    case 'audience_growth':
      estimatedSubscribers = {
        max: Math.floor(input.budget / adjustedCps.min),
        mid: Math.floor(input.budget / ((adjustedCps.min + adjustedCps.max) / 2)),
        min: Math.floor(input.budget / adjustedCps.max),
      };
      costPerResult = {
        min: adjustedCps.min,
        mid: (adjustedCps.min + adjustedCps.max) / 2,
        max: adjustedCps.max,
      };
      resultType = 'subscribers';
      break;

    case 'website_traffic':
      estimatedClicks = {
        max: Math.floor(input.budget / adjustedCpc.min),
        mid: Math.floor(input.budget / ((adjustedCpc.min + adjustedCpc.max) / 2)),
        min: Math.floor(input.budget / adjustedCpc.max),
      };
      costPerResult = {
        min: adjustedCpc.min,
        mid: (adjustedCpc.min + adjustedCpc.max) / 2,
        max: adjustedCpc.max,
      };
      resultType = 'clicks';
      break;

    case 'video_views':
    default:
      costPerResult = {
        min: adjustedCpv.min,
        mid: (adjustedCpv.min + adjustedCpv.max) / 2,
        max: adjustedCpv.max,
      };
      resultType = 'views';
      break;
  }

  // Generate recommendations
  const recommendations = generateROIRecommendations(input, benchmark, regionMultiplier);

  // Estimate ROI percentage (simplified - based on potential value of results)
  const estimatedROIPercentage = calculateEstimatedROI(input, estimatedViews, estimatedSubscribers, estimatedClicks);

  return {
    budget: input.budget,
    objective: input.objective,
    niche: input.niche,
    region: input.targetRegion,
    estimatedViews,
    estimatedSubscribers,
    estimatedClicks,
    costPerResult,
    resultType,
    estimatedROIPercentage,
    benchmarkUsed: benchmark,
    regionMultiplier,
    recommendations,
  };
}

function generateROIRecommendations(
  input: ROIEstimatorInput,
  benchmark: CPVBenchmark,
  regionMultiplier: number
): string[] {
  const recommendations: string[] = [];

  // Budget recommendations
  if (input.budget < 50) {
    recommendations.push('Consider a minimum budget of $50-100 for meaningful results');
  }

  // Region recommendations
  if (regionMultiplier < 0.8) {
    recommendations.push('LATAM/Asia regions offer lower CPV - good for volume');
  } else if (regionMultiplier > 1.2) {
    recommendations.push('US/EU regions have higher CPV but better conversion rates');
  }

  // Niche recommendations
  if (benchmark.cpvRange.max > 0.15) {
    recommendations.push('High-competition niche - consider micro-targeting to reduce costs');
  }

  // Objective recommendations
  if (input.objective === 'audience_growth') {
    recommendations.push('For subscriber growth, use compelling CTAs and channel trailers');
  } else if (input.objective === 'website_traffic') {
    recommendations.push('Ensure your landing page is optimized for conversions');
  }

  return recommendations;
}

function calculateEstimatedROI(
  input: ROIEstimatorInput,
  views: EstimateRange,
  subs: EstimateRange | null,
  clicks: EstimateRange | null
): number {
  // Simplified ROI calculation based on estimated value
  // Real ROI depends on monetization, conversions, etc.

  switch (input.objective) {
    case 'audience_growth':
      // Assume $0.10-0.50 value per subscriber
      if (subs) {
        const estimatedValue = subs.mid * 0.25;
        return Math.round(((estimatedValue - input.budget) / input.budget) * 100);
      }
      break;
    case 'website_traffic':
      // Assume 2-5% conversion rate, $5-20 per conversion
      if (clicks) {
        const conversions = clicks.mid * 0.03; // 3% conversion
        const estimatedValue = conversions * 10; // $10 per conversion
        return Math.round(((estimatedValue - input.budget) / input.budget) * 100);
      }
      break;
    case 'video_views':
      // Assume $1-3 CPM from AdSense
      const estimatedAdRevenue = (views.mid / 1000) * 2; // $2 CPM
      return Math.round(((estimatedAdRevenue - input.budget) / input.budget) * 100);
  }

  return 0;
}

// ============================================
// VIDEO SELECTOR ALGORITHM
// ============================================

interface VideoData {
  id: string;
  title: string;
  thumbnailUrl: string;
  publishedAt: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  durationSeconds: number;
  tags?: string[];
}

interface ChannelData {
  id: string;
  title: string;
  thumbnailUrl: string;
  subscriberCount: number;
}

const SCORE_WEIGHTS = {
  engagementRate: 0.25,
  viewVelocity: 0.20,
  topicRelevance: 0.15,
  thumbnailQuality: 0.15,
  contentLength: 0.15,
  recency: 0.10,
};

export function calculateVideoPromotionScore(
  video: VideoData,
  channelAvgViews: number,
  channelAvgEngagement: number
): VideoPromotionScore {
  const scores = calculateScoreBreakdown(video, channelAvgViews, channelAvgEngagement);
  const overallScore = calculateWeightedScore(scores);
  const promotionTier = getPromotionTier(overallScore);
  const { reasons, warnings } = generateVideoRecommendations(video, scores, promotionTier);

  return {
    video: {
      id: video.id,
      title: video.title,
      thumbnailUrl: video.thumbnailUrl,
      publishedAt: video.publishedAt,
      viewCount: video.viewCount,
      likeCount: video.likeCount,
      commentCount: video.commentCount,
      durationSeconds: video.durationSeconds,
    },
    scores,
    overallScore,
    promotionTier,
    recommendationReasons: reasons,
    warnings,
  };
}

function calculateScoreBreakdown(
  video: VideoData,
  channelAvgViews: number,
  channelAvgEngagement: number
): VideoScoreBreakdown {
  return {
    engagementRate: calculateEngagementScore(video, channelAvgEngagement),
    viewVelocity: calculateViewVelocityScore(video, channelAvgViews),
    topicRelevance: calculateTopicRelevanceScore(video),
    thumbnailQuality: calculateThumbnailQualityScore(video, channelAvgViews),
    contentLength: calculateContentLengthScore(video.durationSeconds),
    recency: calculateRecencyScore(video.publishedAt),
  };
}

function calculateEngagementScore(video: VideoData, channelAvgEngagement: number): number {
  if (video.viewCount === 0) return 0;

  const engagement = (video.likeCount + video.commentCount) / video.viewCount;
  const ratio = channelAvgEngagement > 0 ? engagement / channelAvgEngagement : 1;

  // Score based on how engagement compares to channel average
  if (ratio >= 2) return 100;
  if (ratio >= 1.5) return 85;
  if (ratio >= 1) return 70;
  if (ratio >= 0.7) return 50;
  if (ratio >= 0.5) return 30;
  return 15;
}

function calculateViewVelocityScore(video: VideoData, channelAvgViews: number): number {
  const daysSincePublished = getDaysSincePublished(video.publishedAt);
  if (daysSincePublished === 0) return 50; // Too new to judge

  const viewsPerDay = video.viewCount / daysSincePublished;
  const expectedViewsPerDay = channelAvgViews / 30; // Assume 30-day average

  const ratio = expectedViewsPerDay > 0 ? viewsPerDay / expectedViewsPerDay : 1;

  if (ratio >= 3) return 100;
  if (ratio >= 2) return 85;
  if (ratio >= 1.2) return 70;
  if (ratio >= 0.8) return 55;
  if (ratio >= 0.5) return 35;
  return 20;
}

function calculateTopicRelevanceScore(video: VideoData): number {
  // Analyze title for trending/evergreen patterns
  const title = video.title.toLowerCase();
  let score = 50; // Base score

  // Positive patterns (likely to perform well in ads)
  const positivePatterns = [
    /how to/i,
    /tutorial/i,
    /review/i,
    /best/i,
    /top \d+/i,
    /vs\.?/i,
    /comparison/i,
    /guide/i,
    /tips/i,
    /\d+ (ways|things|tips|tricks)/i,
  ];

  // Patterns that might not work well for ads
  const negativePatterns = [
    /vlog/i,
    /day in/i,
    /unboxing/i,
    /reaction/i,
    /live stream/i,
  ];

  for (const pattern of positivePatterns) {
    if (pattern.test(title)) {
      score += 10;
    }
  }

  for (const pattern of negativePatterns) {
    if (pattern.test(title)) {
      score -= 10;
    }
  }

  return Math.max(0, Math.min(100, score));
}

function calculateThumbnailQualityScore(video: VideoData, channelAvgViews: number): number {
  // We can't analyze the thumbnail directly, but we can use engagement as a proxy
  // High engagement relative to views suggests good thumbnail (got clicks + kept attention)

  if (video.viewCount === 0) return 50;

  const viewRatio = channelAvgViews > 0 ? video.viewCount / channelAvgViews : 1;
  const engagementRate = (video.likeCount + video.commentCount) / video.viewCount;

  // Combined metric: views above average + good engagement = likely good thumbnail
  let score = 50;

  if (viewRatio > 1.5 && engagementRate > 0.03) score = 90;
  else if (viewRatio > 1.2 && engagementRate > 0.02) score = 75;
  else if (viewRatio > 0.8 && engagementRate > 0.015) score = 60;
  else if (viewRatio < 0.5) score = 30;

  return score;
}

function calculateContentLengthScore(durationSeconds: number): number {
  // Optimal range for YouTube ads: 2-10 minutes
  const minutes = durationSeconds / 60;

  if (minutes < 1) return 20;        // Too short (Shorts)
  if (minutes < 2) return 40;        // Short but acceptable
  if (minutes <= 5) return 100;      // Sweet spot
  if (minutes <= 10) return 90;      // Still great
  if (minutes <= 15) return 70;      // Good
  if (minutes <= 20) return 55;      // Acceptable
  if (minutes <= 30) return 40;      // Getting long
  return 25;                          // Very long
}

function calculateRecencyScore(publishedAt: string): number {
  const daysSincePublished = getDaysSincePublished(publishedAt);

  if (daysSincePublished <= 7) return 100;
  if (daysSincePublished <= 14) return 90;
  if (daysSincePublished <= 30) return 75;
  if (daysSincePublished <= 60) return 55;
  if (daysSincePublished <= 90) return 40;
  if (daysSincePublished <= 180) return 25;
  return 10; // Older than 6 months
}

function getDaysSincePublished(publishedAt: string): number {
  const publishDate = new Date(publishedAt);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - publishDate.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

function calculateWeightedScore(scores: VideoScoreBreakdown): number {
  return Math.round(
    scores.engagementRate * SCORE_WEIGHTS.engagementRate +
    scores.viewVelocity * SCORE_WEIGHTS.viewVelocity +
    scores.topicRelevance * SCORE_WEIGHTS.topicRelevance +
    scores.thumbnailQuality * SCORE_WEIGHTS.thumbnailQuality +
    scores.contentLength * SCORE_WEIGHTS.contentLength +
    scores.recency * SCORE_WEIGHTS.recency
  );
}

function getPromotionTier(score: number): PromotionTier {
  if (score >= 75) return 'excellent';
  if (score >= 55) return 'good';
  if (score >= 35) return 'moderate';
  return 'poor';
}

function generateVideoRecommendations(
  video: VideoData,
  scores: VideoScoreBreakdown,
  _tier: PromotionTier
): { reasons: string[]; warnings: string[] } {
  const reasons: string[] = [];
  const warnings: string[] = [];

  // Positive reasons
  if (scores.engagementRate >= 70) {
    reasons.push('High engagement rate indicates strong audience interest');
  }
  if (scores.viewVelocity >= 70) {
    reasons.push('Strong view velocity shows good initial traction');
  }
  if (scores.contentLength >= 80) {
    reasons.push('Optimal video length for ad campaigns');
  }
  if (scores.recency >= 70) {
    reasons.push('Recent content is fresh and relevant');
  }
  if (scores.topicRelevance >= 70) {
    reasons.push('Topic likely to resonate with ad audiences');
  }

  // Warnings
  if (scores.engagementRate < 40) {
    warnings.push('Low engagement may indicate content quality issues');
  }
  if (video.durationSeconds < 60) {
    warnings.push('Shorts may not be ideal for all ad campaign types');
  }
  if (scores.recency < 30) {
    warnings.push('Older content may feel dated to new viewers');
  }
  if (scores.viewVelocity < 30) {
    warnings.push('Low view velocity suggests limited organic appeal');
  }

  return { reasons, warnings };
}

export function selectBestVideosForPromotion(
  videos: VideoData[],
  channel: ChannelData
): VideoSelectorResult {
  // Calculate channel averages
  const totalViews = videos.reduce((sum, v) => sum + v.viewCount, 0);
  const channelAvgViews = videos.length > 0 ? totalViews / videos.length : 0;

  const totalEngagement = videos.reduce(
    (sum, v) => sum + (v.viewCount > 0 ? (v.likeCount + v.commentCount) / v.viewCount : 0),
    0
  );
  const channelAvgEngagement = videos.length > 0 ? totalEngagement / videos.length : 0;

  // Score all videos
  const scoredVideos = videos.map((video) =>
    calculateVideoPromotionScore(video, channelAvgViews, channelAvgEngagement)
  );

  // Sort by overall score descending
  scoredVideos.sort((a, b) => b.overallScore - a.overallScore);

  // Generate insights
  const insights = generateSelectorInsights(videos, scoredVideos);

  return {
    channelId: channel.id,
    channelTitle: channel.title,
    channelThumbnail: channel.thumbnailUrl,
    totalVideosAnalyzed: videos.length,
    rankedVideos: scoredVideos,
    insights,
    analysisTimestamp: new Date().toISOString(),
  };
}

function generateSelectorInsights(
  videos: VideoData[],
  scoredVideos: VideoPromotionScore[]
): VideoSelectorInsights {
  // Determine best format
  const formatStats = {
    shorts: { count: 0, avgScore: 0 },
    standard: { count: 0, avgScore: 0 },
    long: { count: 0, avgScore: 0 },
  };

  scoredVideos.forEach((sv) => {
    const format = getVideoFormat(sv.video.durationSeconds);
    formatStats[format].count++;
    formatStats[format].avgScore += sv.overallScore;
  });

  Object.keys(formatStats).forEach((key) => {
    const format = key as VideoFormat;
    if (formatStats[format].count > 0) {
      formatStats[format].avgScore /= formatStats[format].count;
    }
  });

  let bestFormat: VideoFormat = 'standard';
  let bestAvg = 0;
  (Object.keys(formatStats) as VideoFormat[]).forEach((format) => {
    if (formatStats[format].avgScore > bestAvg) {
      bestAvg = formatStats[format].avgScore;
      bestFormat = format;
    }
  });

  // Calculate average engagement
  const totalEngagement = videos.reduce(
    (sum, v) => sum + (v.viewCount > 0 ? (v.likeCount + v.commentCount) / v.viewCount : 0),
    0
  );
  const avgEngagementRate = videos.length > 0 ? (totalEngagement / videos.length) * 100 : 0;

  // Extract topics from top performers
  const topVideos = scoredVideos.slice(0, 5);
  const topicsWithHighEngagement = extractTopics(topVideos.map((sv) => sv.video.title));

  return {
    bestFormat,
    avgEngagementRate: Math.round(avgEngagementRate * 100) / 100,
    topicsWithHighEngagement,
    optimalPublishDay: null, // Would need more data to determine
    optimalPublishHour: null,
  };
}

function getVideoFormat(durationSeconds: number): VideoFormat {
  if (durationSeconds < 60) return 'shorts';
  if (durationSeconds > 1200) return 'long'; // > 20 minutes
  return 'standard';
}

function extractTopics(titles: string[]): string[] {
  const topics: string[] = [];
  const patterns = [
    { pattern: /how to/i, topic: 'How-to/Tutorials' },
    { pattern: /review/i, topic: 'Reviews' },
    { pattern: /tutorial/i, topic: 'Tutorials' },
    { pattern: /tips|tricks/i, topic: 'Tips & Tricks' },
    { pattern: /best|top/i, topic: 'Listicles' },
    { pattern: /vs\.?|comparison/i, topic: 'Comparisons' },
    { pattern: /guide/i, topic: 'Guides' },
  ];

  for (const title of titles) {
    for (const { pattern, topic } of patterns) {
      if (pattern.test(title) && !topics.includes(topic)) {
        topics.push(topic);
      }
    }
  }

  return topics.slice(0, 3);
}

// ============================================
// ADS DETECTOR HEURISTICS
// ============================================

const SEVERITY_WEIGHTS: Record<IndicatorSeverity, number> = {
  low: 10,
  medium: 25,
  high: 40,
};

export function detectAdsIndicators(
  video: VideoData,
  channelMetrics: ChannelAdsMetrics
): VideoAdsDetection {
  const indicators: AdsIndicator[] = [];

  // 1. View Spike Detection
  const viewsRatio = channelMetrics.avgViewsPerVideo > 0
    ? video.viewCount / channelMetrics.avgViewsPerVideo
    : 1;

  if (viewsRatio > 3) {
    indicators.push({
      type: 'view_spike',
      severity: viewsRatio > 5 ? 'high' : 'medium',
      description: `Views are ${viewsRatio.toFixed(1)}x channel average`,
      value: viewsRatio,
      expectedRange: { min: 0.5, max: 2 },
    });
  }

  // 2. Low Engagement Ratio
  const likeRatio = video.viewCount > 0 ? video.likeCount / video.viewCount : 0;
  if (channelMetrics.avgLikeToViewRatio > 0 && likeRatio < channelMetrics.avgLikeToViewRatio * 0.5) {
    const ratioComparison = likeRatio / channelMetrics.avgLikeToViewRatio;
    indicators.push({
      type: 'low_engagement',
      severity: ratioComparison < 0.25 ? 'high' : 'medium',
      description: 'Low like ratio compared to channel average',
      value: likeRatio * 100,
      expectedRange: {
        min: channelMetrics.avgLikeToViewRatio * 0.8 * 100,
        max: channelMetrics.avgLikeToViewRatio * 1.2 * 100,
      },
    });
  }

  // 3. Comment-to-View Anomaly
  const commentRatio = video.viewCount > 0 ? video.commentCount / video.viewCount : 0;
  if (channelMetrics.avgCommentToViewRatio > 0 && commentRatio < channelMetrics.avgCommentToViewRatio * 0.3) {
    indicators.push({
      type: 'comment_ratio',
      severity: 'medium',
      description: 'Very low comment ratio relative to views',
      value: commentRatio * 100,
      expectedRange: {
        min: channelMetrics.avgCommentToViewRatio * 0.5 * 100,
        max: channelMetrics.avgCommentToViewRatio * 1.5 * 100,
      },
    });
  }

  // 4. Like Ratio Anomaly (specific check)
  if (channelMetrics.avgLikeToViewRatio > 0) {
    const likeAnomaly = likeRatio / channelMetrics.avgLikeToViewRatio;
    if (likeAnomaly < 0.4 && viewsRatio > 1.5) {
      indicators.push({
        type: 'like_ratio',
        severity: 'medium',
        description: 'High views with disproportionately low likes',
        value: likeAnomaly * 100,
        expectedRange: { min: 80, max: 120 },
      });
    }
  }

  // 5. Velocity Anomaly
  const daysSincePublished = getDaysSincePublished(video.publishedAt);
  if (daysSincePublished > 30 && viewsRatio > 2) {
    // Old video with high views but low engagement = suspicious
    const engagementRate = video.viewCount > 0
      ? (video.likeCount + video.commentCount) / video.viewCount
      : 0;
    if (engagementRate < channelMetrics.avgEngagementRate * 0.5) {
      indicators.push({
        type: 'velocity_anomaly',
        severity: 'low',
        description: 'Older video with unusual view pattern',
        value: viewsRatio,
        expectedRange: { min: 0.3, max: 1.5 },
      });
    }
  }

  // Calculate probability
  const totalScore = indicators.reduce(
    (sum, ind) => sum + SEVERITY_WEIGHTS[ind.severity],
    0
  );
  const probability = Math.min(100, totalScore);

  // Determine confidence level
  let confidenceLevel: 'low' | 'medium' | 'high' = 'low';
  if (indicators.length > 3) confidenceLevel = 'high';
  else if (indicators.length > 1) confidenceLevel = 'medium';

  // Generate analysis text
  const analysis = generateAnalysisText(indicators, probability);

  return {
    video: {
      id: video.id,
      title: video.title,
      thumbnailUrl: video.thumbnailUrl,
      publishedAt: video.publishedAt,
      viewCount: video.viewCount,
      likeCount: video.likeCount,
      commentCount: video.commentCount,
      durationSeconds: video.durationSeconds,
    },
    paidPromotionProbability: probability,
    confidenceLevel,
    indicators,
    analysis,
  };
}

function generateAnalysisText(indicators: AdsIndicator[], probability: number): string {
  if (indicators.length === 0) {
    return 'No indicators of paid promotion detected. Video metrics appear organic.';
  }

  const highSeverity = indicators.filter((i) => i.severity === 'high').length;
  const mediumSeverity = indicators.filter((i) => i.severity === 'medium').length;

  if (probability >= 70) {
    return `Strong indicators of potential paid promotion detected. ${highSeverity} high-severity and ${mediumSeverity} medium-severity signals found.`;
  }
  if (probability >= 40) {
    return `Some indicators suggest possible paid promotion. ${mediumSeverity} medium-severity signals detected.`;
  }
  return `Minor anomalies detected but may be organic. ${indicators.length} low-level signal(s) found.`;
}

export function analyzeChannelForPaidPromotion(
  videos: VideoData[],
  channel: ChannelData
): AdsDetectorResult {
  // Calculate channel metrics
  const channelMetrics = calculateChannelMetrics(videos, channel.subscriberCount);

  // Analyze each video
  const detections = videos.map((video) => detectAdsIndicators(video, channelMetrics));

  // Filter to only flagged videos (probability > 20)
  const flaggedVideos = detections.filter((d) => d.paidPromotionProbability > 20);
  flaggedVideos.sort((a, b) => b.paidPromotionProbability - a.paidPromotionProbability);

  // Determine overall assessment
  const { assessment, summary } = generateOverallAssessment(flaggedVideos, videos.length);

  return {
    channelId: channel.id,
    channelTitle: channel.title,
    channelThumbnail: channel.thumbnailUrl,
    subscriberCount: channel.subscriberCount,
    totalVideosAnalyzed: videos.length,
    channelMetrics,
    flaggedVideos,
    overallAssessment: assessment,
    summary,
    analysisTimestamp: new Date().toISOString(),
  };
}

function calculateChannelMetrics(videos: VideoData[], subscriberCount: number): ChannelAdsMetrics {
  if (videos.length === 0) {
    return {
      avgEngagementRate: 0,
      avgLikeToViewRatio: 0,
      avgCommentToViewRatio: 0,
      viewsToSubsRatio: 0,
      avgViewsPerVideo: 0,
    };
  }

  let totalViews = 0;
  let totalEngagement = 0;
  let totalLikeRatio = 0;
  let totalCommentRatio = 0;

  for (const video of videos) {
    totalViews += video.viewCount;
    if (video.viewCount > 0) {
      totalEngagement += (video.likeCount + video.commentCount) / video.viewCount;
      totalLikeRatio += video.likeCount / video.viewCount;
      totalCommentRatio += video.commentCount / video.viewCount;
    }
  }

  return {
    avgEngagementRate: totalEngagement / videos.length,
    avgLikeToViewRatio: totalLikeRatio / videos.length,
    avgCommentToViewRatio: totalCommentRatio / videos.length,
    viewsToSubsRatio: subscriberCount > 0 ? totalViews / subscriberCount : 0,
    avgViewsPerVideo: totalViews / videos.length,
  };
}

function generateOverallAssessment(
  flaggedVideos: VideoAdsDetection[],
  totalVideos: number
): { assessment: OverallAssessment; summary: string } {
  const flaggedPercentage = totalVideos > 0 ? (flaggedVideos.length / totalVideos) * 100 : 0;
  const highProbabilityCount = flaggedVideos.filter((v) => v.paidPromotionProbability >= 60).length;

  let assessment: OverallAssessment;
  let summary: string;

  if (highProbabilityCount >= 3 || flaggedPercentage >= 30) {
    assessment = 'likely_promoted';
    summary = `${highProbabilityCount} videos show strong indicators of paid promotion. ${flaggedVideos.length} out of ${totalVideos} videos (${flaggedPercentage.toFixed(1)}%) have anomalies.`;
  } else if (flaggedVideos.length >= 2 || flaggedPercentage >= 10) {
    assessment = 'mixed_signals';
    summary = `Some videos show indicators of paid promotion. ${flaggedVideos.length} videos have anomalies worth investigating.`;
  } else {
    assessment = 'likely_organic';
    summary = `Channel metrics appear mostly organic. ${flaggedVideos.length === 0 ? 'No' : 'Few'} anomalies detected.`;
  }

  return { assessment, summary };
}

// ============================================
// BUDGET PLANNER
// ============================================

export function calculateBudgetPlan(input: BudgetPlannerInput): BudgetPlannerResult {
  const benchmark = CPV_BENCHMARKS[input.niche];
  const regionMultiplier = REGION_MULTIPLIERS[input.targetRegion];

  // Determine cost per result based on goal type
  let costPerResult: { min: number; max: number };

  switch (input.goalType) {
    case 'subscribers':
      costPerResult = {
        min: benchmark.cpsRange.min * regionMultiplier,
        max: benchmark.cpsRange.max * regionMultiplier,
      };
      break;
    case 'clicks':
      costPerResult = {
        min: benchmark.cpcRange.min * regionMultiplier,
        max: benchmark.cpcRange.max * regionMultiplier,
      };
      break;
    case 'views':
    default:
      costPerResult = {
        min: benchmark.cpvRange.min * regionMultiplier,
        max: benchmark.cpvRange.max * regionMultiplier,
      };
      break;
  }

  // Calculate budget range
  const estimatedBudget: EstimateRange = {
    min: Math.ceil(input.targetAmount * costPerResult.min),
    mid: Math.ceil(input.targetAmount * ((costPerResult.min + costPerResult.max) / 2)),
    max: Math.ceil(input.targetAmount * costPerResult.max),
  };

  // Calculate duration (assuming $20-50/day is reasonable)
  const avgDailyBudget = 30;
  const estimatedDurationDays: EstimateRange = {
    min: Math.ceil(estimatedBudget.min / avgDailyBudget),
    mid: Math.ceil(estimatedBudget.mid / avgDailyBudget),
    max: Math.ceil(estimatedBudget.max / avgDailyBudget),
  };

  // Recommended daily budget
  const recommendedDailyBudget = Math.min(50, Math.max(10, estimatedBudget.mid / 30));

  // Strategy recommendations
  const strategyRecommendations = generateStrategyRecommendations(input, benchmark, regionMultiplier);

  // Campaign type recommendation
  const { campaignType, reason } = recommendCampaignType(input);

  return {
    goalType: input.goalType,
    targetAmount: input.targetAmount,
    estimatedBudget,
    estimatedDurationDays,
    recommendedDailyBudget: Math.round(recommendedDailyBudget * 100) / 100,
    strategyRecommendations,
    recommendedCampaignType: campaignType,
    campaignTypeReason: reason,
    benchmarkUsed: benchmark,
    regionMultiplier,
  };
}

function generateStrategyRecommendations(
  input: BudgetPlannerInput,
  benchmark: CPVBenchmark,
  regionMultiplier: number
): string[] {
  const recommendations: string[] = [];

  // Goal-specific recommendations
  switch (input.goalType) {
    case 'subscribers':
      recommendations.push('Use TrueView In-Stream ads with a strong CTA');
      recommendations.push('Target audiences interested in similar channels');
      recommendations.push('Create a compelling channel trailer');
      break;
    case 'views':
      recommendations.push('Discovery ads work well for view campaigns');
      recommendations.push('Use engaging thumbnails and titles');
      recommendations.push('Target keywords related to your content');
      break;
    case 'clicks':
      recommendations.push('Use TrueView for Action campaigns');
      recommendations.push('Ensure your landing page is mobile-optimized');
      recommendations.push('Add clear CTAs in your video');
      break;
  }

  // Budget recommendations
  if (input.targetAmount > 100000 && input.goalType === 'views') {
    recommendations.push('Consider phased rollout to optimize targeting');
  }

  // Region recommendations
  if (regionMultiplier < 0.8) {
    recommendations.push('Lower CPV regions allow for more volume with the same budget');
  }

  // Niche recommendations
  if (benchmark.cpvRange.max > 0.15) {
    recommendations.push('Competitive niche - consider long-tail keyword targeting');
  }

  return recommendations;
}

function recommendCampaignType(
  input: BudgetPlannerInput
): { campaignType: CampaignType; reason: string } {
  switch (input.goalType) {
    case 'subscribers':
      return {
        campaignType: 'in-stream',
        reason: 'In-stream ads with skippable format work best for subscriber campaigns as they allow compelling CTAs',
      };
    case 'clicks':
      return {
        campaignType: 'discovery',
        reason: 'Discovery ads appear in search results and related videos, perfect for driving website traffic',
      };
    case 'views':
      if (input.targetAmount > 50000) {
        return {
          campaignType: 'mixed',
          reason: 'For high-volume view campaigns, mixing in-stream and discovery ads maximizes reach',
        };
      }
      return {
        campaignType: 'discovery',
        reason: 'Discovery ads provide targeted views from users actively searching related content',
      };
    default:
      return {
        campaignType: 'mixed',
        reason: 'A mixed approach allows testing different formats to optimize performance',
      };
  }
}

// ============================================
// NICHE OPTIONS (for UI dropdowns)
// ============================================

export const NICHE_OPTIONS: { value: AdsNicheCategory; label: string }[] = [
  { value: 'entertainment', label: 'Entertainment' },
  { value: 'gaming', label: 'Gaming' },
  { value: 'music', label: 'Music' },
  { value: 'tech', label: 'Technology' },
  { value: 'education', label: 'Education' },
  { value: 'lifestyle', label: 'Lifestyle' },
  { value: 'beauty', label: 'Beauty & Fashion' },
  { value: 'food', label: 'Food & Cooking' },
  { value: 'travel', label: 'Travel' },
  { value: 'sports', label: 'Sports' },
  { value: 'finance', label: 'Finance' },
  { value: 'business', label: 'Business' },
  { value: 'health', label: 'Health & Fitness' },
  { value: 'news', label: 'News & Politics' },
  { value: 'automotive', label: 'Automotive' },
  { value: 'other', label: 'Other' },
];

export const REGION_OPTIONS: { value: AdsTargetRegion; label: string }[] = [
  { value: 'global', label: 'Global' },
  { value: 'us', label: 'United States' },
  { value: 'eu', label: 'Europe' },
  { value: 'latam', label: 'Latin America' },
  { value: 'asia', label: 'Asia' },
];

export const OBJECTIVE_OPTIONS: { value: string; labelKey: string }[] = [
  { value: 'audience_growth', labelKey: 'objectives.audienceGrowth' },
  { value: 'video_views', labelKey: 'objectives.videoViews' },
  { value: 'website_traffic', labelKey: 'objectives.websiteTraffic' },
];

export const GOAL_TYPE_OPTIONS: { value: string; labelKey: string }[] = [
  { value: 'views', labelKey: 'goalTypes.views' },
  { value: 'subscribers', labelKey: 'goalTypes.subscribers' },
  { value: 'clicks', labelKey: 'goalTypes.clicks' },
];

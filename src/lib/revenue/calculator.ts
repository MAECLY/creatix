import type {
  RevenueCalculatorInput,
  RevenueEstimate,
  ChannelRevenueAnalysis,
  RevenueInsight,
  RevenueProjection,
  SponsorshipRate,
} from '@/types/revenue';
import type { AnalyticsData, YouTubeVideo } from '@/lib/youtube';

import {
  getCountryByCode,
  getNicheMultiplier,
  BASE_CPM,
} from './cpm-data';
import {
  getSeasonalMultiplier,
  getYearlyAverageMultiplier,
} from './seasonal-data';

// Calculate revenue from manual inputs
export function calculateRevenue(input: RevenueCalculatorInput): RevenueEstimate {
  const country = getCountryByCode(input.countryCode);

  // Base CPM from country
  const baseCpmMin = country?.cpmRange.min ?? 2;
  const baseCpmMax = country?.cpmRange.max ?? 5;
  const baseCpmMid = (baseCpmMin + baseCpmMax) / 2;

  // Get multipliers
  const nicheMultiplier = getNicheMultiplier(input.niche);

  // Calculate format-weighted multiplier
  const formatMultiplier = calculateFormatMultiplier(input.formatMix);

  // Seasonal multiplier (only if enabled)
  const seasonalMultiplier = input.includeSeasonality
    ? getSeasonalMultiplier()
    : 1.0;

  // Calculate adjusted CPM
  const adjustedCpmMin = baseCpmMin * nicheMultiplier * formatMultiplier * seasonalMultiplier;
  const adjustedCpmMid = baseCpmMid * nicheMultiplier * formatMultiplier * seasonalMultiplier;
  const adjustedCpmMax = baseCpmMax * nicheMultiplier * formatMultiplier * seasonalMultiplier;

  // Calculate monthly revenue (views / 1000 * CPM)
  const monthlyRevenueLow = (input.monthlyViews / 1000) * adjustedCpmMin;
  const monthlyRevenueMid = (input.monthlyViews / 1000) * adjustedCpmMid;
  const monthlyRevenueHigh = (input.monthlyViews / 1000) * adjustedCpmMax;

  // Yearly revenue (accounting for seasonality if enabled)
  const yearlyMultiplier = input.includeSeasonality
    ? getYearlyAverageMultiplier()
    : 1.0;

  return {
    baseCPM: baseCpmMid,
    adjustedCPM: adjustedCpmMid,
    monthlyRevenue: {
      low: Math.round(monthlyRevenueLow * 100) / 100,
      mid: Math.round(monthlyRevenueMid * 100) / 100,
      high: Math.round(monthlyRevenueHigh * 100) / 100,
    },
    yearlyRevenue: {
      low: Math.round(monthlyRevenueLow * 12 * yearlyMultiplier * 100) / 100,
      mid: Math.round(monthlyRevenueMid * 12 * yearlyMultiplier * 100) / 100,
      high: Math.round(monthlyRevenueHigh * 12 * yearlyMultiplier * 100) / 100,
    },
    breakdown: {
      countryMultiplier: baseCpmMid / BASE_CPM,
      nicheMultiplier,
      formatMultiplier,
      seasonalMultiplier: input.includeSeasonality ? seasonalMultiplier : undefined,
    },
  };
}

// Calculate format-weighted multiplier based on content mix
function calculateFormatMultiplier(formatMix: RevenueCalculatorInput['formatMix']): number {
  const total = formatMix.shorts + formatMix.regular + formatMix.long;
  if (total === 0) return 1.0;

  // Shorts have very low RPM (about 5% of regular)
  // Regular videos are baseline
  // Long videos (20+ min) can have mid-rolls, earning more
  const weightedMultiplier =
    (formatMix.shorts / 100) * 0.05 +
    (formatMix.regular / 100) * 1.0 +
    (formatMix.long / 100) * 1.3;

  return weightedMultiplier;
}

// Analyze channel and generate revenue estimates
export function analyzeChannelRevenue(
  analysis: AnalyticsData,
  videos: YouTubeVideo[],
  countryCode: string = 'US',
  niche: RevenueCalculatorInput['niche'] = 'other'
): ChannelRevenueAnalysis {
  // Calculate format distribution
  const formatDistribution = calculateFormatDistribution(videos);

  // Calculate average views per month
  const avgViewsPerMonth = calculateAvgViewsPerMonth(analysis, videos);

  // Calculate view growth rate
  const viewGrowthRate = calculateViewGrowthRate(videos);

  // Get base revenue estimate
  const baseEstimate = calculateRevenue({
    monthlyViews: avgViewsPerMonth,
    countryCode,
    niche,
    formatMix: {
      shorts: Math.round(formatDistribution.shorts * 100),
      regular: Math.round(formatDistribution.regular * 100),
      long: Math.round(formatDistribution.long * 100),
    },
    includeSeasonality: false,
  });

  // Calculate projections
  const projections = calculateProjections(
    avgViewsPerMonth,
    viewGrowthRate,
    baseEstimate.adjustedCPM
  );

  // Calculate sponsorship rates
  const sponsorshipRates = calculateSponsorshipRates(
    analysis.channel.subscriberCount ?? 0,
    analysis.avgViews ?? 0
  );

  // Generate insights
  const insights = generateRevenueInsights(
    analysis,
    formatDistribution,
    viewGrowthRate,
    baseEstimate
  );

  return {
    channelTitle: analysis.channel.title,
    channelThumbnail: analysis.channel.thumbnailUrl,
    subscriberCount: analysis.channel.subscriberCount ?? 0,
    totalViews: analysis.totalViews,
    totalVideos: analysis.totalVideos,
    avgViewsPerVideo: analysis.avgViews ?? 0,
    avgViewsPerMonth,
    viewGrowthRate,
    formatDistribution: {
      shorts: formatDistribution.shorts * 100,
      regular: formatDistribution.regular * 100,
      long: formatDistribution.long * 100,
    },
    estimatedMonthlyRevenue: baseEstimate.monthlyRevenue,
    projections,
    sponsorshipRates,
    insights,
  };
}

// Calculate format distribution from videos
function calculateFormatDistribution(
  videos: YouTubeVideo[]
): { shorts: number; regular: number; long: number } {
  if (videos.length === 0) {
    return { shorts: 0, regular: 1, long: 0 };
  }

  let shorts = 0;
  let regular = 0;
  let long = 0;

  for (const video of videos) {
    const durationSec = video.durationSeconds ?? 0;

    if (durationSec <= 60) {
      shorts++;
    } else if (durationSec >= 1200) {
      // 20+ minutes
      long++;
    } else {
      regular++;
    }
  }

  const total = videos.length;
  return {
    shorts: shorts / total,
    regular: regular / total,
    long: long / total,
  };
}

// Calculate average monthly views based on recent activity
function calculateAvgViewsPerMonth(
  analysis: AnalyticsData,
  videos: YouTubeVideo[]
): number {
  if (videos.length === 0) return 0;

  // Sort by date to get recent videos
  const sortedVideos = [...videos].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  // Use last 3 months of videos for calculation
  const threeMonthsAgo = new Date();
  threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

  const recentVideos = sortedVideos.filter(
    (v) => new Date(v.publishedAt) > threeMonthsAgo
  );

  if (recentVideos.length === 0) {
    // Fallback: use total views / channel age in months
    const oldestVideo = sortedVideos[sortedVideos.length - 1];
    const channelAgeMonths = Math.max(
      1,
      (Date.now() - new Date(oldestVideo.publishedAt).getTime()) /
        (30 * 24 * 60 * 60 * 1000)
    );
    return Math.round(analysis.totalViews / channelAgeMonths);
  }

  // Sum views from recent videos and estimate monthly average
  const recentTotalViews = recentVideos.reduce((sum, v) => sum + v.viewCount, 0);
  return Math.round(recentTotalViews / 3);
}

// Calculate view growth rate from recent months
function calculateViewGrowthRate(videos: YouTubeVideo[]): number {
  if (videos.length < 6) return 0;

  const sortedVideos = [...videos].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  // Compare last month vs 3 months ago
  const oneMonthAgo = new Date();
  oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

  const threeMonthsAgo = new Date();
  threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

  const recentVideos = sortedVideos.filter(
    (v) => new Date(v.publishedAt) > oneMonthAgo
  );

  const olderVideos = sortedVideos.filter((v) => {
    const date = new Date(v.publishedAt);
    return date <= oneMonthAgo && date > threeMonthsAgo;
  });

  if (recentVideos.length === 0 || olderVideos.length === 0) return 0;

  const recentAvg =
    recentVideos.reduce((sum, v) => sum + v.viewCount, 0) / recentVideos.length;
  const olderAvg =
    olderVideos.reduce((sum, v) => sum + v.viewCount, 0) / olderVideos.length;

  if (olderAvg === 0) return 0;

  return Math.round(((recentAvg - olderAvg) / olderAvg) * 100);
}

// Calculate projections for 3, 6, 12 months
function calculateProjections(
  avgViewsPerMonth: number,
  growthRate: number,
  cpm: number
): {
  threeMonth: RevenueProjection;
  sixMonth: RevenueProjection;
  twelveMonth: RevenueProjection;
} {
  const monthlyGrowth = growthRate / 100 / 12; // Monthly growth rate

  const project = (months: number): RevenueProjection => {
    // Compound growth
    let totalViews = 0;
    for (let i = 0; i < months; i++) {
      totalViews += avgViewsPerMonth * Math.pow(1 + monthlyGrowth, i);
    }

    const revenue = (totalViews / 1000) * cpm;

    return {
      period: `${months}m`,
      estimatedViews: Math.round(totalViews),
      estimatedRevenue: {
        low: Math.round(revenue * 0.7 * 100) / 100,
        mid: Math.round(revenue * 100) / 100,
        high: Math.round(revenue * 1.3 * 100) / 100,
      },
      growthApplied: growthRate,
    };
  };

  return {
    threeMonth: project(3),
    sixMonth: project(6),
    twelveMonth: project(12),
  };
}

// Calculate sponsorship rates based on subscribers and views
function calculateSponsorshipRates(
  subscribers: number,
  avgViews: number
): SponsorshipRate {
  // Industry standard: $10-$50 per 1K subscribers for integrations
  // Dedicated videos: 2-3x integration rate
  // Short mentions: 0.3-0.5x integration rate

  const baseRate = subscribers / 1000; // $1 per 1K subs as base

  // Adjust based on view-to-subscriber ratio (engagement)
  const engagementRatio = subscribers > 0 ? avgViews / subscribers : 0.1;
  const engagementMultiplier =
    engagementRatio > 0.3 ? 1.5 : engagementRatio > 0.1 ? 1.0 : 0.7;

  const integrationBase = baseRate * 20 * engagementMultiplier;

  return {
    integration: {
      low: Math.round(integrationBase * 0.7),
      high: Math.round(integrationBase * 1.3),
    },
    dedicated: {
      low: Math.round(integrationBase * 2 * 0.7),
      high: Math.round(integrationBase * 2.5 * 1.3),
    },
    shortMention: {
      low: Math.round(integrationBase * 0.3 * 0.7),
      high: Math.round(integrationBase * 0.4 * 1.3),
    },
    basis:
      subscribers >= 1000
        ? `${Math.round(subscribers / 1000)}K subscribers`
        : `${subscribers} subscribers`,
  };
}

// Generate revenue insights
function generateRevenueInsights(
  analysis: AnalyticsData,
  formatDistribution: { shorts: number; regular: number; long: number },
  growthRate: number,
  estimate: RevenueEstimate
): RevenueInsight[] {
  const insights: RevenueInsight[] = [];

  // Growth insight
  if (growthRate > 20) {
    insights.push({
      type: 'positive',
      titleKey: 'insightGrowthPositive',
      descriptionKey: 'insightGrowthPositiveDesc',
      value: `+${growthRate}%`,
    });
  } else if (growthRate < -10) {
    insights.push({
      type: 'warning',
      titleKey: 'insightGrowthNegative',
      descriptionKey: 'insightGrowthNegativeDesc',
      value: `${growthRate}%`,
    });
  }

  // Format distribution insight
  if (formatDistribution.shorts > 0.5) {
    insights.push({
      type: 'warning',
      titleKey: 'insightShortsHeavy',
      descriptionKey: 'insightShortsHeavyDesc',
      value: `${Math.round(formatDistribution.shorts * 100)}%`,
    });
  } else if (formatDistribution.long > 0.3) {
    insights.push({
      type: 'positive',
      titleKey: 'insightLongForm',
      descriptionKey: 'insightLongFormDesc',
      value: `${Math.round(formatDistribution.long * 100)}%`,
    });
  }

  // Engagement insight
  const avgViews = analysis.avgViews ?? 0;
  const subs = analysis.channel.subscriberCount ?? 0;
  if (subs > 0) {
    const ratio = avgViews / subs;
    if (ratio > 0.3) {
      insights.push({
        type: 'positive',
        titleKey: 'insightHighEngagement',
        descriptionKey: 'insightHighEngagementDesc',
        value: `${Math.round(ratio * 100)}%`,
      });
    } else if (ratio < 0.05) {
      insights.push({
        type: 'warning',
        titleKey: 'insightLowEngagement',
        descriptionKey: 'insightLowEngagementDesc',
        value: `${Math.round(ratio * 100)}%`,
      });
    }
  }

  // RPM insight
  if (estimate.adjustedCPM > 8) {
    insights.push({
      type: 'positive',
      titleKey: 'insightHighCPM',
      descriptionKey: 'insightHighCPMDesc',
      value: `$${estimate.adjustedCPM.toFixed(2)}`,
    });
  }

  // Consistency insight
  const monthlyStatsKeys = Object.keys(analysis.monthlyStats || {}).sort();
  if (monthlyStatsKeys.length >= 6) {
    const recentMonthKeys = monthlyStatsKeys.slice(-6);
    const uploadCounts = recentMonthKeys.map((key) => analysis.monthlyStats[key].count);
    const avgUploads =
      uploadCounts.reduce((a, b) => a + b, 0) / uploadCounts.length;

    if (avgUploads >= 4) {
      insights.push({
        type: 'positive',
        titleKey: 'insightConsistent',
        descriptionKey: 'insightConsistentDesc',
        value: `${Math.round(avgUploads)}/month`,
      });
    } else if (avgUploads < 1) {
      insights.push({
        type: 'warning',
        titleKey: 'insightInfrequent',
        descriptionKey: 'insightInfrequentDesc',
        value: `${avgUploads.toFixed(1)}/month`,
      });
    }
  }

  return insights;
}

// Format currency for display
export function formatCurrency(
  amount: number,
  currency: string = 'USD'
): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// Format large numbers
export function formatNumber(num: number): string {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  return num.toString();
}

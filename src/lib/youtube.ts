// YouTube API utilities
// Note: YouTube Data API v3 requires an API key from Google Cloud Console

// Translatable message for i18n support
export interface TranslatableMessage {
  key: string;
  params?: Record<string, string | number>;
}

export interface YouTubeVideo {
  id: string;
  title: string;
  description: string;
  publishedAt: string;
  thumbnailUrl: string;
  duration: string;
  durationSeconds: number;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  // Fields used by the advanced insights
  tags?: string[];
  categoryId?: string;
}

export interface ChannelInfo {
  id: string;
  title: string;
  description: string;
  subscriberCount: number;
  videoCount: number;
  viewCount: number;
  thumbnailUrl: string;
  customUrl: string;
}

export interface AnalyticsData {
  channel: ChannelInfo;
  videos: YouTubeVideo[];
  totalVideos: number;
  totalViews: number;
  totalDuration: number;
  avgViews: number;
  avgDuration: number;
  monthlyStats: Record<string, MonthlyStats>;
  yearlyStats: Record<string, YearlyStats>;
}

export interface MonthlyStats {
  count: number;
  totalViews: number;
  avgViews: number;
  totalDuration: number;
  avgDuration: number;
}

export interface YearlyStats {
  count: number;
  totalViews: number;
  avgViews: number;
  totalDuration: number;
  avgDuration: number;
}

// Extract channel ID from various YouTube URL formats
/** A bare `@handle` or `UC…` channel id typed without a URL (same forms the reports form accepts). */
const BARE_CHANNEL_ID = /^UC[A-Za-z0-9_-]{22}$/;
const BARE_HANDLE = /^@([A-Za-z0-9._-]{3,100})$/;

export function isBareChannelRef(input: string): boolean {
  const value = input.trim();
  return BARE_CHANNEL_ID.test(value) || BARE_HANDLE.test(value);
}

export function extractChannelId(url: string): { type: 'id' | 'handle' | 'username'; value: string } | null {
  const bare = url.trim();
  if (BARE_CHANNEL_ID.test(bare)) return { type: 'id', value: bare };
  const handle = BARE_HANDLE.exec(bare);
  if (handle) return { type: 'handle', value: handle[1] };

  const patterns = [
    // Channel ID: youtube.com/channel/UCxxxxxxxx
    { regex: /youtube\.com\/channel\/([^/?&]+)/, type: 'id' as const },
    // Handle: youtube.com/@username
    { regex: /youtube\.com\/@([^/?&]+)/, type: 'handle' as const },
    // Legacy username: youtube.com/user/username
    { regex: /youtube\.com\/user\/([^/?&]+)/, type: 'username' as const },
    // Custom URL: youtube.com/c/customname
    { regex: /youtube\.com\/c\/([^/?&]+)/, type: 'handle' as const },
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern.regex);
    if (match) {
      return { type: pattern.type, value: match[1] };
    }
  }

  return null;
}

// Parse ISO 8601 duration to seconds
export function parseDuration(duration: string): number {
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;

  const hours = parseInt(match[1] || '0', 10);
  const minutes = parseInt(match[2] || '0', 10);
  const seconds = parseInt(match[3] || '0', 10);

  return hours * 3600 + minutes * 60 + seconds;
}

// Format seconds to human readable duration
export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m ${secs}s`;
  } else if (minutes > 0) {
    return `${minutes}m ${secs}s`;
  }
  return `${secs}s`;
}

// Format large numbers
export function formatNumber(num: number): string {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(2)}M`;
  } else if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  // Averages (uploads per month, minutes...) must not print raw floats.
  return Number.isInteger(num) ? num.toString() : num.toFixed(1);
}

// Generate analytics from video list
export function generateAnalytics(channel: ChannelInfo, videos: YouTubeVideo[]): AnalyticsData {
  const totalViews = videos.reduce((sum, v) => sum + v.viewCount, 0);
  const totalDuration = videos.reduce((sum, v) => sum + v.durationSeconds, 0);

  // Group by month
  const monthlyStats: Record<string, MonthlyStats> = {};
  const yearlyStats: Record<string, YearlyStats> = {};

  videos.forEach((video) => {
    const date = new Date(video.publishedAt);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const yearKey = date.getFullYear().toString();

    // Monthly
    if (!monthlyStats[monthKey]) {
      monthlyStats[monthKey] = { count: 0, totalViews: 0, avgViews: 0, totalDuration: 0, avgDuration: 0 };
    }
    monthlyStats[monthKey].count++;
    monthlyStats[monthKey].totalViews += video.viewCount;
    monthlyStats[monthKey].totalDuration += video.durationSeconds;

    // Yearly
    if (!yearlyStats[yearKey]) {
      yearlyStats[yearKey] = { count: 0, totalViews: 0, avgViews: 0, totalDuration: 0, avgDuration: 0 };
    }
    yearlyStats[yearKey].count++;
    yearlyStats[yearKey].totalViews += video.viewCount;
    yearlyStats[yearKey].totalDuration += video.durationSeconds;
  });

  // Calculate averages
  Object.values(monthlyStats).forEach((stats) => {
    stats.avgViews = stats.count > 0 ? stats.totalViews / stats.count : 0;
    stats.avgDuration = stats.count > 0 ? stats.totalDuration / stats.count : 0;
  });

  Object.values(yearlyStats).forEach((stats) => {
    stats.avgViews = stats.count > 0 ? stats.totalViews / stats.count : 0;
    stats.avgDuration = stats.count > 0 ? stats.totalDuration / stats.count : 0;
  });

  return {
    channel,
    videos,
    totalVideos: videos.length,
    totalViews,
    totalDuration,
    avgViews: videos.length > 0 ? totalViews / videos.length : 0,
    avgDuration: videos.length > 0 ? totalDuration / videos.length : 0,
    monthlyStats,
    yearlyStats,
  };
}

// ============================================
// ADVANCED INSIGHTS - format, schedule and engagement
// ============================================

// Shorts vs Long-form Breakdown
export type VideoFormatType = 'shorts' | 'standard' | 'longForm';

export interface VideoFormatStats {
  count: number;
  totalViews: number;
  avgViews: number;
  totalLikes: number;
  avgLikes: number;
  totalComments: number;
  avgComments: number;
  totalDuration: number;
  avgDuration: number;
  engagementRate: number;
}

export interface ShortsBreakdown {
  shorts: VideoFormatStats;      // < 60 seconds
  standard: VideoFormatStats;    // 60s - 20min
  longForm: VideoFormatStats;    // > 20 minutes
  bestPerforming: VideoFormatType;
  recommendation: TranslatableMessage;
}

function calculateFormatStats(videos: YouTubeVideo[]): VideoFormatStats {
  if (videos.length === 0) {
    return {
      count: 0,
      totalViews: 0,
      avgViews: 0,
      totalLikes: 0,
      avgLikes: 0,
      totalComments: 0,
      avgComments: 0,
      totalDuration: 0,
      avgDuration: 0,
      engagementRate: 0,
    };
  }

  const totalViews = videos.reduce((sum, v) => sum + v.viewCount, 0);
  const totalLikes = videos.reduce((sum, v) => sum + v.likeCount, 0);
  const totalComments = videos.reduce((sum, v) => sum + v.commentCount, 0);
  const totalDuration = videos.reduce((sum, v) => sum + v.durationSeconds, 0);

  return {
    count: videos.length,
    totalViews,
    avgViews: totalViews / videos.length,
    totalLikes,
    avgLikes: totalLikes / videos.length,
    totalComments,
    avgComments: totalComments / videos.length,
    totalDuration,
    avgDuration: totalDuration / videos.length,
    engagementRate: totalViews > 0 ? ((totalLikes + totalComments) / totalViews) * 100 : 0,
  };
}

export function generateShortsBreakdown(videos: YouTubeVideo[]): ShortsBreakdown {
  const shorts = videos.filter(v => v.durationSeconds < 60);
  const standard = videos.filter(v => v.durationSeconds >= 60 && v.durationSeconds < 1200);
  const longForm = videos.filter(v => v.durationSeconds >= 1200);

  const shortsStats = calculateFormatStats(shorts);
  const standardStats = calculateFormatStats(standard);
  const longFormStats = calculateFormatStats(longForm);

  // Determine best performing format by engagement rate
  const formats: { type: VideoFormatType; stats: VideoFormatStats }[] = [
    { type: 'shorts', stats: shortsStats },
    { type: 'standard', stats: standardStats },
    { type: 'longForm', stats: longFormStats },
  ];

  const bestFormat = formats
    .filter(f => f.stats.count > 0)
    .sort((a, b) => b.stats.engagementRate - a.stats.engagementRate)[0];

  const bestPerforming = bestFormat?.type || 'standard';

  // Generate recommendation (using translation keys)
  let recommendation: TranslatableMessage;
  if (shortsStats.count === 0 && standardStats.engagementRate > 0) {
    recommendation = { key: 'considerShorts' };
  } else if (shortsStats.engagementRate > standardStats.engagementRate * 1.5) {
    recommendation = { key: 'shortsPerformWell' };
  } else if (longFormStats.engagementRate > standardStats.engagementRate * 1.2) {
    recommendation = { key: 'longFormEngages' };
  } else {
    recommendation = { key: 'balancedMix' };
  }

  return {
    shorts: shortsStats,
    standard: standardStats,
    longForm: longFormStats,
    bestPerforming,
    recommendation,
  };
}

// Upload Schedule Analysis
export interface UploadScheduleAnalysis {
  bestDayOfWeek: string;
  bestHour: number;
  avgViewsByDay: Record<string, number>;
  avgViewsByHour: Record<number, number>;
  uploadsByDay: Record<string, number>;
  uploadsByHour: Record<number, number>;
  consistency: 'low' | 'medium' | 'high';
  recommendation: TranslatableMessage;
}

const DAYS_OF_WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function generateUploadScheduleAnalysis(videos: YouTubeVideo[]): UploadScheduleAnalysis {
  const viewsByDay: Record<string, number[]> = {};
  const viewsByHour: Record<number, number[]> = {};
  const uploadsByDay: Record<string, number> = {};
  const uploadsByHour: Record<number, number> = {};

  // Initialize
  DAYS_OF_WEEK.forEach(day => {
    viewsByDay[day] = [];
    uploadsByDay[day] = 0;
  });
  for (let i = 0; i < 24; i++) {
    viewsByHour[i] = [];
    uploadsByHour[i] = 0;
  }

  // Analyze each video
  videos.forEach(video => {
    const date = new Date(video.publishedAt);
    const dayName = DAYS_OF_WEEK[date.getDay()];
    const hour = date.getHours();

    viewsByDay[dayName].push(video.viewCount);
    viewsByHour[hour].push(video.viewCount);
    uploadsByDay[dayName]++;
    uploadsByHour[hour]++;
  });

  // Calculate averages
  const avgViewsByDay: Record<string, number> = {};
  const avgViewsByHour: Record<number, number> = {};

  Object.entries(viewsByDay).forEach(([day, views]) => {
    avgViewsByDay[day] = views.length > 0 ? views.reduce((a, b) => a + b, 0) / views.length : 0;
  });

  Object.entries(viewsByHour).forEach(([hour, views]) => {
    avgViewsByHour[parseInt(hour)] = views.length > 0 ? views.reduce((a, b) => a + b, 0) / views.length : 0;
  });

  // Find best day and hour
  const bestDay = Object.entries(avgViewsByDay)
    .filter(([, avg]) => avg > 0)
    .sort((a, b) => b[1] - a[1])[0];
  const bestHourEntry = Object.entries(avgViewsByHour)
    .filter(([, avg]) => avg > 0)
    .sort((a, b) => b[1] - a[1])[0];

  // Calculate upload consistency
  const uploadDays = Object.values(uploadsByDay).filter(count => count > 0).length;
  const consistency: 'low' | 'medium' | 'high' =
    uploadDays >= 5 ? 'high' : uploadDays >= 3 ? 'medium' : 'low';

  // Generate recommendation (using translation keys)
  let recommendation: TranslatableMessage;
  if (bestDay && bestHourEntry) {
    recommendation = {
      key: 'bestUploadTime',
      params: { day: bestDay[0], hour: parseInt(bestHourEntry[0]) }
    };
  } else {
    recommendation = { key: 'uploadMoreForRecommendations' };
  }

  return {
    bestDayOfWeek: bestDay?.[0] || 'N/A',
    bestHour: bestHourEntry ? parseInt(bestHourEntry[0]) : 12,
    avgViewsByDay,
    avgViewsByHour,
    uploadsByDay,
    uploadsByHour,
    consistency,
    recommendation,
  };
}

// Engagement Score
export type EngagementRating = 'low' | 'average' | 'good' | 'excellent';

export interface EngagementMetrics {
  likeToViewRatio: number;      // likes / views (percentage)
  commentToViewRatio: number;   // comments / views (percentage)
  overallScore: number;         // 0-100 weighted score
  rating: EngagementRating;
  totalLikes: number;
  totalComments: number;
  totalViews: number;
  avgLikesPerVideo: number;
  avgCommentsPerVideo: number;
}

export function generateEngagementMetrics(videos: YouTubeVideo[]): EngagementMetrics {
  if (videos.length === 0) {
    return {
      likeToViewRatio: 0,
      commentToViewRatio: 0,
      overallScore: 0,
      rating: 'low',
      totalLikes: 0,
      totalComments: 0,
      totalViews: 0,
      avgLikesPerVideo: 0,
      avgCommentsPerVideo: 0,
    };
  }

  const totalLikes = videos.reduce((sum, v) => sum + v.likeCount, 0);
  const totalComments = videos.reduce((sum, v) => sum + v.commentCount, 0);
  const totalViews = videos.reduce((sum, v) => sum + v.viewCount, 0);

  const likeToViewRatio = totalViews > 0 ? (totalLikes / totalViews) * 100 : 0;
  const commentToViewRatio = totalViews > 0 ? (totalComments / totalViews) * 100 : 0;

  // Calculate overall score (weighted: likes 70%, comments 30%)
  // Industry benchmarks: 4% like ratio is excellent, 0.5% comment ratio is excellent
  const likeScore = Math.min(100, (likeToViewRatio / 4) * 100);
  const commentScore = Math.min(100, (commentToViewRatio / 0.5) * 100);
  const overallScore = Math.round(likeScore * 0.7 + commentScore * 0.3);

  // Determine rating
  let rating: EngagementRating;
  if (overallScore >= 80) rating = 'excellent';
  else if (overallScore >= 60) rating = 'good';
  else if (overallScore >= 40) rating = 'average';
  else rating = 'low';

  return {
    likeToViewRatio: Math.round(likeToViewRatio * 100) / 100,
    commentToViewRatio: Math.round(commentToViewRatio * 1000) / 1000,
    overallScore,
    rating,
    totalLikes,
    totalComments,
    totalViews,
    avgLikesPerVideo: Math.round(totalLikes / videos.length),
    avgCommentsPerVideo: Math.round(totalComments / videos.length),
  };
}

// ============================================
// ADVANCED INSIGHTS - health, growth and monetization estimates
// ============================================

// Monetization Intelligence
export interface MonetizationInsights {
  isPartnerEligible: boolean;
  partnerRequirements: {
    subscribers: { current: number; required: number; met: boolean };
    watchHours: { estimated: number; required: number; met: boolean };
  };
  estimatedCPM: number;                // Estimated CPM in USD
  estimatedMonthlyRevenue: number;     // Estimated monthly ad revenue
  estimatedYearlyRevenue: number;
  revenueByFormat: {
    shorts: number;
    standard: number;
    longForm: number;
  };
  sponsorshipPotential: 'low' | 'medium' | 'high' | 'very_high';
  estimatedSponsorshipRate: number;    // Per video sponsorship rate
}

// CPM estimates by content category (simplified, actual varies widely)
const BASE_CPM_USD = 2.5; // Average CPM
const SHORTS_CPM_MULTIPLIER = 0.04; // Shorts pay significantly less (~$0.04-0.06 per 1000)
const LONG_FORM_CPM_MULTIPLIER = 1.2; // Long-form typically pays more

export function generateMonetizationInsights(
  channel: ChannelInfo,
  videos: YouTubeVideo[]
): MonetizationInsights {
  const shortsBreakdown = generateShortsBreakdown(videos);

  // Calculate estimated watch hours (rough estimate based on views and avg duration)
  const avgWatchPercentage = 0.4; // Assume 40% average watch time
  const totalWatchSeconds = videos.reduce(
    (sum, v) => sum + (v.viewCount * v.durationSeconds * avgWatchPercentage),
    0
  );
  const estimatedWatchHours = totalWatchSeconds / 3600;

  // Partner eligibility
  const isPartnerEligible = channel.subscriberCount >= 1000 && estimatedWatchHours >= 4000;

  // Monthly views estimate (last 30 days approximation)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const recentVideos = videos.filter(v => new Date(v.publishedAt) >= thirtyDaysAgo);
  const recentViews = recentVideos.reduce((sum, v) => sum + v.viewCount, 0);

  // If no recent videos, estimate based on average
  const avgMonthlyViews = recentViews > 0
    ? recentViews
    : videos.length > 0
      ? (videos.reduce((sum, v) => sum + v.viewCount, 0) / videos.length) * 4 // Assume 4 videos/month
      : 0;

  // Calculate revenue by format
  const shortsRevenue = (shortsBreakdown.shorts.totalViews / 1000) * (BASE_CPM_USD * SHORTS_CPM_MULTIPLIER);
  const standardRevenue = (shortsBreakdown.standard.totalViews / 1000) * BASE_CPM_USD;
  const longFormRevenue = (shortsBreakdown.longForm.totalViews / 1000) * (BASE_CPM_USD * LONG_FORM_CPM_MULTIPLIER);

  // Monthly revenue estimate
  const estimatedMonthlyRevenue = (avgMonthlyViews / 1000) * BASE_CPM_USD;

  // Sponsorship potential based on subscribers and engagement
  const engagement = generateEngagementMetrics(videos);
  let sponsorshipPotential: 'low' | 'medium' | 'high' | 'very_high';
  let estimatedSponsorshipRate: number;

  if (channel.subscriberCount >= 1000000) {
    sponsorshipPotential = 'very_high';
    estimatedSponsorshipRate = 10000 + (channel.subscriberCount / 100000) * 1000;
  } else if (channel.subscriberCount >= 100000) {
    sponsorshipPotential = 'high';
    estimatedSponsorshipRate = 1000 + (channel.subscriberCount / 10000) * 100;
  } else if (channel.subscriberCount >= 10000) {
    sponsorshipPotential = 'medium';
    estimatedSponsorshipRate = 100 + (channel.subscriberCount / 1000) * 10;
  } else {
    sponsorshipPotential = 'low';
    estimatedSponsorshipRate = channel.subscriberCount * 0.01;
  }

  // Adjust based on engagement
  if (engagement.rating === 'excellent') {
    estimatedSponsorshipRate *= 1.5;
  } else if (engagement.rating === 'good') {
    estimatedSponsorshipRate *= 1.2;
  }

  return {
    isPartnerEligible,
    partnerRequirements: {
      subscribers: {
        current: channel.subscriberCount,
        required: 1000,
        met: channel.subscriberCount >= 1000,
      },
      watchHours: {
        estimated: Math.round(estimatedWatchHours),
        required: 4000,
        met: estimatedWatchHours >= 4000,
      },
    },
    estimatedCPM: BASE_CPM_USD,
    estimatedMonthlyRevenue: Math.round(estimatedMonthlyRevenue * 100) / 100,
    estimatedYearlyRevenue: Math.round(estimatedMonthlyRevenue * 12 * 100) / 100,
    revenueByFormat: {
      shorts: Math.round(shortsRevenue * 100) / 100,
      standard: Math.round(standardRevenue * 100) / 100,
      longForm: Math.round(longFormRevenue * 100) / 100,
    },
    sponsorshipPotential,
    estimatedSponsorshipRate: Math.round(estimatedSponsorshipRate),
  };
}

// ============================================
// ADVANCED INSIGHTS - virality and categories
// ============================================

// Title Analysis
export interface TitleAnalysis {
  avgTitleLength: number;
  optimalTitleLength: { min: number; max: number };
  titlesWithNumbers: { count: number; avgViews: number };
  titlesWithQuestions: { count: number; avgViews: number };
  titlesWithEmojis: { count: number; avgViews: number };
  topPerformingPatterns: { pattern: string; avgViews: number; count: number }[];
  recommendations: TranslatableMessage[];
}

export function generateTitleAnalysis(videos: YouTubeVideo[]): TitleAnalysis {
  if (videos.length === 0) {
    return {
      avgTitleLength: 0,
      optimalTitleLength: { min: 40, max: 60 },
      titlesWithNumbers: { count: 0, avgViews: 0 },
      titlesWithQuestions: { count: 0, avgViews: 0 },
      titlesWithEmojis: { count: 0, avgViews: 0 },
      topPerformingPatterns: [],
      recommendations: [],
    };
  }

  const avgTitleLength = videos.reduce((sum, v) => sum + v.title.length, 0) / videos.length;

  // Analyze titles with numbers
  const withNumbers = videos.filter(v => /\d/.test(v.title));
  const withQuestions = videos.filter(v => /\?/.test(v.title));
  const withEmojis = videos.filter(v => /[\u{1F300}-\u{1F9FF}]/u.test(v.title));

  const avgViewsWithNumbers = withNumbers.length > 0
    ? withNumbers.reduce((sum, v) => sum + v.viewCount, 0) / withNumbers.length
    : 0;
  const avgViewsWithQuestions = withQuestions.length > 0
    ? withQuestions.reduce((sum, v) => sum + v.viewCount, 0) / withQuestions.length
    : 0;
  const avgViewsWithEmojis = withEmojis.length > 0
    ? withEmojis.reduce((sum, v) => sum + v.viewCount, 0) / withEmojis.length
    : 0;

  // Find optimal title length (group by length ranges and find best performing)
  const lengthBuckets: Record<string, { views: number; count: number }> = {};
  videos.forEach(v => {
    const bucket = Math.floor(v.title.length / 10) * 10;
    const key = `${bucket}-${bucket + 10}`;
    if (!lengthBuckets[key]) {
      lengthBuckets[key] = { views: 0, count: 0 };
    }
    lengthBuckets[key].views += v.viewCount;
    lengthBuckets[key].count++;
  });

  let bestBucket = { min: 40, max: 60 };
  let bestAvg = 0;
  Object.entries(lengthBuckets).forEach(([key, data]) => {
    const avg = data.views / data.count;
    if (avg > bestAvg && data.count >= 3) {
      bestAvg = avg;
      const [min] = key.split('-').map(Number);
      bestBucket = { min, max: min + 10 };
    }
  });

  // Pattern analysis
  const patterns: { pattern: string; avgViews: number; count: number }[] = [];
  const avgViews = videos.reduce((sum, v) => sum + v.viewCount, 0) / videos.length;

  if (withNumbers.length >= 3) {
    patterns.push({
      pattern: 'numbers',
      avgViews: avgViewsWithNumbers,
      count: withNumbers.length,
    });
  }
  if (withQuestions.length >= 3) {
    patterns.push({
      pattern: 'questions',
      avgViews: avgViewsWithQuestions,
      count: withQuestions.length,
    });
  }
  if (withEmojis.length >= 3) {
    patterns.push({
      pattern: 'emojis',
      avgViews: avgViewsWithEmojis,
      count: withEmojis.length,
    });
  }

  // Generate recommendations
  const recommendations: TranslatableMessage[] = [];
  if (avgViewsWithNumbers > avgViews * 1.2) {
    recommendations.push({ key: 'numbersPerformBetter' });
  }
  if (avgViewsWithQuestions > avgViews * 1.2) {
    recommendations.push({ key: 'questionsDriveEngagement' });
  }
  if (avgTitleLength < 30) {
    recommendations.push({ key: 'considerLongerTitles' });
  } else if (avgTitleLength > 70) {
    recommendations.push({ key: 'shorterTitlesImprove' });
  }

  return {
    avgTitleLength: Math.round(avgTitleLength),
    optimalTitleLength: bestBucket,
    titlesWithNumbers: { count: withNumbers.length, avgViews: Math.round(avgViewsWithNumbers) },
    titlesWithQuestions: { count: withQuestions.length, avgViews: Math.round(avgViewsWithQuestions) },
    titlesWithEmojis: { count: withEmojis.length, avgViews: Math.round(avgViewsWithEmojis) },
    topPerformingPatterns: patterns.sort((a, b) => b.avgViews - a.avgViews),
    recommendations,
  };
}

// Tag Analysis
export interface TagAnalysis {
  totalUniqueTags: number;
  avgTagsPerVideo: number;
  topTags: { tag: string; count: number; avgViews: number }[];
  tagEffectiveness: { tag: string; viewsPerUse: number }[];
  recommendations: TranslatableMessage[];
}

export function generateTagAnalysis(videos: YouTubeVideo[]): TagAnalysis {
  if (videos.length === 0) {
    return {
      totalUniqueTags: 0,
      avgTagsPerVideo: 0,
      topTags: [],
      tagEffectiveness: [],
      recommendations: [],
    };
  }

  const tagStats: Record<string, { count: number; totalViews: number }> = {};
  let totalTags = 0;

  videos.forEach(video => {
    const tags = video.tags || [];
    totalTags += tags.length;

    tags.forEach(tag => {
      const normalizedTag = tag.toLowerCase().trim();
      if (!tagStats[normalizedTag]) {
        tagStats[normalizedTag] = { count: 0, totalViews: 0 };
      }
      tagStats[normalizedTag].count++;
      tagStats[normalizedTag].totalViews += video.viewCount;
    });
  });

  const uniqueTags = Object.keys(tagStats).length;
  const avgTagsPerVideo = totalTags / videos.length;

  // Top tags by usage
  const topTags = Object.entries(tagStats)
    .map(([tag, stats]) => ({
      tag,
      count: stats.count,
      avgViews: Math.round(stats.totalViews / stats.count),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  // Most effective tags (views per use)
  const tagEffectiveness = Object.entries(tagStats)
    .filter(([, stats]) => stats.count >= 3) // At least 3 uses
    .map(([tag, stats]) => ({
      tag,
      viewsPerUse: Math.round(stats.totalViews / stats.count),
    }))
    .sort((a, b) => b.viewsPerUse - a.viewsPerUse)
    .slice(0, 10);

  // Recommendations
  const recommendations: TranslatableMessage[] = [];
  if (avgTagsPerVideo < 5) {
    recommendations.push({ key: 'addMoreTags' });
  } else if (avgTagsPerVideo > 20) {
    recommendations.push({ key: 'focusOnFewerTags' });
  }
  if (tagEffectiveness.length > 0) {
    recommendations.push({ key: 'bestPerformingTag', params: { tag: tagEffectiveness[0].tag } });
  }

  return {
    totalUniqueTags: uniqueTags,
    avgTagsPerVideo: Math.round(avgTagsPerVideo * 10) / 10,
    topTags,
    tagEffectiveness,
    recommendations,
  };
}

// Viral Video Detection
export interface ViralVideoAnalysis {
  viralVideos: {
    video: YouTubeVideo;
    viralScore: number; // How many times above average
    possibleReasons: TranslatableMessage[];
  }[];
  viralThreshold: number; // Views threshold to be considered viral
  avgViews: number;
  viralRate: number; // % of videos that went viral
}

export function detectViralVideos(videos: YouTubeVideo[]): ViralVideoAnalysis {
  if (videos.length === 0) {
    return {
      viralVideos: [],
      viralThreshold: 0,
      avgViews: 0,
      viralRate: 0,
    };
  }

  const avgViews = videos.reduce((sum, v) => sum + v.viewCount, 0) / videos.length;
  const viralThreshold = avgViews * 3; // 3x average is considered viral

  const viralVideos = videos
    .filter(v => v.viewCount >= viralThreshold)
    .map(video => {
      const viralScore = video.viewCount / avgViews;
      const possibleReasons: TranslatableMessage[] = [];

      // Analyze why it might have gone viral (using translation keys)
      if (video.title.length < 50) possibleReasons.push({ key: 'shortTitle' });
      if (/\d/.test(video.title)) possibleReasons.push({ key: 'numberInTitle' });
      if (/\?/.test(video.title)) possibleReasons.push({ key: 'questionFormat' });
      if (video.durationSeconds < 60) possibleReasons.push({ key: 'shortFormContent' });
      if (video.durationSeconds > 600) possibleReasons.push({ key: 'inDepthContent' });

      // Check if posted at a good time (weekend)
      const date = new Date(video.publishedAt);
      if (date.getDay() === 0 || date.getDay() === 6) {
        possibleReasons.push({ key: 'postedOnWeekend' });
      }

      if (possibleReasons.length === 0) {
        possibleReasons.push({ key: 'strongContentQuality' });
      }

      return {
        video,
        viralScore: Math.round(viralScore * 10) / 10,
        possibleReasons,
      };
    })
    .sort((a, b) => b.viralScore - a.viralScore)
    .slice(0, 10);

  return {
    viralVideos,
    viralThreshold: Math.round(viralThreshold),
    avgViews: Math.round(avgViews),
    // One decimal: 10 viral videos out of 6,118 is 0.2%, not 0%.
    viralRate: Math.round((viralVideos.length / videos.length) * 1000) / 10,
  };
}

// Channel Health Score
export interface ChannelHealthScore {
  overallScore: number; // 0-100
  metrics: {
    uploadConsistency: { score: number; rating: string };
    engagementHealth: { score: number; rating: string };
    growthMomentum: { score: number; rating: string };
    contentQuality: { score: number; rating: string };
    audienceRetention: { score: number; rating: string };
  };
  strengths: TranslatableMessage[];
  improvements: TranslatableMessage[];
  healthRating: 'critical' | 'needs_attention' | 'healthy' | 'thriving';
}

export function calculateChannelHealthScore(
  channel: ChannelInfo,
  videos: YouTubeVideo[]
): ChannelHealthScore {
  if (videos.length === 0) {
    return {
      overallScore: 0,
      metrics: {
        uploadConsistency: { score: 0, rating: 'N/A' },
        engagementHealth: { score: 0, rating: 'N/A' },
        growthMomentum: { score: 0, rating: 'N/A' },
        contentQuality: { score: 0, rating: 'N/A' },
        audienceRetention: { score: 0, rating: 'N/A' },
      },
      strengths: [],
      improvements: [{ key: 'needMoreVideos' }],
      healthRating: 'critical',
    };
  }

  // 1. Upload Consistency (how regularly they upload)
  const sortedVideos = [...videos].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
  const recentVideos = sortedVideos.slice(0, Math.min(20, videos.length));
  let avgDaysBetweenUploads = 0;

  if (recentVideos.length >= 2) {
    const gaps: number[] = [];
    for (let i = 1; i < recentVideos.length; i++) {
      const gap = Math.abs(
        new Date(recentVideos[i - 1].publishedAt).getTime() -
        new Date(recentVideos[i].publishedAt).getTime()
      ) / (1000 * 60 * 60 * 24);
      gaps.push(gap);
    }
    avgDaysBetweenUploads = gaps.reduce((a, b) => a + b, 0) / gaps.length;
  }

  // Score: 100 if daily, decreases as gap increases
  const consistencyScore = Math.max(0, Math.min(100, 100 - (avgDaysBetweenUploads - 1) * 10));

  // 2. Engagement Health
  const engagement = generateEngagementMetrics(videos);
  const engagementScore = engagement.overallScore;

  // 3. Growth Momentum (recent vs older performance)
  const halfPoint = Math.floor(videos.length / 2);
  const recentHalf = sortedVideos.slice(0, halfPoint);
  const olderHalf = sortedVideos.slice(halfPoint);

  const recentAvgViews = recentHalf.length > 0
    ? recentHalf.reduce((sum, v) => sum + v.viewCount, 0) / recentHalf.length
    : 0;
  const olderAvgViews = olderHalf.length > 0
    ? olderHalf.reduce((sum, v) => sum + v.viewCount, 0) / olderHalf.length
    : 0;

  let growthScore = 50; // Neutral
  if (olderAvgViews > 0) {
    const growthRate = (recentAvgViews - olderAvgViews) / olderAvgViews;
    growthScore = Math.max(0, Math.min(100, 50 + growthRate * 100));
  }

  // 4. Content Quality (views-to-subscriber ratio)
  const avgViews = videos.reduce((sum, v) => sum + v.viewCount, 0) / videos.length;
  const viewsToSubRatio = channel.subscriberCount > 0 ? avgViews / channel.subscriberCount : 0;
  // 10%+ views-to-sub ratio is excellent
  const qualityScore = Math.min(100, viewsToSubRatio * 1000);

  // 5. Audience Retention (like-to-view as proxy)
  const avgLikeRatio = videos.reduce((sum, v) =>
    sum + (v.viewCount > 0 ? v.likeCount / v.viewCount : 0), 0
  ) / videos.length;
  const retentionScore = Math.min(100, avgLikeRatio * 2500); // 4% like ratio = 100

  // Calculate overall
  const overallScore = Math.round(
    consistencyScore * 0.2 +
    engagementScore * 0.25 +
    growthScore * 0.25 +
    qualityScore * 0.15 +
    retentionScore * 0.15
  );

  // Rating helper
  const getRating = (score: number): string => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Average';
    if (score >= 20) return 'Needs Work';
    return 'Critical';
  };

  // Determine strengths and improvements (using translation keys)
  const strengths: TranslatableMessage[] = [];
  const improvements: TranslatableMessage[] = [];

  if (consistencyScore >= 70) strengths.push({ key: 'consistentUploads' });
  else improvements.push({ key: 'uploadMoreConsistently' });

  if (engagementScore >= 70) strengths.push({ key: 'strongEngagement' });
  else improvements.push({ key: 'improveEngagement' });

  if (growthScore >= 60) strengths.push({ key: 'channelGrowing' });
  else if (growthScore < 40) improvements.push({ key: 'viewsDeclining' });

  if (qualityScore >= 60) strengths.push({ key: 'goodViewsToSubRatio' });
  else improvements.push({ key: 'reachMoreSubscribers' });

  // Health rating
  let healthRating: 'critical' | 'needs_attention' | 'healthy' | 'thriving';
  if (overallScore >= 75) healthRating = 'thriving';
  else if (overallScore >= 50) healthRating = 'healthy';
  else if (overallScore >= 25) healthRating = 'needs_attention';
  else healthRating = 'critical';

  return {
    overallScore,
    metrics: {
      uploadConsistency: { score: Math.round(consistencyScore), rating: getRating(consistencyScore) },
      engagementHealth: { score: Math.round(engagementScore), rating: getRating(engagementScore) },
      growthMomentum: { score: Math.round(growthScore), rating: getRating(growthScore) },
      contentQuality: { score: Math.round(qualityScore), rating: getRating(qualityScore) },
      audienceRetention: { score: Math.round(retentionScore), rating: getRating(retentionScore) },
    },
    strengths,
    improvements,
    healthRating,
  };
}

// Growth Prediction
export interface GrowthPrediction {
  currentSubscribers: number;
  currentViews: number;
  monthlySubGrowthRate: number;
  monthlyViewGrowthRate: number;
  predictions: {
    /** Horizon key, translated by the UI (`insights.period_3m`...). */
    period: GrowthPeriod;
    subscribers: number;
    views: number;
  }[];
  milestones: {
    target: number;
    type: 'subscribers' | 'views';
    estimatedDate: string | null;
    daysAway: number | null;
  }[];
  growthTrend: 'declining' | 'stable' | 'growing' | 'accelerating';
}

export type GrowthPeriod = '3m' | '6m' | '1y' | '2y';

/**
 * Bounds on the estimated monthly view growth. The estimate compares the
 * views of uploads from the last 30 days with the 30 days before, so one viral
 * upload can give +600%/month; compounded for 24 months that projected
 * 2e21 subscribers. +-10%/month keeps the 2-year projection under ~10x.
 */
export const MAX_MONTHLY_GROWTH_RATE = 0.1;
export const MIN_MONTHLY_GROWTH_RATE = -0.1;

export function predictGrowth(
  channel: ChannelInfo,
  videos: YouTubeVideo[]
): GrowthPrediction {
  // Sort videos by date
  const sortedVideos = [...videos].sort(
    (a, b) => new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime()
  );

  // Calculate monthly growth from video data
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

  const recentVideos = sortedVideos.filter(v => new Date(v.publishedAt) >= thirtyDaysAgo);
  const previousVideos = sortedVideos.filter(v => {
    const date = new Date(v.publishedAt);
    return date >= sixtyDaysAgo && date < thirtyDaysAgo;
  });

  const recentViews = recentVideos.reduce((sum, v) => sum + v.viewCount, 0);
  const previousViews = previousVideos.reduce((sum, v) => sum + v.viewCount, 0);

  // Estimate growth rates
  let monthlyViewGrowthRate = 0;
  if (previousViews > 0) {
    monthlyViewGrowthRate = (recentViews - previousViews) / previousViews;
  } else if (recentViews > 0) {
    monthlyViewGrowthRate = 0.1; // Assume 10% if no previous data
  }

  monthlyViewGrowthRate = Math.min(MAX_MONTHLY_GROWTH_RATE, Math.max(MIN_MONTHLY_GROWTH_RATE, monthlyViewGrowthRate));

  // Subscriber growth estimation (rough based on view growth)
  const monthlySubGrowthRate = monthlyViewGrowthRate * 0.8; // Usually slightly lower

  // Generate predictions
  const predictions: GrowthPrediction['predictions'] = [];

  const periods: GrowthPeriod[] = ['3m', '6m', '1y', '2y'];
  const months = [3, 6, 12, 24];

  // Each horizon compounds from today's numbers (not from the previous
  // horizon), so "6 months" really means 6 months of growth.
  months.forEach((m, i) => {
    predictions.push({
      period: periods[i],
      subscribers: Math.round(channel.subscriberCount * Math.pow(1 + monthlySubGrowthRate, m)),
      views: Math.round(channel.viewCount * Math.pow(1 + monthlyViewGrowthRate, m)),
    });
  });

  // Calculate milestones
  const subMilestones = [1000, 10000, 100000, 1000000, 10000000];
  const viewMilestones = [10000, 100000, 1000000, 10000000, 100000000];

  const milestones: GrowthPrediction['milestones'] = [];

  // Next subscriber milestone
  const nextSubMilestone = subMilestones.find(m => m > channel.subscriberCount);
  if (nextSubMilestone && monthlySubGrowthRate > 0) {
    const monthsToMilestone = Math.log(nextSubMilestone / channel.subscriberCount) /
      Math.log(1 + monthlySubGrowthRate);
    const daysAway = Math.round(monthsToMilestone * 30);
    const estimatedDate = new Date(now.getTime() + daysAway * 24 * 60 * 60 * 1000);

    milestones.push({
      target: nextSubMilestone,
      type: 'subscribers',
      estimatedDate: daysAway < 365 * 5 ? estimatedDate.toISOString().split('T')[0] : null,
      daysAway: daysAway < 365 * 5 ? daysAway : null,
    });
  }

  // Next view milestone
  const nextViewMilestone = viewMilestones.find(m => m > channel.viewCount);
  if (nextViewMilestone && monthlyViewGrowthRate > 0) {
    const monthsToMilestone = Math.log(nextViewMilestone / channel.viewCount) /
      Math.log(1 + monthlyViewGrowthRate);
    const daysAway = Math.round(monthsToMilestone * 30);
    const estimatedDate = new Date(now.getTime() + daysAway * 24 * 60 * 60 * 1000);

    milestones.push({
      target: nextViewMilestone,
      type: 'views',
      estimatedDate: daysAway < 365 * 5 ? estimatedDate.toISOString().split('T')[0] : null,
      daysAway: daysAway < 365 * 5 ? daysAway : null,
    });
  }

  // Determine growth trend
  let growthTrend: GrowthPrediction['growthTrend'];
  if (monthlySubGrowthRate < -0.05) growthTrend = 'declining';
  else if (monthlySubGrowthRate < 0.02) growthTrend = 'stable';
  else if (monthlySubGrowthRate < 0.1) growthTrend = 'growing';
  else growthTrend = 'accelerating';

  return {
    currentSubscribers: channel.subscriberCount,
    currentViews: channel.viewCount,
    monthlySubGrowthRate: Math.round(monthlySubGrowthRate * 1000) / 10,
    monthlyViewGrowthRate: Math.round(monthlyViewGrowthRate * 1000) / 10,
    predictions,
    milestones,
    growthTrend,
  };
}

// Category Performance Analysis
export interface CategoryPerformance {
  categories: {
    categoryId: string;
    categoryName: string;
    videoCount: number;
    totalViews: number;
    avgViews: number;
    avgEngagement: number;
  }[];
  bestCategory: { categoryId: string; categoryName: string } | null;
  recommendations: TranslatableMessage[];
}

// YouTube category ID mapping
const YOUTUBE_CATEGORIES: Record<string, string> = {
  '1': 'Film & Animation',
  '2': 'Autos & Vehicles',
  '10': 'Music',
  '15': 'Pets & Animals',
  '17': 'Sports',
  '18': 'Short Movies',
  '19': 'Travel & Events',
  '20': 'Gaming',
  '21': 'Videoblogging',
  '22': 'People & Blogs',
  '23': 'Comedy',
  '24': 'Entertainment',
  '25': 'News & Politics',
  '26': 'Howto & Style',
  '27': 'Education',
  '28': 'Science & Technology',
  '29': 'Nonprofits & Activism',
  '30': 'Movies',
  '31': 'Anime/Animation',
  '32': 'Action/Adventure',
  '33': 'Classics',
  '34': 'Comedy',
  '35': 'Documentary',
  '36': 'Drama',
  '37': 'Family',
  '38': 'Foreign',
  '39': 'Horror',
  '40': 'Sci-Fi/Fantasy',
  '41': 'Thriller',
  '42': 'Shorts',
  '43': 'Shows',
  '44': 'Trailers',
};

export function analyzeCategoryPerformance(videos: YouTubeVideo[]): CategoryPerformance {
  if (videos.length === 0) {
    return {
      categories: [],
      bestCategory: null,
      recommendations: [],
    };
  }

  const categoryStats: Record<string, {
    videoCount: number;
    totalViews: number;
    totalLikes: number;
    totalComments: number;
  }> = {};

  videos.forEach(video => {
    const catId = video.categoryId || 'unknown';
    if (!categoryStats[catId]) {
      categoryStats[catId] = {
        videoCount: 0,
        totalViews: 0,
        totalLikes: 0,
        totalComments: 0,
      };
    }
    categoryStats[catId].videoCount++;
    categoryStats[catId].totalViews += video.viewCount;
    categoryStats[catId].totalLikes += video.likeCount;
    categoryStats[catId].totalComments += video.commentCount;
  });

  const categories = Object.entries(categoryStats)
    .filter(([id]) => id !== 'unknown')
    .map(([categoryId, stats]) => ({
      categoryId,
      categoryName: YOUTUBE_CATEGORIES[categoryId] || `Category ${categoryId}`,
      videoCount: stats.videoCount,
      totalViews: stats.totalViews,
      avgViews: Math.round(stats.totalViews / stats.videoCount),
      avgEngagement: stats.totalViews > 0
        ? Math.round(((stats.totalLikes + stats.totalComments) / stats.totalViews) * 10000) / 100
        : 0,
    }))
    .sort((a, b) => b.avgViews - a.avgViews);

  const bestCategory = categories.length > 0
    ? { categoryId: categories[0].categoryId, categoryName: categories[0].categoryName }
    : null;

  const recommendations: TranslatableMessage[] = [];
  if (categories.length > 1) {
    const avgViewsOverall = videos.reduce((sum, v) => sum + v.viewCount, 0) / videos.length;
    if (categories[0].avgViews > avgViewsOverall * 1.5) {
      recommendations.push({ key: 'categoryPerformsBetter', params: { categoryId: categories[0].categoryId } });
    }
    if (categories.length >= 2 && categories[categories.length - 1].avgViews < avgViewsOverall * 0.5) {
      recommendations.push({ key: 'considerReducingCategory', params: { categoryId: categories[categories.length - 1].categoryId } });
    }
  }

  return {
    categories,
    bestCategory,
    recommendations,
  };
}

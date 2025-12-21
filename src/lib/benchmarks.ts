/**
 * YouTube Industry Benchmarks
 *
 * Data sourced from public industry reports and Social Blade statistics.
 * These are approximate averages and should be used for comparative guidance only.
 */

// YouTube category ID mapping (same as in youtube.ts)
export const YOUTUBE_CATEGORIES: Record<string, string> = {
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
};

export interface CategoryBenchmark {
  categoryId: string;
  categoryName: string;
  avgViewsPerVideo: number;           // Average views per video
  avgEngagementRate: number;          // Likes + Comments / Views * 100
  avgLikeRatio: number;               // Likes / Views * 100
  avgCommentRatio: number;            // Comments / Views * 100
  avgUploadsPerMonth: number;         // Average uploads per month for successful channels
  avgVideoDurationMinutes: number;    // Optimal video duration
  avgViewsToSubRatio: number;         // Views per video / Subscribers * 100
  growthBenchmark: {
    slow: number;                     // Monthly sub growth rate %
    average: number;
    fast: number;
  };
}

// Industry benchmarks by category (approximate data from industry reports)
export const CATEGORY_BENCHMARKS: Record<string, CategoryBenchmark> = {
  '1': { // Film & Animation
    categoryId: '1',
    categoryName: 'Film & Animation',
    avgViewsPerVideo: 50000,
    avgEngagementRate: 4.2,
    avgLikeRatio: 3.8,
    avgCommentRatio: 0.4,
    avgUploadsPerMonth: 4,
    avgVideoDurationMinutes: 8,
    avgViewsToSubRatio: 15,
    growthBenchmark: { slow: 1, average: 3, fast: 8 },
  },
  '2': { // Autos & Vehicles
    categoryId: '2',
    categoryName: 'Autos & Vehicles',
    avgViewsPerVideo: 35000,
    avgEngagementRate: 4.5,
    avgLikeRatio: 4.0,
    avgCommentRatio: 0.5,
    avgUploadsPerMonth: 6,
    avgVideoDurationMinutes: 12,
    avgViewsToSubRatio: 12,
    growthBenchmark: { slow: 1.5, average: 4, fast: 10 },
  },
  '10': { // Music
    categoryId: '10',
    categoryName: 'Music',
    avgViewsPerVideo: 150000,
    avgEngagementRate: 5.0,
    avgLikeRatio: 4.5,
    avgCommentRatio: 0.5,
    avgUploadsPerMonth: 2,
    avgVideoDurationMinutes: 4,
    avgViewsToSubRatio: 25,
    growthBenchmark: { slow: 0.5, average: 2, fast: 5 },
  },
  '15': { // Pets & Animals
    categoryId: '15',
    categoryName: 'Pets & Animals',
    avgViewsPerVideo: 80000,
    avgEngagementRate: 5.5,
    avgLikeRatio: 5.0,
    avgCommentRatio: 0.5,
    avgUploadsPerMonth: 8,
    avgVideoDurationMinutes: 5,
    avgViewsToSubRatio: 20,
    growthBenchmark: { slow: 2, average: 5, fast: 12 },
  },
  '17': { // Sports
    categoryId: '17',
    categoryName: 'Sports',
    avgViewsPerVideo: 60000,
    avgEngagementRate: 4.0,
    avgLikeRatio: 3.5,
    avgCommentRatio: 0.5,
    avgUploadsPerMonth: 10,
    avgVideoDurationMinutes: 10,
    avgViewsToSubRatio: 15,
    growthBenchmark: { slow: 1, average: 3, fast: 8 },
  },
  '19': { // Travel & Events
    categoryId: '19',
    categoryName: 'Travel & Events',
    avgViewsPerVideo: 25000,
    avgEngagementRate: 4.8,
    avgLikeRatio: 4.3,
    avgCommentRatio: 0.5,
    avgUploadsPerMonth: 4,
    avgVideoDurationMinutes: 15,
    avgViewsToSubRatio: 10,
    growthBenchmark: { slow: 1, average: 3, fast: 7 },
  },
  '20': { // Gaming
    categoryId: '20',
    categoryName: 'Gaming',
    avgViewsPerVideo: 45000,
    avgEngagementRate: 5.5,
    avgLikeRatio: 5.0,
    avgCommentRatio: 0.5,
    avgUploadsPerMonth: 12,
    avgVideoDurationMinutes: 18,
    avgViewsToSubRatio: 8,
    growthBenchmark: { slow: 2, average: 5, fast: 15 },
  },
  '22': { // People & Blogs
    categoryId: '22',
    categoryName: 'People & Blogs',
    avgViewsPerVideo: 30000,
    avgEngagementRate: 5.0,
    avgLikeRatio: 4.5,
    avgCommentRatio: 0.5,
    avgUploadsPerMonth: 6,
    avgVideoDurationMinutes: 12,
    avgViewsToSubRatio: 12,
    growthBenchmark: { slow: 1.5, average: 4, fast: 10 },
  },
  '23': { // Comedy
    categoryId: '23',
    categoryName: 'Comedy',
    avgViewsPerVideo: 100000,
    avgEngagementRate: 6.0,
    avgLikeRatio: 5.5,
    avgCommentRatio: 0.5,
    avgUploadsPerMonth: 4,
    avgVideoDurationMinutes: 8,
    avgViewsToSubRatio: 18,
    growthBenchmark: { slow: 2, average: 5, fast: 12 },
  },
  '24': { // Entertainment
    categoryId: '24',
    categoryName: 'Entertainment',
    avgViewsPerVideo: 75000,
    avgEngagementRate: 4.5,
    avgLikeRatio: 4.0,
    avgCommentRatio: 0.5,
    avgUploadsPerMonth: 8,
    avgVideoDurationMinutes: 10,
    avgViewsToSubRatio: 15,
    growthBenchmark: { slow: 1.5, average: 4, fast: 10 },
  },
  '25': { // News & Politics
    categoryId: '25',
    categoryName: 'News & Politics',
    avgViewsPerVideo: 40000,
    avgEngagementRate: 3.5,
    avgLikeRatio: 3.0,
    avgCommentRatio: 0.5,
    avgUploadsPerMonth: 20,
    avgVideoDurationMinutes: 8,
    avgViewsToSubRatio: 10,
    growthBenchmark: { slow: 1, average: 3, fast: 8 },
  },
  '26': { // Howto & Style
    categoryId: '26',
    categoryName: 'Howto & Style',
    avgViewsPerVideo: 35000,
    avgEngagementRate: 4.0,
    avgLikeRatio: 3.5,
    avgCommentRatio: 0.5,
    avgUploadsPerMonth: 6,
    avgVideoDurationMinutes: 12,
    avgViewsToSubRatio: 12,
    growthBenchmark: { slow: 1, average: 3, fast: 8 },
  },
  '27': { // Education
    categoryId: '27',
    categoryName: 'Education',
    avgViewsPerVideo: 40000,
    avgEngagementRate: 4.5,
    avgLikeRatio: 4.0,
    avgCommentRatio: 0.5,
    avgUploadsPerMonth: 4,
    avgVideoDurationMinutes: 15,
    avgViewsToSubRatio: 12,
    growthBenchmark: { slow: 1.5, average: 4, fast: 10 },
  },
  '28': { // Science & Technology
    categoryId: '28',
    categoryName: 'Science & Technology',
    avgViewsPerVideo: 50000,
    avgEngagementRate: 4.2,
    avgLikeRatio: 3.8,
    avgCommentRatio: 0.4,
    avgUploadsPerMonth: 4,
    avgVideoDurationMinutes: 12,
    avgViewsToSubRatio: 15,
    growthBenchmark: { slow: 1, average: 3, fast: 8 },
  },
};

// Default benchmark for unknown categories
const DEFAULT_BENCHMARK: CategoryBenchmark = {
  categoryId: 'default',
  categoryName: 'General',
  avgViewsPerVideo: 40000,
  avgEngagementRate: 4.5,
  avgLikeRatio: 4.0,
  avgCommentRatio: 0.5,
  avgUploadsPerMonth: 6,
  avgVideoDurationMinutes: 10,
  avgViewsToSubRatio: 12,
  growthBenchmark: { slow: 1, average: 3, fast: 8 },
};

// Translatable message for i18n support
export interface TranslatableMessage {
  key: string;
  params?: Record<string, string | number>;
}

export interface BenchmarkComparison {
  categoryId: string;
  categoryName: string;
  metrics: {
    viewsPerVideo: {
      channel: number;
      benchmark: number;
      difference: number;
      percentDiff: number;
      rating: 'below' | 'average' | 'above' | 'excellent';
    };
    engagementRate: {
      channel: number;
      benchmark: number;
      difference: number;
      percentDiff: number;
      rating: 'below' | 'average' | 'above' | 'excellent';
    };
    uploadsPerMonth: {
      channel: number;
      benchmark: number;
      difference: number;
      percentDiff: number;
      rating: 'below' | 'average' | 'above' | 'excellent';
    };
    videoDuration: {
      channel: number;
      benchmark: number;
      difference: number;
      percentDiff: number;
      rating: 'below' | 'average' | 'above' | 'excellent';
    };
    viewsToSubRatio: {
      channel: number;
      benchmark: number;
      difference: number;
      percentDiff: number;
      rating: 'below' | 'average' | 'above' | 'excellent';
    };
  };
  overallRating: 'below_average' | 'average' | 'above_average' | 'top_performer';
  strengths: TranslatableMessage[];
  improvements: TranslatableMessage[];
}

export interface ChannelMetrics {
  avgViewsPerVideo: number;
  avgEngagementRate: number;
  uploadsPerMonth: number;
  avgVideoDurationMinutes: number;
  viewsToSubRatio: number;
  primaryCategoryId?: string;
}

function getRating(percentDiff: number): 'below' | 'average' | 'above' | 'excellent' {
  if (percentDiff < -25) return 'below';
  if (percentDiff < 15) return 'average';
  if (percentDiff < 50) return 'above';
  return 'excellent';
}

function getOverallRating(avgPercentDiff: number): BenchmarkComparison['overallRating'] {
  if (avgPercentDiff < -20) return 'below_average';
  if (avgPercentDiff < 20) return 'average';
  if (avgPercentDiff < 50) return 'above_average';
  return 'top_performer';
}

export function compareToBenchmarks(
  channelMetrics: ChannelMetrics,
  categoryId?: string
): BenchmarkComparison {
  const catId = categoryId || channelMetrics.primaryCategoryId || 'default';
  const benchmark = CATEGORY_BENCHMARKS[catId] || DEFAULT_BENCHMARK;

  const calculateMetric = (channel: number, bench: number) => {
    const difference = channel - bench;
    const percentDiff = bench > 0 ? ((channel - bench) / bench) * 100 : 0;
    return {
      channel,
      benchmark: bench,
      difference: Math.round(difference * 100) / 100,
      percentDiff: Math.round(percentDiff * 10) / 10,
      rating: getRating(percentDiff),
    };
  };

  const metrics = {
    viewsPerVideo: calculateMetric(channelMetrics.avgViewsPerVideo, benchmark.avgViewsPerVideo),
    engagementRate: calculateMetric(channelMetrics.avgEngagementRate, benchmark.avgEngagementRate),
    uploadsPerMonth: calculateMetric(channelMetrics.uploadsPerMonth, benchmark.avgUploadsPerMonth),
    videoDuration: calculateMetric(channelMetrics.avgVideoDurationMinutes, benchmark.avgVideoDurationMinutes),
    viewsToSubRatio: calculateMetric(channelMetrics.viewsToSubRatio, benchmark.avgViewsToSubRatio),
  };

  // Calculate overall rating
  const avgPercentDiff = (
    metrics.viewsPerVideo.percentDiff +
    metrics.engagementRate.percentDiff +
    metrics.uploadsPerMonth.percentDiff +
    metrics.viewsToSubRatio.percentDiff
  ) / 4;

  // Determine strengths and improvements (using translation keys)
  const strengths: TranslatableMessage[] = [];
  const improvements: TranslatableMessage[] = [];

  if (metrics.viewsPerVideo.rating === 'excellent' || metrics.viewsPerVideo.rating === 'above') {
    strengths.push({ key: 'viewsAboveAverage', params: { percent: Math.abs(metrics.viewsPerVideo.percentDiff).toFixed(0) } });
  } else if (metrics.viewsPerVideo.rating === 'below') {
    improvements.push({ key: 'viewsBelowAverage', params: { percent: Math.abs(metrics.viewsPerVideo.percentDiff).toFixed(0) } });
  }

  if (metrics.engagementRate.rating === 'excellent' || metrics.engagementRate.rating === 'above') {
    strengths.push({ key: 'engagementAboveAverage', params: { percent: Math.abs(metrics.engagementRate.percentDiff).toFixed(0) } });
  } else if (metrics.engagementRate.rating === 'below') {
    improvements.push({ key: 'engagementBelowAverage', params: { percent: Math.abs(metrics.engagementRate.percentDiff).toFixed(0) } });
  }

  if (metrics.uploadsPerMonth.rating === 'excellent' || metrics.uploadsPerMonth.rating === 'above') {
    strengths.push({ key: 'uploadFrequencyHigh' });
  } else if (metrics.uploadsPerMonth.rating === 'below') {
    improvements.push({ key: 'uploadFrequencyLow' });
  }

  if (metrics.viewsToSubRatio.rating === 'excellent' || metrics.viewsToSubRatio.rating === 'above') {
    strengths.push({ key: 'subscribersEngaged' });
  } else if (metrics.viewsToSubRatio.rating === 'below') {
    improvements.push({ key: 'reengageSubscribers' });
  }

  return {
    categoryId: benchmark.categoryId,
    categoryName: benchmark.categoryName,
    metrics,
    overallRating: getOverallRating(avgPercentDiff),
    strengths: strengths.slice(0, 3),
    improvements: improvements.slice(0, 3),
  };
}

// Export function to get benchmark for a specific category
export function getBenchmarkForCategory(categoryId: string): CategoryBenchmark {
  return CATEGORY_BENCHMARKS[categoryId] || DEFAULT_BENCHMARK;
}

// Export function to get all available categories with benchmarks
export function getAvailableCategories(): { id: string; name: string }[] {
  return Object.entries(CATEGORY_BENCHMARKS).map(([id, benchmark]) => ({
    id,
    name: benchmark.categoryName,
  }));
}

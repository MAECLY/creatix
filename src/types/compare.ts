// Types for Channel Comparison Feature

export interface VideoBasic {
  id: string;
  title: string;
  publishedAt: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  duration: string;
  thumbnailUrl: string;
  isShort: boolean;
}

export interface CategoryStats {
  categoryId: string;
  categoryName: string;
  videoCount: number;
  totalViews: number;
  avgViews: number;
  percentage: number;
}

export interface TitleAnalysis {
  avgLength: number;
  hasEmoji: number; // percentage
  hasNumbers: number; // percentage
  hasAllCaps: number; // percentage of words in caps
  commonWords: { word: string; count: number }[];
}

export interface GrowthTrend {
  trend: 'declining' | 'stable' | 'growing' | 'explosive';
  percentageChange: number;
  dataPoints: { date: string; value: number }[];
}

// Basic channel data (Free tier - just for display, comparison requires Supporter+)
export interface BasicChannelData {
  id: string;
  title: string;
  thumbnailUrl: string;
  subscriberCount: number;
  videoCount: number;
  viewCount: number;
}

// Enhanced channel data for comparison
export interface EnhancedChannelData extends BasicChannelData {
  // Additional basic info
  channelCreatedAt: string;
  customUrl: string;
  description: string;
  country: string;
  bannerUrl?: string;

  // Computed metrics (Supporter+)
  channelAgeMonths: number;
  uploadFrequency: number; // videos per month
  avgViewsPerVideo: number;
  engagementRate: number; // (likes + comments) / views * 100

  // Shorts breakdown (Supporter+)
  shortsCount: number;
  longsCount: number;
  shortsPercentage: number;
  shortsViewsAvg: number;
  longsViewsAvg: number;
  shortsEngagementRate: number;
  longsEngagementRate: number;

  // Pro features
  topVideos: VideoBasic[];
  viralVideos: VideoBasic[]; // videos with >10x avg views
  viralRatio: number; // percentage of videos that went viral
  categoryBreakdown: CategoryStats[];
  titlePatterns: TitleAnalysis;
  recentVideos: VideoBasic[]; // last 30 videos for trend analysis

  // Monetization and health metrics
  estimatedMonthlyRevenue: { min: number; max: number };
  estimatedRPM: number;
  sponsorPotential: 'low' | 'medium' | 'high' | 'very_high';
  healthScore: number; // 0-100
  growthTrend: GrowthTrend;
  predictedSubsIn6Months: number;
  consistencyScore: number; // 0-100, based on upload regularity
}

// Comparison result for the table
export interface ComparisonMetric {
  key: string;
  label: string;
  values: { channelId: string; value: number; formatted: string }[];
  winner: string | null; // channelId of winner, null if tie
  difference: number; // percentage difference between best and worst
  higherIsBetter: boolean;
}

// Colors for charts
export const CHANNEL_COLORS = [
  '#06b6d4', // cyan-500
  '#8b5cf6', // violet-500
  '#f97316', // orange-500
  '#10b981', // emerald-500
  '#ec4899', // pink-500
];

// Category ID to name mapping (YouTube categories)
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

// RPM estimates by category (USD per 1000 views)
export const CATEGORY_RPM_ESTIMATES: Record<string, { min: number; max: number }> = {
  '28': { min: 4, max: 12 },  // Science & Technology
  '27': { min: 3, max: 10 },  // Education
  '26': { min: 2, max: 8 },   // Howto & Style
  '20': { min: 1.5, max: 6 }, // Gaming
  '24': { min: 1, max: 5 },   // Entertainment
  '10': { min: 0.5, max: 3 }, // Music
  '22': { min: 1, max: 4 },   // People & Blogs
  'default': { min: 1, max: 4 },
};

// Helper functions
export function formatNumber(num: number): string {
  if (num >= 1_000_000_000) {
    return (num / 1_000_000_000).toFixed(1) + 'B';
  }
  if (num >= 1_000_000) {
    return (num / 1_000_000).toFixed(1) + 'M';
  }
  if (num >= 1_000) {
    return (num / 1_000).toFixed(1) + 'K';
  }
  return num.toLocaleString();
}

export function formatCurrency(num: number): string {
  return '$' + num.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

export function formatPercentage(num: number): string {
  return num.toFixed(1) + '%';
}

export function getChannelAge(createdAt: string): { months: number; formatted: string } {
  const created = new Date(createdAt);
  const now = new Date();
  const months = Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24 * 30));

  if (months >= 12) {
    const years = Math.floor(months / 12);
    return { months, formatted: `${years} ${years === 1 ? 'year' : 'years'}` };
  }
  return { months, formatted: `${months} months` };
}

export function calculateHealthScore(channel: EnhancedChannelData): number {
  let score = 0;

  // Upload consistency (25 points)
  if (channel.uploadFrequency >= 12) score += 25; // weekly+
  else if (channel.uploadFrequency >= 4) score += 20; // weekly-ish
  else if (channel.uploadFrequency >= 2) score += 15; // bi-weekly
  else if (channel.uploadFrequency >= 1) score += 10; // monthly
  else score += 5;

  // Engagement rate (25 points)
  if (channel.engagementRate >= 10) score += 25;
  else if (channel.engagementRate >= 5) score += 20;
  else if (channel.engagementRate >= 2) score += 15;
  else if (channel.engagementRate >= 1) score += 10;
  else score += 5;

  // Growth trend (25 points)
  if (channel.growthTrend.trend === 'explosive') score += 25;
  else if (channel.growthTrend.trend === 'growing') score += 20;
  else if (channel.growthTrend.trend === 'stable') score += 15;
  else score += 5;

  // Viral content (25 points)
  if (channel.viralRatio >= 20) score += 25;
  else if (channel.viralRatio >= 10) score += 20;
  else if (channel.viralRatio >= 5) score += 15;
  else if (channel.viralRatio >= 1) score += 10;
  else score += 5;

  return Math.min(100, score);
}

export function getSponsorPotential(channel: EnhancedChannelData): 'low' | 'medium' | 'high' | 'very_high' {
  const score =
    (channel.subscriberCount >= 100000 ? 2 : channel.subscriberCount >= 10000 ? 1 : 0) +
    (channel.engagementRate >= 5 ? 2 : channel.engagementRate >= 2 ? 1 : 0) +
    (channel.uploadFrequency >= 4 ? 1 : 0);

  if (score >= 5) return 'very_high';
  if (score >= 3) return 'high';
  if (score >= 2) return 'medium';
  return 'low';
}

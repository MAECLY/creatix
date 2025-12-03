// YouTube API utilities
// Note: YouTube Data API v3 requires an API key from Google Cloud Console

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
export function extractChannelId(url: string): { type: 'id' | 'handle' | 'username'; value: string } | null {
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
  return num.toString();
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

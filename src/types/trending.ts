// Types for Trending Thumbnails Explorer

export interface TrendingVideo {
  videoId: string;
  title: string;
  channelName: string;
  channelId: string;
  viewCount: number;
  publishedAt: string;
  thumbnailUrl: string;
  categoryId: string;
  duration: string;
}

export interface TrendingFilters {
  category: string;
  region: string;
}

export interface VideoCategory {
  id: string;
  nameKey: string; // i18n key
}

export interface Region {
  code: string;
  nameKey: string; // i18n key
}

// YouTube video categories
export const VIDEO_CATEGORIES: VideoCategory[] = [
  { id: '0', nameKey: 'all' },
  { id: '1', nameKey: 'filmAnimation' },
  { id: '10', nameKey: 'music' },
  { id: '15', nameKey: 'petsAnimals' },
  { id: '17', nameKey: 'sports' },
  { id: '20', nameKey: 'gaming' },
  { id: '22', nameKey: 'peopleBlogs' },
  { id: '23', nameKey: 'comedy' },
  { id: '24', nameKey: 'entertainment' },
  { id: '25', nameKey: 'newsPolitics' },
  { id: '26', nameKey: 'howtoStyle' },
  { id: '27', nameKey: 'education' },
  { id: '28', nameKey: 'scienceTech' },
];

// Popular regions
export const REGIONS: Region[] = [
  { code: 'US', nameKey: 'us' },
  { code: 'GB', nameKey: 'gb' },
  { code: 'CA', nameKey: 'ca' },
  { code: 'AU', nameKey: 'au' },
  { code: 'DE', nameKey: 'de' },
  { code: 'FR', nameKey: 'fr' },
  { code: 'ES', nameKey: 'es' },
  { code: 'MX', nameKey: 'mx' },
  { code: 'BR', nameKey: 'br' },
  { code: 'JP', nameKey: 'jp' },
  { code: 'KR', nameKey: 'kr' },
  { code: 'IN', nameKey: 'in' },
];

// Format ISO 8601 duration to human readable
export function formatDuration(duration: string): string {
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return '0:00';

  const hours = match[1] ? parseInt(match[1]) : 0;
  const minutes = match[2] ? parseInt(match[2]) : 0;
  const seconds = match[3] ? parseInt(match[3]) : 0;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

// Format view count
export function formatViewCount(views: number): string {
  if (views >= 1_000_000_000) {
    return `${(views / 1_000_000_000).toFixed(1)}B`;
  }
  if (views >= 1_000_000) {
    return `${(views / 1_000_000).toFixed(1)}M`;
  }
  if (views >= 1_000) {
    return `${(views / 1_000).toFixed(1)}K`;
  }
  return views.toString();
}

// Format relative time
export function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffDays > 365) {
    return `${Math.floor(diffDays / 365)}y`;
  }
  if (diffDays > 30) {
    return `${Math.floor(diffDays / 30)}mo`;
  }
  if (diffDays > 0) {
    return `${diffDays}d`;
  }
  if (diffHours > 0) {
    return `${diffHours}h`;
  }
  return 'now';
}

// Tags Extractor Types
import type { TranslatableMessage } from '@/lib/youtube';

// Single video tags result from API
export interface SingleVideoTagsResult {
  videoId: string;
  title: string;
  channelTitle: string;
  publishedAt: string;
  thumbnailUrl: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  tags: string[];
  tagCount: number;
}

// Extended tag analysis for channel mode
export interface ExtendedTagAnalysis {
  // Base stats
  totalUniqueTags: number;
  avgTagsPerVideo: number;
  totalVideosAnalyzed: number;
  videosWithTags: number;
  videosWithoutTags: number;

  // Channel info
  channelTitle: string;
  channelThumbnail: string;

  // Top tags by frequency
  topTags: TagFrequency[];

  // Tag effectiveness (views per use)
  tagEffectiveness: TagEffectiveness[];

  // Recommendations
  recommendations: TranslatableMessage[];
}

export interface TagFrequency {
  tag: string;
  count: number;
  avgViews: number;
  percentage: number; // % of videos using this tag
}

export interface TagEffectiveness {
  tag: string;
  usageCount: number;
  totalViews: number;
  viewsPerUse: number;
}

// Mode for the tool tabs
export type TagsExtractorMode = 'single' | 'channel';

// Export format
export type TagsExportFormat = 'csv' | 'txt';

// Hook state
export interface TagsExtractorState {
  mode: TagsExtractorMode;
  loading: boolean;
  error: string | null;
  url: string;
  singleVideoResult: SingleVideoTagsResult | null;
  channelAnalysisResult: ExtendedTagAnalysis | null;
}

// API response types
export interface VideoTagsApiResponse {
  success: boolean;
  data?: SingleVideoTagsResult;
  error?: string;
}

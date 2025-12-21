// Description SEO Analyzer Types
import type { TranslatableMessage } from '@/lib/youtube';

// Single video description result from API
export interface SingleDescriptionResult {
  videoId: string;
  title: string;
  channelTitle: string;
  publishedAt: string;
  thumbnailUrl: string;
  description: string;
  descriptionLength: number;
  wordCount: number;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  seoScore: DescriptionSEOScore;
  keywords: ExtractedKeyword[];
  readability: ReadabilityScore;
  recommendations: TranslatableMessage[];
}

// SEO Score breakdown
export interface DescriptionSEOScore {
  overall: number; // 0-100
  breakdown: {
    length: ScoreComponent; // 20 points max
    keywords: ScoreComponent; // 20 points max
    links: ScoreComponent; // 15 points max
    hashtags: ScoreComponent; // 10 points max
    timestamps: ScoreComponent; // 15 points max
    cta: ScoreComponent; // 20 points max
  };
}

export interface ScoreComponent {
  score: number;
  maxScore: number;
  label: TranslatableMessage;
  feedback: TranslatableMessage;
}

// Extracted keyword with relevance
export interface ExtractedKeyword {
  word: string;
  count: number;
  relevance: number; // 0-1
}

// Readability metrics
export interface ReadabilityScore {
  fleschKincaid: number;
  gradeLevel: string;
  readingTime: string;
  sentenceCount: number;
  avgWordsPerSentence: number;
  difficulty: 'easy' | 'medium' | 'hard';
}

// Channel analysis (SUPPORTER tier)
export interface ChannelDescriptionAnalysis {
  channelTitle: string;
  channelThumbnail: string;
  totalVideosAnalyzed: number;
  avgSEOScore: number;
  avgDescriptionLength: number;
  avgWordCount: number;

  // Pattern statistics
  descriptionsWithLinks: PatternStats;
  descriptionsWithTimestamps: PatternStats;
  descriptionsWithHashtags: PatternStats;
  descriptionsWithCTA: PatternStats;

  // Best/Worst performing
  topPerformingDescriptions: TopDescription[];
  worstPerformingDescriptions: TopDescription[];

  // Patterns
  commonKeywords: KeywordFrequency[];
  ctaPatterns: CTAPattern[];
  linkPatterns: LinkPattern[];

  // Templates
  descriptionTemplates: DescriptionTemplate[];

  recommendations: TranslatableMessage[];
}

export interface PatternStats {
  count: number;
  percentage: number;
  avgViews: number;
  performanceMultiplier: number;
}

export interface TopDescription {
  videoId: string;
  title: string;
  thumbnailUrl: string;
  viewCount: number;
  seoScore: number;
  description: string;
  wordCount: number;
}

export interface KeywordFrequency {
  keyword: string;
  count: number;
  avgViews: number;
  percentage: number;
}

export interface CTAPattern {
  type: 'subscribe' | 'like' | 'comment' | 'share' | 'link' | 'other';
  phrase: string;
  count: number;
  avgViews: number;
}

export interface LinkPattern {
  type: 'youtube' | 'social' | 'website' | 'affiliate' | 'other';
  count: number;
  percentage: number;
}

export interface DescriptionTemplate {
  id: string;
  structure: string[];
  examples: string[];
  avgViews: number;
  count: number;
  confidence: 'high' | 'medium' | 'low';
}

// Mode and export types
export type DescriptionAnalyzerMode = 'single' | 'channel';
export type DescriptionExportFormat = 'csv' | 'txt' | 'pdf';

// API response types
export interface DescriptionApiResponse {
  success: boolean;
  data?: SingleDescriptionResult;
  error?: string;
}

// Video data for analysis
export interface VideoForDescriptionAnalysis {
  videoId: string;
  title: string;
  description: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  publishedAt: string;
  thumbnailUrl: string;
}

// Hook state
export interface DescriptionAnalyzerState {
  mode: DescriptionAnalyzerMode;
  loading: boolean;
  error: string | null;
  url: string;
  singleResult: SingleDescriptionResult | null;
  channelResult: ChannelDescriptionAnalysis | null;
}

// Title Generator Types
import type { TranslatableMessage } from '@/lib/youtube';

// Extended title analysis with patterns
export interface ExtendedTitleAnalysis {
  // Base stats
  avgTitleLength: number;
  optimalTitleLength: { min: number; max: number };
  totalVideosAnalyzed: number;
  channelAverageViews: number;

  // Channel info
  channelTitle: string;
  channelThumbnail: string;

  // Pattern analysis
  titlesWithNumbers: PatternStats;
  titlesWithQuestions: PatternStats;
  titlesWithEmojis: PatternStats;
  titlesWithColons: PatternStats;
  titlesWithBrackets: PatternStats;

  // Length distribution
  lengthDistribution: LengthBucket[];

  // Power words
  powerWords: PowerWordPattern[];

  // Top performing titles
  topPerformingTitles: TopTitle[];

  // Recommendations
  recommendations: TranslatableMessage[];
}

export interface PatternStats {
  count: number;
  percentage: number;
  avgViews: number;
  performanceMultiplier: number; // Relative to channel average
}

export interface LengthBucket {
  range: string; // "0-30", "31-50", etc.
  min: number;
  max: number;
  count: number;
  avgViews: number;
  percentage: number;
}

export interface PowerWordPattern {
  word: string;
  count: number;
  avgViews: number;
  performanceMultiplier: number;
  category: 'urgency' | 'curiosity' | 'value' | 'emotion' | 'specificity';
}

export interface TopTitle {
  title: string;
  videoId: string;
  viewCount: number;
  publishedAt: string;
  thumbnailUrl: string;
}

// Templates
export interface TitleTemplate {
  id: string;
  template: string; // "How to [ACTION] in [TIME]"
  placeholders: string[];
  examples: string[];
  avgViews: number;
  count: number;
  confidence: 'high' | 'medium' | 'low';
}

// Title scoring
export interface TitleScore {
  overall: number; // 0-100
  breakdown: ScoreBreakdown;
  suggestions: TitleSuggestion[];
  matchingPatterns: string[];
}

export interface ScoreBreakdown {
  length: ScoreComponent;
  patterns: ScoreComponent;
  readability: ScoreComponent;
  engagement: ScoreComponent;
}

export interface ScoreComponent {
  score: number; // 0-100
  maxScore: number;
  label: TranslatableMessage;
  feedback: TranslatableMessage;
}

export interface TitleSuggestion {
  type: 'improvement' | 'warning' | 'success';
  message: TranslatableMessage;
  priority: 'high' | 'medium' | 'low';
}

// Tab type
export type TitleGeneratorTab = 'patterns' | 'templates' | 'checker';

// Hook state
export interface TitleGeneratorState {
  loading: boolean;
  error: string | null;
  channelUrl: string;
  analysis: ExtendedTitleAnalysis | null;
  templates: TitleTemplate[];
  activeTab: TitleGeneratorTab;
  draftTitle: string;
  titleScore: TitleScore | null;
}

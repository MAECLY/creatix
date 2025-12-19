// Ads Analyzer Types

// Tab types
export type AdsAnalyzerTab = 'roi' | 'selector' | 'detector' | 'planner';

// Campaign objectives (YouTube Ads types)
export type CampaignObjective =
  | 'audience_growth'    // Goal: Subscribers - grow audience
  | 'video_views'        // Goal: Views on the promoted video
  | 'website_traffic';   // Goal: Clicks to external website

// Niche/category for CPV benchmarks
export type AdsNicheCategory =
  | 'finance'
  | 'tech'
  | 'education'
  | 'business'
  | 'health'
  | 'travel'
  | 'food'
  | 'gaming'
  | 'entertainment'
  | 'lifestyle'
  | 'music'
  | 'sports'
  | 'news'
  | 'beauty'
  | 'automotive'
  | 'other';

// Target region for CPV calculations
export type AdsTargetRegion = 'global' | 'us' | 'eu' | 'latam' | 'asia';

// ============================================
// ROI ESTIMATOR TYPES
// ============================================

export interface ROIEstimatorInput {
  budget: number;                    // Campaign budget in USD
  objective: CampaignObjective;
  niche: AdsNicheCategory;
  targetRegion: AdsTargetRegion;
}

export interface CPVBenchmark {
  niche: AdsNicheCategory;
  cpvRange: { min: number; max: number };  // Cost per view in USD
  cpcRange: { min: number; max: number };  // Cost per click in USD
  cpsRange: { min: number; max: number };  // Cost per subscriber in USD
}

export interface EstimateRange {
  min: number;
  mid: number;
  max: number;
}

export interface ROIEstimatorResult {
  // Input summary
  budget: number;
  objective: CampaignObjective;
  niche: AdsNicheCategory;
  region: AdsTargetRegion;

  // Estimated results based on objective
  estimatedViews: EstimateRange;
  estimatedSubscribers: EstimateRange | null;  // Only for audience_growth
  estimatedClicks: EstimateRange | null;       // Only for website_traffic

  // Cost metrics
  costPerResult: EstimateRange;
  resultType: 'views' | 'subscribers' | 'clicks';

  // ROI metrics
  estimatedROIPercentage: number;  // Estimated return percentage

  // Benchmarks used
  benchmarkUsed: CPVBenchmark;
  regionMultiplier: number;

  // Recommendations
  recommendations: string[];
}

// ============================================
// VIDEO SELECTOR TYPES
// ============================================

export interface VideoForPromotion {
  id: string;
  title: string;
  thumbnailUrl: string;
  publishedAt: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  durationSeconds: number;
}

export interface VideoScoreBreakdown {
  engagementRate: number;    // 0-100: (likes + comments) / views ratio
  viewVelocity: number;      // 0-100: views relative to age
  topicRelevance: number;    // 0-100: based on title/tags patterns
  thumbnailQuality: number;  // 0-100: CTR proxy from engagement
  contentLength: number;     // 0-100: optimal 2-10 min
  recency: number;           // 0-100: newer = better
}

export type PromotionTier = 'excellent' | 'good' | 'moderate' | 'poor';

export interface VideoPromotionScore {
  video: VideoForPromotion;
  scores: VideoScoreBreakdown;
  overallScore: number;  // 0-100 weighted average
  promotionTier: PromotionTier;
  recommendationReasons: string[];
  warnings: string[];
}

export type VideoFormat = 'shorts' | 'standard' | 'long';

export interface VideoSelectorInsights {
  bestFormat: VideoFormat;
  avgEngagementRate: number;
  topicsWithHighEngagement: string[];
  optimalPublishDay: string | null;
  optimalPublishHour: number | null;
}

export interface VideoSelectorResult {
  channelId: string;
  channelTitle: string;
  channelThumbnail: string;
  totalVideosAnalyzed: number;
  rankedVideos: VideoPromotionScore[];
  insights: VideoSelectorInsights;
  analysisTimestamp: string;
}

// ============================================
// ADS DETECTOR TYPES
// ============================================

export type AdsIndicatorType =
  | 'view_spike'           // Sudden view increase
  | 'low_engagement'       // Views but low likes/comments
  | 'growth_mismatch'      // Views don't match sub growth
  | 'comment_ratio'        // Abnormal comment-to-view ratio
  | 'like_ratio'           // Abnormal like-to-view ratio
  | 'velocity_anomaly';    // Unusual view velocity pattern

export type IndicatorSeverity = 'low' | 'medium' | 'high';

export interface AdsIndicator {
  type: AdsIndicatorType;
  severity: IndicatorSeverity;
  description: string;
  value: number;
  expectedRange: { min: number; max: number };
}

export type ConfidenceLevel = 'low' | 'medium' | 'high';

export interface VideoAdsDetection {
  video: VideoForPromotion;
  paidPromotionProbability: number;  // 0-100 percentage
  confidenceLevel: ConfidenceLevel;
  indicators: AdsIndicator[];
  analysis: string;
}

export type OverallAssessment = 'likely_organic' | 'mixed_signals' | 'likely_promoted';

export interface ChannelAdsMetrics {
  avgEngagementRate: number;
  avgLikeToViewRatio: number;
  avgCommentToViewRatio: number;
  viewsToSubsRatio: number;
  avgViewsPerVideo: number;
}

export interface AdsDetectorResult {
  channelId: string;
  channelTitle: string;
  channelThumbnail: string;
  subscriberCount: number;
  totalVideosAnalyzed: number;
  channelMetrics: ChannelAdsMetrics;
  flaggedVideos: VideoAdsDetection[];
  overallAssessment: OverallAssessment;
  summary: string;
  analysisTimestamp: string;
}

// ============================================
// BUDGET PLANNER TYPES
// ============================================

export type BudgetGoalType = 'subscribers' | 'views' | 'clicks';

export interface BudgetPlannerInput {
  goalType: BudgetGoalType;
  targetAmount: number;              // Number of subs/views/clicks wanted
  niche: AdsNicheCategory;
  targetRegion: AdsTargetRegion;
  timeframeDays?: number;            // Optional: desired duration
}

export type CampaignType = 'in-stream' | 'discovery' | 'shorts' | 'mixed';

export interface BudgetPlannerResult {
  // Goal summary
  goalType: BudgetGoalType;
  targetAmount: number;

  // Budget calculation
  estimatedBudget: EstimateRange;

  // Timeline
  estimatedDurationDays: EstimateRange;

  // Daily breakdown
  recommendedDailyBudget: number;

  // Strategy recommendations
  strategyRecommendations: string[];

  // Campaign type suggestion
  recommendedCampaignType: CampaignType;
  campaignTypeReason: string;

  // Benchmarks used
  benchmarkUsed: CPVBenchmark;
  regionMultiplier: number;
}

// ============================================
// HOOK STATE TYPES
// ============================================

export interface AdsAnalyzerState {
  activeTab: AdsAnalyzerTab;
  loading: boolean;
  error: string | null;

  // ROI Estimator
  roiInput: ROIEstimatorInput;
  roiResult: ROIEstimatorResult | null;

  // Video Selector
  videoSelectorResult: VideoSelectorResult | null;

  // Ads Detector
  adsDetectorResult: AdsDetectorResult | null;

  // Budget Planner
  budgetInput: BudgetPlannerInput;
  budgetResult: BudgetPlannerResult | null;
}

// Default values for inputs
export const DEFAULT_ROI_INPUT: ROIEstimatorInput = {
  budget: 100,
  objective: 'video_views',
  niche: 'entertainment',
  targetRegion: 'global',
};

export const DEFAULT_BUDGET_INPUT: BudgetPlannerInput = {
  goalType: 'views',
  targetAmount: 10000,
  niche: 'entertainment',
  targetRegion: 'global',
};

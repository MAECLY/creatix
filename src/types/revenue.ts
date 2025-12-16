// Revenue Calculator Pro Types

export type CountryTier = 'tier1' | 'tier2' | 'tier3';

export interface Country {
  code: string;
  name: string;
  nameEs: string;
  tier: CountryTier;
  cpmRange: {
    min: number;
    max: number;
  };
}

export type NicheCategory =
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
  | 'other';

export interface NicheMultiplier {
  id: NicheCategory;
  labelKey: string;
  multiplier: number;
}

export type Quarter = 'Q1' | 'Q2' | 'Q3' | 'Q4';

export interface SeasonalMultiplier {
  quarter: Quarter;
  months: string[];
  multiplier: number;
}

export type ContentFormat = 'shorts' | 'regular' | 'long';

export interface FormatMultiplier {
  id: ContentFormat;
  labelKey: string;
  multiplier: number;
  description: string;
}

// Calculator Input
export interface RevenueCalculatorInput {
  monthlyViews: number;
  countryCode: string;
  niche: NicheCategory;
  formatMix: {
    shorts: number; // percentage 0-100
    regular: number;
    long: number;
  };
  includeSeasonality: boolean;
}

// Calculator Output
export interface RevenueEstimate {
  baseCPM: number;
  adjustedCPM: number;
  monthlyRevenue: {
    low: number;
    mid: number;
    high: number;
  };
  yearlyRevenue: {
    low: number;
    mid: number;
    high: number;
  };
  breakdown: {
    countryMultiplier: number;
    nicheMultiplier: number;
    formatMultiplier: number;
    seasonalMultiplier?: number;
  };
}

// Channel Analysis
export interface ChannelRevenueAnalysis {
  channelTitle: string;
  channelThumbnail: string;
  subscriberCount: number;
  totalViews: number;
  totalVideos: number;

  // View metrics
  avgViewsPerVideo: number;
  avgViewsPerMonth: number;
  viewGrowthRate: number; // percentage

  // Format analysis
  formatDistribution: {
    shorts: number;
    regular: number;
    long: number;
  };

  // Revenue estimates
  estimatedMonthlyRevenue: {
    low: number;
    mid: number;
    high: number;
  };

  // Projections
  projections: {
    threeMonth: RevenueProjection;
    sixMonth: RevenueProjection;
    twelveMonth: RevenueProjection;
  };

  // Sponsorship
  sponsorshipRates: SponsorshipRate;

  // Insights
  insights: RevenueInsight[];
}

export interface RevenueProjection {
  period: string;
  estimatedViews: number;
  estimatedRevenue: {
    low: number;
    mid: number;
    high: number;
  };
  growthApplied: number; // percentage
}

export interface SponsorshipRate {
  integration: {
    low: number;
    high: number;
  };
  dedicated: {
    low: number;
    high: number;
  };
  shortMention: {
    low: number;
    high: number;
  };
  basis: string; // e.g., "Based on 10K subscribers"
}

export interface RevenueInsight {
  type: 'positive' | 'neutral' | 'warning';
  titleKey: string;
  descriptionKey: string;
  value?: string | number;
}

// What-if Scenario
export interface WhatIfScenario {
  id: string;
  labelKey: string;
  multiplier: number;
  description: string;
}

// Tab types
export type RevenueCalculatorTab = 'calculator' | 'analysis';

// Hook state
export interface RevenueCalculatorState {
  activeTab: RevenueCalculatorTab;
  calculatorInput: RevenueCalculatorInput;
  calculatorResult: RevenueEstimate | null;
  channelAnalysis: ChannelRevenueAnalysis | null;
  loading: boolean;
  error: string | null;
}

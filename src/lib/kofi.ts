// Ko-fi Webhook Types and Utilities

export type KofiPaymentType = 'Donation' | 'Subscription' | 'Commission' | 'Shop Order';

export interface KofiWebhookPayload {
  verification_token: string;
  message_id: string;
  timestamp: string;
  type: KofiPaymentType;
  is_public: boolean;
  from_name: string;
  message: string | null;
  amount: string;
  url: string;
  email: string;
  currency: string;
  is_subscription_payment: boolean;
  is_first_subscription_payment: boolean;
  kofi_transaction_id: string;
  shop_items: KofiShopItem[] | null;
  tier_name: string | null;
  shipping: KofiShipping | null;
}

export interface KofiShopItem {
  direct_link_code: string;
  variation_name: string;
  quantity: number;
}

export interface KofiShipping {
  full_name: string;
  street_address: string;
  city: string;
  state_or_province: string;
  postal_code: string;
  country: string;
  country_code: string;
  telephone: string;
}

// Premium Tiers
export type PremiumTier = 'free' | 'supporter' | 'pro' | 'vip';

export interface TierConfig {
  name: PremiumTier;
  minAmount: number;
  durationDays: number;
  features: PremiumFeatures;
}

export interface PremiumFeatures {
  maxChannelsToCompare: number;
  analysisPerDay: number; // -1 = unlimited
  canExportCsv: boolean;
  canExportTxt: boolean;
  canExportPdf: boolean;
  canExportXlsx: boolean;
  extendedHistory: boolean;
  noAds: boolean;
  // Phase 1: Supporter features
  thumbnailPreviewer: boolean;
  shortsBreakdown: boolean;
  uploadScheduleAnalysis: boolean;
  engagementScore: boolean;
  // Phase 2: Pro features
  historicalTracking: boolean;
  historicalComparison: boolean;  // Monthly historical comparison for own channel
  historicalMonths: number;       // Max months to compare (0=disabled, 3=Pro, 12=VIP)
  benchmarking: boolean;
  relatedChannels: boolean;
  titleAnalysis: boolean;
  tagAnalysis: boolean;
  viralDetection: boolean;
  categoryPerformance: boolean;
  adsAnalyzer: boolean;           // Ads analyzer tool (ROI, Video Selector, Detector, Budget)
  commentsAnalyzerBasic: boolean; // Comments Analyzer: Sentiment + Engagement tabs (Pro+)
  // Phase 3: VIP features
  historicalCrossChannel: boolean; // Historical comparison between 2 channels
  monetizationInsights: boolean;
  scheduledReports: boolean;
  commentAnalysis: boolean;
  commentsAnalyzerAdvanced: boolean; // Comments Analyzer: Topics, Language, Quality, Emoji, Action Center (VIP)
  channelHealthScore: boolean;
  growthPrediction: boolean;
}

// Subscription duration (35 days = 30 days + 5 day buffer for payment delays)
export const SUBSCRIPTION_DURATION_DAYS = 35;

// Tier configurations
export const TIER_CONFIG: Record<PremiumTier, TierConfig> = {
  free: {
    name: 'free',
    minAmount: 0,
    durationDays: 0,
    features: {
      maxChannelsToCompare: 0,
      analysisPerDay: 5,
      canExportCsv: false,
      canExportTxt: false,
      canExportPdf: false,
      canExportXlsx: false,
      extendedHistory: false,
      noAds: false,
      // Phase 1: Supporter features
      thumbnailPreviewer: false,
      shortsBreakdown: false,
      uploadScheduleAnalysis: false,
      engagementScore: false,
      // Phase 2: Pro features
      historicalTracking: false,
      historicalComparison: false,
      historicalMonths: 0,
      benchmarking: false,
      relatedChannels: false,
      titleAnalysis: false,
      tagAnalysis: false,
      viralDetection: false,
      categoryPerformance: false,
      adsAnalyzer: false,
      commentsAnalyzerBasic: false,
      // Phase 3: VIP features
      historicalCrossChannel: false,
      monetizationInsights: false,
      scheduledReports: false,
      commentAnalysis: false,
      commentsAnalyzerAdvanced: false,
      channelHealthScore: false,
      growthPrediction: false,
    },
  },
  supporter: {
    name: 'supporter',
    minAmount: 3,
    durationDays: 30,
    features: {
      maxChannelsToCompare: 2,
      analysisPerDay: 25,
      canExportCsv: true,
      canExportTxt: true,
      canExportPdf: false,
      canExportXlsx: false,
      extendedHistory: false,
      noAds: false,
      // Phase 1: Supporter features
      thumbnailPreviewer: true,
      shortsBreakdown: true,
      uploadScheduleAnalysis: true,
      engagementScore: true,
      // Phase 2: Pro features
      historicalTracking: false,
      historicalComparison: false,
      historicalMonths: 0,
      benchmarking: false,
      relatedChannels: false,
      titleAnalysis: true, // Title Generator is Supporter+
      tagAnalysis: false,
      viralDetection: false,
      categoryPerformance: false,
      adsAnalyzer: false,
      commentsAnalyzerBasic: false,
      // Phase 3: VIP features
      historicalCrossChannel: false,
      monetizationInsights: false,
      scheduledReports: false,
      commentAnalysis: false,
      commentsAnalyzerAdvanced: false,
      channelHealthScore: false,
      growthPrediction: false,
    },
  },
  pro: {
    name: 'pro',
    minAmount: 10,
    durationDays: 30,
    features: {
      maxChannelsToCompare: 5,
      analysisPerDay: -1, // unlimited
      canExportCsv: true,
      canExportTxt: true,
      canExportPdf: true,
      canExportXlsx: true,
      extendedHistory: true,
      noAds: true,
      // Phase 1: Supporter features
      thumbnailPreviewer: true,
      shortsBreakdown: true,
      uploadScheduleAnalysis: true,
      engagementScore: true,
      // Phase 2: Pro features ⭐
      historicalTracking: true,
      historicalComparison: true,  // Can compare months for own channel
      historicalMonths: 3,         // Up to 3 months
      benchmarking: true,
      relatedChannels: true,
      titleAnalysis: true,
      tagAnalysis: true,
      viralDetection: true,
      categoryPerformance: true,
      adsAnalyzer: true,           // PRO+ feature
      commentsAnalyzerBasic: true, // Comments Analyzer: Sentiment + Engagement (PRO+)
      // Phase 3: VIP features
      historicalCrossChannel: false,
      monetizationInsights: false,
      scheduledReports: false,
      commentAnalysis: false,
      commentsAnalyzerAdvanced: false,
      channelHealthScore: false,
      growthPrediction: false,
    },
  },
  vip: {
    name: 'vip',
    minAmount: 25,
    durationDays: 90,
    features: {
      maxChannelsToCompare: 5,
      analysisPerDay: -1, // unlimited
      canExportCsv: true,
      canExportTxt: true,
      canExportPdf: true,
      canExportXlsx: true,
      extendedHistory: true,
      noAds: true,
      // Phase 1: Supporter features
      thumbnailPreviewer: true,
      shortsBreakdown: true,
      uploadScheduleAnalysis: true,
      engagementScore: true,
      // Phase 2: Pro features
      historicalTracking: true,
      historicalComparison: true,   // Can compare months for own channel
      historicalMonths: 12,         // Up to 12 months
      benchmarking: true,
      relatedChannels: true,
      titleAnalysis: true,
      tagAnalysis: true,
      viralDetection: true,
      categoryPerformance: true,
      adsAnalyzer: true,           // PRO+ feature
      commentsAnalyzerBasic: true, // Comments Analyzer: Sentiment + Engagement (PRO+)
      // Phase 3: VIP features ⭐
      historicalCrossChannel: true, // Can compare 2 channels historically
      monetizationInsights: true,
      scheduledReports: true,
      commentAnalysis: true,
      commentsAnalyzerAdvanced: true, // Comments Analyzer: All advanced tabs (VIP)
      channelHealthScore: true,
      growthPrediction: true,
    },
  },
};

// Ko-fi Shop Product Codes mapped to tiers
// These are the direct_link_code values from Ko-fi shop URLs (ko-fi.com/s/[code])
export const KOFI_PRODUCT_CODES: Record<string, PremiumTier> = {
  'edd2dcff31': 'supporter',  // Supporter product
  '4ce823192b': 'pro',        // Pro product
  '3aa26358fa': 'vip',        // VIP product
};

export interface ShopItemsResult {
  tier: PremiumTier | null;
  totalQuantity: number;
}

// Get tier from shop_items based on product codes
// Returns the highest tier found and total quantity of premium products
export function getTierFromShopItems(shopItems: KofiShopItem[] | null): ShopItemsResult {
  if (!shopItems || shopItems.length === 0) {
    return { tier: null, totalQuantity: 0 };
  }

  const tierRank: Record<PremiumTier, number> = { free: 0, supporter: 1, pro: 2, vip: 3 };
  let highestTier: PremiumTier = 'free';
  let totalQuantity = 0;

  for (const item of shopItems) {
    const tier = KOFI_PRODUCT_CODES[item.direct_link_code];
    if (tier) {
      // Sum quantities of all premium products
      totalQuantity += item.quantity || 1;
      // Track the highest tier
      if (tierRank[tier] > tierRank[highestTier]) {
        highestTier = tier;
      }
    }
  }

  return {
    tier: highestTier === 'free' ? null : highestTier,
    totalQuantity,
  };
}

// Get tier based on donation amount
export function getTierFromAmount(amount: number): PremiumTier {
  if (amount >= TIER_CONFIG.vip.minAmount) return 'vip';
  if (amount >= TIER_CONFIG.pro.minAmount) return 'pro';
  if (amount >= TIER_CONFIG.supporter.minAmount) return 'supporter';
  return 'free';
}

// Get duration in days based on amount
export function getDurationFromAmount(amount: number): number {
  const tier = getTierFromAmount(amount);
  // Small donations (<$3) get 7 days
  if (amount < TIER_CONFIG.supporter.minAmount && amount > 0) return 7;
  return TIER_CONFIG[tier].durationDays;
}

// Get features for a tier
export function getFeaturesForTier(tier: PremiumTier): PremiumFeatures {
  return TIER_CONFIG[tier].features;
}

// Check if user has access to a feature
export function hasFeature(
  tier: PremiumTier,
  feature: keyof PremiumFeatures
): boolean {
  const features = getFeaturesForTier(tier);
  const value = features[feature];

  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value !== 0;
  return false;
}

// Parse Ko-fi webhook data from form-urlencoded
export function parseKofiWebhookData(formData: FormData): KofiWebhookPayload | null {
  try {
    const dataString = formData.get('data');
    if (!dataString || typeof dataString !== 'string') {
      return null;
    }
    return JSON.parse(dataString) as KofiWebhookPayload;
  } catch {
    return null;
  }
}

// Validate verification token
export function isValidKofiToken(token: string): boolean {
  const expectedToken = process.env.KOFI_VERIFICATION_TOKEN;
  if (!expectedToken) {
    console.error('KOFI_VERIFICATION_TOKEN not configured');
    return false;
  }
  return token === expectedToken;
}

// Database types
export interface Donation {
  id: string;
  kofi_transaction_id: string;
  message_id: string;
  email: string;
  from_name: string | null;
  amount: number;
  currency: string;
  message: string | null;
  type: KofiPaymentType;
  is_subscription_payment: boolean;
  is_first_subscription_payment: boolean;
  tier_name: string | null;
  is_public: boolean;
  user_id: string | null;
  created_at: string;
}

export interface UserPremium {
  id: string;
  user_id: string;
  is_premium: boolean;
  premium_until: string | null;
  total_donated: number;
  donation_count: number;
  tier: PremiumTier;
  created_at: string;
  updated_at: string;
  // Subscription fields
  has_active_subscription: boolean;
  subscription_tier: PremiumTier | null;
  subscription_started_at: string | null;
  last_subscription_payment: string | null;
}

export interface AnalysisUsage {
  id: string;
  user_id: string | null;
  ip_address: string | null;
  date: string;
  count: number;
  created_at: string;
}

/**
 * Ads Analyzer XLSX Export
 * Generates branded Excel workbooks for YouTube Ads analysis tools
 */

import type {
  ROIEstimatorResult,
  VideoSelectorResult,
  AdsDetectorResult,
  BudgetPlannerResult,
} from '@/types/ads-analyzer';
import {
  createCreatixWorkbook,
  addBrandedSheet,
  addDataRows,
  addBrandedFooter,
  type ColumnDefinition,
} from '../core/workbook';
import { NUMBER_FORMATS, COLUMN_WIDTHS } from '../core/styles';
import { generateFilename } from '../core/utils';

// ============================================
// ROI ESTIMATOR XLSX
// ============================================

export async function exportROIEstimatorXlsx(
  result: ROIEstimatorResult,
  locale: 'es' | 'en' = 'es'
): Promise<void> {
  const t = getTranslations(locale);

  const workbook = await createCreatixWorkbook({
    toolName: 'ROI Estimator',
    locale,
  });

  // 1. Summary Sheet
  const summaryColumns: ColumnDefinition[] = [
    { header: t.parameter, key: 'parameter', width: COLUMN_WIDTHS.large },
    { header: t.value, key: 'value', width: COLUMN_WIDTHS.large, alignment: 'right' },
  ];

  const summarySheet = addBrandedSheet(workbook, {
    name: t.summary,
    title: t.roiEstimator,
    subtitle: `${t.generatedOn} ${new Date().toLocaleDateString()}`,
    columns: summaryColumns,
    freezeRow: 5,
  });

  const summaryData = [
    { parameter: t.budget, value: `$${result.budget.toLocaleString()}` },
    { parameter: t.objective, value: formatObjective(result.objective, locale) },
    { parameter: t.niche, value: formatNiche(result.niche, locale) },
    { parameter: t.region, value: formatRegion(result.region, locale) },
    { parameter: '', value: '' },
    { parameter: t.estimatedViews, value: `${result.estimatedViews.min.toLocaleString()} - ${result.estimatedViews.max.toLocaleString()}` },
    { parameter: t.averageViews, value: result.estimatedViews.mid.toLocaleString() },
  ];

  if (result.estimatedSubscribers) {
    summaryData.push(
      { parameter: t.estimatedSubscribers, value: `${result.estimatedSubscribers.min.toLocaleString()} - ${result.estimatedSubscribers.max.toLocaleString()}` },
      { parameter: t.averageSubscribers, value: result.estimatedSubscribers.mid.toLocaleString() }
    );
  }

  if (result.estimatedClicks) {
    summaryData.push(
      { parameter: t.estimatedClicks, value: `${result.estimatedClicks.min.toLocaleString()} - ${result.estimatedClicks.max.toLocaleString()}` },
      { parameter: t.averageClicks, value: result.estimatedClicks.mid.toLocaleString() }
    );
  }

  summaryData.push(
    { parameter: '', value: '' },
    { parameter: `${t.costPer} ${formatResultType(result.resultType, locale)}`, value: `$${result.costPerResult.min.toFixed(3)} - $${result.costPerResult.max.toFixed(3)}` },
    { parameter: t.estimatedROI, value: `${result.estimatedROIPercentage.toFixed(1)}%` },
    { parameter: t.regionMultiplier, value: `${result.regionMultiplier}x` }
  );

  let endRow = addDataRows(summarySheet, summaryData, summaryColumns, 5, { alternateColors: true });
  addBrandedFooter(summarySheet, endRow + 2, summaryColumns.length);

  // 2. Recommendations Sheet
  if (result.recommendations.length > 0) {
    const recsColumns: ColumnDefinition[] = [
      { header: '#', key: 'num', width: COLUMN_WIDTHS.tiny, alignment: 'center' },
      { header: t.recommendation, key: 'recommendation', width: COLUMN_WIDTHS.extraLarge },
    ];

    const recsSheet = addBrandedSheet(workbook, {
      name: t.recommendations,
      title: t.recommendations,
      columns: recsColumns,
      freezeRow: 5,
    });

    const recsData = result.recommendations.map((rec, i) => ({
      num: i + 1,
      recommendation: rec,
    }));

    endRow = addDataRows(recsSheet, recsData, recsColumns, 5, { alternateColors: true });
    addBrandedFooter(recsSheet, endRow + 2, recsColumns.length);
  }

  const filename = generateFilename(`roi_estimate_${result.niche}`);
  const { downloadWorkbook } = await import('../core/workbook');
  await downloadWorkbook(workbook, filename);
}

// ============================================
// VIDEO SELECTOR XLSX
// ============================================

export async function exportVideoSelectorXlsx(
  result: VideoSelectorResult,
  locale: 'es' | 'en' = 'es'
): Promise<void> {
  const t = getTranslations(locale);

  const workbook = await createCreatixWorkbook({
    toolName: 'Video Selector',
    locale,
  });

  // 1. Summary Sheet
  const summaryColumns: ColumnDefinition[] = [
    { header: t.parameter, key: 'parameter', width: COLUMN_WIDTHS.large },
    { header: t.value, key: 'value', width: COLUMN_WIDTHS.large, alignment: 'right' },
  ];

  const summarySheet = addBrandedSheet(workbook, {
    name: t.summary,
    title: t.videoSelector,
    subtitle: result.channelTitle,
    columns: summaryColumns,
    freezeRow: 5,
  });

  const summaryData = [
    { parameter: t.channel, value: result.channelTitle },
    { parameter: t.videosAnalyzed, value: result.totalVideosAnalyzed.toLocaleString() },
    { parameter: t.bestFormat, value: formatVideoFormat(result.insights.bestFormat, locale) },
    { parameter: t.avgEngagement, value: `${result.insights.avgEngagementRate.toFixed(2)}%` },
    { parameter: t.optimalDay, value: result.insights.optimalPublishDay || '-' },
    { parameter: t.optimalHour, value: result.insights.optimalPublishHour !== null ? `${result.insights.optimalPublishHour}:00` : '-' },
    { parameter: t.highEngagementTopics, value: result.insights.topicsWithHighEngagement.join(', ') || '-' },
  ];

  let endRow = addDataRows(summarySheet, summaryData, summaryColumns, 5, { alternateColors: true });
  addBrandedFooter(summarySheet, endRow + 2, summaryColumns.length);

  // 2. Ranked Videos Sheet
  const videosColumns: ColumnDefinition[] = [
    { header: '#', key: 'rank', width: COLUMN_WIDTHS.tiny, alignment: 'center' },
    { header: t.title, key: 'title', width: COLUMN_WIDTHS.extraLarge },
    { header: t.score, key: 'score', width: COLUMN_WIDTHS.small, alignment: 'center', format: NUMBER_FORMATS.number },
    { header: t.tier, key: 'tier', width: COLUMN_WIDTHS.small, alignment: 'center' },
    { header: t.views, key: 'views', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.number },
    { header: t.likes, key: 'likes', width: COLUMN_WIDTHS.small, alignment: 'right', format: NUMBER_FORMATS.number },
    { header: t.engagement, key: 'engScore', width: COLUMN_WIDTHS.small, alignment: 'center' },
    { header: t.velocity, key: 'velScore', width: COLUMN_WIDTHS.small, alignment: 'center' },
    { header: t.recency, key: 'recScore', width: COLUMN_WIDTHS.small, alignment: 'center' },
  ];

  const videosSheet = addBrandedSheet(workbook, {
    name: t.rankedVideos,
    title: t.rankedVideos,
    columns: videosColumns,
    freezeRow: 5,
    autoFilter: true,
  });

  const videosData = result.rankedVideos.map((v, i) => ({
    rank: i + 1,
    title: v.video.title,
    score: v.overallScore,
    tier: formatTier(v.promotionTier, locale),
    views: v.video.viewCount,
    likes: v.video.likeCount,
    engScore: v.scores.engagementRate,
    velScore: v.scores.viewVelocity,
    recScore: v.scores.recency,
  }));

  endRow = addDataRows(videosSheet, videosData, videosColumns, 5, { alternateColors: true });
  addBrandedFooter(videosSheet, endRow + 2, videosColumns.length);

  // 3. Score Breakdown Sheet
  const breakdownColumns: ColumnDefinition[] = [
    { header: t.title, key: 'title', width: COLUMN_WIDTHS.extraLarge },
    { header: t.overall, key: 'overall', width: COLUMN_WIDTHS.small, alignment: 'center' },
    { header: t.engagement, key: 'engagement', width: COLUMN_WIDTHS.small, alignment: 'center' },
    { header: t.velocity, key: 'velocity', width: COLUMN_WIDTHS.small, alignment: 'center' },
    { header: t.relevance, key: 'relevance', width: COLUMN_WIDTHS.small, alignment: 'center' },
    { header: t.thumbnail, key: 'thumbnail', width: COLUMN_WIDTHS.small, alignment: 'center' },
    { header: t.length, key: 'length', width: COLUMN_WIDTHS.small, alignment: 'center' },
    { header: t.recency, key: 'recency', width: COLUMN_WIDTHS.small, alignment: 'center' },
  ];

  const breakdownSheet = addBrandedSheet(workbook, {
    name: t.scoreBreakdown,
    title: t.scoreBreakdown,
    columns: breakdownColumns,
    freezeRow: 5,
    autoFilter: true,
  });

  const breakdownData = result.rankedVideos.map(v => ({
    title: v.video.title,
    overall: v.overallScore,
    engagement: v.scores.engagementRate,
    velocity: v.scores.viewVelocity,
    relevance: v.scores.topicRelevance,
    thumbnail: v.scores.thumbnailQuality,
    length: v.scores.contentLength,
    recency: v.scores.recency,
  }));

  endRow = addDataRows(breakdownSheet, breakdownData, breakdownColumns, 5, { alternateColors: true });
  addBrandedFooter(breakdownSheet, endRow + 2, breakdownColumns.length);

  const channelSlug = result.channelTitle.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 20);
  const filename = generateFilename(`video_selector_${channelSlug}`);
  const { downloadWorkbook } = await import('../core/workbook');
  await downloadWorkbook(workbook, filename);
}

// ============================================
// ADS DETECTOR XLSX
// ============================================

export async function exportAdsDetectorXlsx(
  result: AdsDetectorResult,
  locale: 'es' | 'en' = 'es'
): Promise<void> {
  const t = getTranslations(locale);

  const workbook = await createCreatixWorkbook({
    toolName: 'Ads Detector',
    locale,
  });

  // 1. Summary Sheet
  const summaryColumns: ColumnDefinition[] = [
    { header: t.parameter, key: 'parameter', width: COLUMN_WIDTHS.large },
    { header: t.value, key: 'value', width: COLUMN_WIDTHS.large, alignment: 'right' },
  ];

  const summarySheet = addBrandedSheet(workbook, {
    name: t.summary,
    title: t.adsDetector,
    subtitle: result.channelTitle,
    columns: summaryColumns,
    freezeRow: 5,
  });

  const summaryData = [
    { parameter: t.channel, value: result.channelTitle },
    { parameter: t.subscribers, value: result.subscriberCount.toLocaleString() },
    { parameter: t.videosAnalyzed, value: result.totalVideosAnalyzed.toLocaleString() },
    { parameter: t.overallAssessment, value: formatAssessment(result.overallAssessment, locale) },
    { parameter: '', value: '' },
    { parameter: t.avgEngagementRate, value: `${result.channelMetrics.avgEngagementRate.toFixed(2)}%` },
    { parameter: t.avgLikeToViewRatio, value: `${result.channelMetrics.avgLikeToViewRatio.toFixed(2)}%` },
    { parameter: t.avgCommentToViewRatio, value: `${result.channelMetrics.avgCommentToViewRatio.toFixed(3)}%` },
    { parameter: t.viewsToSubsRatio, value: result.channelMetrics.viewsToSubsRatio.toFixed(2) },
    { parameter: t.avgViewsPerVideo, value: result.channelMetrics.avgViewsPerVideo.toLocaleString() },
    { parameter: '', value: '' },
    { parameter: t.analysisSummary, value: result.summary },
  ];

  let endRow = addDataRows(summarySheet, summaryData, summaryColumns, 5, { alternateColors: true });
  addBrandedFooter(summarySheet, endRow + 2, summaryColumns.length);

  // 2. Flagged Videos Sheet
  if (result.flaggedVideos.length > 0) {
    const flaggedColumns: ColumnDefinition[] = [
      { header: t.title, key: 'title', width: COLUMN_WIDTHS.extraLarge },
      { header: t.views, key: 'views', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.number },
      { header: t.probability, key: 'probability', width: COLUMN_WIDTHS.small, alignment: 'center' },
      { header: t.confidence, key: 'confidence', width: COLUMN_WIDTHS.small, alignment: 'center' },
      { header: t.indicators, key: 'indicatorCount', width: COLUMN_WIDTHS.small, alignment: 'center' },
      { header: t.analysis, key: 'analysis', width: COLUMN_WIDTHS.extraLarge },
    ];

    const flaggedSheet = addBrandedSheet(workbook, {
      name: t.flaggedVideos,
      title: t.flaggedVideos,
      columns: flaggedColumns,
      freezeRow: 5,
      autoFilter: true,
    });

    const flaggedData = result.flaggedVideos.map(v => ({
      title: v.video.title,
      views: v.video.viewCount,
      probability: `${v.paidPromotionProbability}%`,
      confidence: formatConfidence(v.confidenceLevel, locale),
      indicatorCount: v.indicators.length,
      analysis: v.analysis,
    }));

    endRow = addDataRows(flaggedSheet, flaggedData, flaggedColumns, 5, { alternateColors: true });
    addBrandedFooter(flaggedSheet, endRow + 2, flaggedColumns.length);

    // 3. Indicators Detail Sheet
    const indicatorsColumns: ColumnDefinition[] = [
      { header: t.video, key: 'video', width: COLUMN_WIDTHS.large },
      { header: t.indicatorType, key: 'type', width: COLUMN_WIDTHS.medium },
      { header: t.severity, key: 'severity', width: COLUMN_WIDTHS.small, alignment: 'center' },
      { header: t.description, key: 'description', width: COLUMN_WIDTHS.extraLarge },
      { header: t.value, key: 'value', width: COLUMN_WIDTHS.small, alignment: 'right' },
      { header: t.expectedRange, key: 'expected', width: COLUMN_WIDTHS.medium, alignment: 'center' },
    ];

    const indicatorsSheet = addBrandedSheet(workbook, {
      name: t.detailedIndicators,
      title: t.detailedIndicators,
      columns: indicatorsColumns,
      freezeRow: 5,
      autoFilter: true,
    });

    const indicatorsData: Record<string, unknown>[] = [];
    for (const video of result.flaggedVideos) {
      for (const indicator of video.indicators) {
        indicatorsData.push({
          video: video.video.title,
          type: formatIndicatorType(indicator.type, locale),
          severity: formatSeverity(indicator.severity, locale),
          description: indicator.description,
          value: indicator.value.toFixed(2),
          expected: `${indicator.expectedRange.min.toFixed(2)} - ${indicator.expectedRange.max.toFixed(2)}`,
        });
      }
    }

    endRow = addDataRows(indicatorsSheet, indicatorsData, indicatorsColumns, 5, { alternateColors: true });
    addBrandedFooter(indicatorsSheet, endRow + 2, indicatorsColumns.length);
  }

  const channelSlug = result.channelTitle.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 20);
  const filename = generateFilename(`ads_detector_${channelSlug}`);
  const { downloadWorkbook } = await import('../core/workbook');
  await downloadWorkbook(workbook, filename);
}

// ============================================
// BUDGET PLANNER XLSX
// ============================================

export async function exportBudgetPlannerXlsx(
  result: BudgetPlannerResult,
  locale: 'es' | 'en' = 'es'
): Promise<void> {
  const t = getTranslations(locale);

  const workbook = await createCreatixWorkbook({
    toolName: 'Budget Planner',
    locale,
  });

  // 1. Summary Sheet
  const summaryColumns: ColumnDefinition[] = [
    { header: t.parameter, key: 'parameter', width: COLUMN_WIDTHS.large },
    { header: t.value, key: 'value', width: COLUMN_WIDTHS.large, alignment: 'right' },
  ];

  const summarySheet = addBrandedSheet(workbook, {
    name: t.summary,
    title: t.budgetPlanner,
    subtitle: `${t.generatedOn} ${new Date().toLocaleDateString()}`,
    columns: summaryColumns,
    freezeRow: 5,
  });

  const summaryData = [
    { parameter: t.goalType, value: formatGoalType(result.goalType, locale) },
    { parameter: t.targetAmount, value: result.targetAmount.toLocaleString() },
    { parameter: '', value: '' },
    { parameter: t.estimatedBudget, value: `$${result.estimatedBudget.min.toLocaleString()} - $${result.estimatedBudget.max.toLocaleString()}` },
    { parameter: t.averageBudget, value: `$${result.estimatedBudget.mid.toLocaleString()}` },
    { parameter: t.recommendedDailyBudget, value: `$${result.recommendedDailyBudget.toLocaleString()}` },
    { parameter: '', value: '' },
    { parameter: t.estimatedDuration, value: `${result.estimatedDurationDays.min} - ${result.estimatedDurationDays.max} ${t.days}` },
    { parameter: t.averageDuration, value: `${result.estimatedDurationDays.mid} ${t.days}` },
    { parameter: '', value: '' },
    { parameter: t.recommendedCampaignType, value: formatCampaignType(result.recommendedCampaignType, locale) },
    { parameter: t.reason, value: result.campaignTypeReason },
  ];

  let endRow = addDataRows(summarySheet, summaryData, summaryColumns, 5, { alternateColors: true });
  addBrandedFooter(summarySheet, endRow + 2, summaryColumns.length);

  // 2. Recommendations Sheet
  if (result.strategyRecommendations.length > 0) {
    const recsColumns: ColumnDefinition[] = [
      { header: '#', key: 'num', width: COLUMN_WIDTHS.tiny, alignment: 'center' },
      { header: t.strategyRecommendation, key: 'recommendation', width: COLUMN_WIDTHS.extraLarge },
    ];

    const recsSheet = addBrandedSheet(workbook, {
      name: t.strategyRecommendations,
      title: t.strategyRecommendations,
      columns: recsColumns,
      freezeRow: 5,
    });

    const recsData = result.strategyRecommendations.map((rec, i) => ({
      num: i + 1,
      recommendation: rec,
    }));

    endRow = addDataRows(recsSheet, recsData, recsColumns, 5, { alternateColors: true });
    addBrandedFooter(recsSheet, endRow + 2, recsColumns.length);
  }

  const filename = generateFilename(`budget_planner_${result.goalType}`);
  const { downloadWorkbook } = await import('../core/workbook');
  await downloadWorkbook(workbook, filename);
}

// ============================================
// HELPER FUNCTIONS
// ============================================

function formatObjective(objective: string, locale: string): string {
  const map: Record<string, Record<string, string>> = {
    audience_growth: { es: 'Crecimiento de Audiencia', en: 'Audience Growth' },
    video_views: { es: 'Vistas de Video', en: 'Video Views' },
    website_traffic: { es: 'Tráfico Web', en: 'Website Traffic' },
  };
  return map[objective]?.[locale] || objective;
}

function formatNiche(niche: string, locale: string): string {
  const map: Record<string, Record<string, string>> = {
    finance: { es: 'Finanzas', en: 'Finance' },
    tech: { es: 'Tecnología', en: 'Tech' },
    education: { es: 'Educación', en: 'Education' },
    business: { es: 'Negocios', en: 'Business' },
    health: { es: 'Salud', en: 'Health' },
    travel: { es: 'Viajes', en: 'Travel' },
    food: { es: 'Comida', en: 'Food' },
    gaming: { es: 'Gaming', en: 'Gaming' },
    entertainment: { es: 'Entretenimiento', en: 'Entertainment' },
    lifestyle: { es: 'Estilo de Vida', en: 'Lifestyle' },
    music: { es: 'Música', en: 'Music' },
    sports: { es: 'Deportes', en: 'Sports' },
    news: { es: 'Noticias', en: 'News' },
    beauty: { es: 'Belleza', en: 'Beauty' },
    automotive: { es: 'Automotriz', en: 'Automotive' },
    other: { es: 'Otro', en: 'Other' },
  };
  return map[niche]?.[locale] || niche;
}

function formatRegion(region: string, locale: string): string {
  const map: Record<string, Record<string, string>> = {
    global: { es: 'Global', en: 'Global' },
    us: { es: 'Estados Unidos', en: 'United States' },
    eu: { es: 'Europa', en: 'Europe' },
    latam: { es: 'Latinoamérica', en: 'Latin America' },
    asia: { es: 'Asia', en: 'Asia' },
  };
  return map[region]?.[locale] || region;
}

function formatResultType(type: string, locale: string): string {
  const map: Record<string, Record<string, string>> = {
    views: { es: 'Vista', en: 'View' },
    subscribers: { es: 'Suscriptor', en: 'Subscriber' },
    clicks: { es: 'Clic', en: 'Click' },
  };
  return map[type]?.[locale] || type;
}

function formatVideoFormat(format: string, locale: string): string {
  const map: Record<string, Record<string, string>> = {
    shorts: { es: 'Shorts', en: 'Shorts' },
    standard: { es: 'Estándar', en: 'Standard' },
    long: { es: 'Largo', en: 'Long' },
  };
  return map[format]?.[locale] || format;
}

function formatTier(tier: string, locale: string): string {
  const map: Record<string, Record<string, string>> = {
    excellent: { es: 'Excelente', en: 'Excellent' },
    good: { es: 'Bueno', en: 'Good' },
    moderate: { es: 'Moderado', en: 'Moderate' },
    poor: { es: 'Pobre', en: 'Poor' },
  };
  return map[tier]?.[locale] || tier;
}

function formatAssessment(assessment: string, locale: string): string {
  const map: Record<string, Record<string, string>> = {
    likely_organic: { es: 'Probablemente Orgánico', en: 'Likely Organic' },
    mixed_signals: { es: 'Señales Mixtas', en: 'Mixed Signals' },
    likely_promoted: { es: 'Probablemente Promocionado', en: 'Likely Promoted' },
  };
  return map[assessment]?.[locale] || assessment;
}

function formatConfidence(level: string, locale: string): string {
  const map: Record<string, Record<string, string>> = {
    low: { es: 'Baja', en: 'Low' },
    medium: { es: 'Media', en: 'Medium' },
    high: { es: 'Alta', en: 'High' },
  };
  return map[level]?.[locale] || level;
}

function formatSeverity(severity: string, locale: string): string {
  const map: Record<string, Record<string, string>> = {
    low: { es: 'Baja', en: 'Low' },
    medium: { es: 'Media', en: 'Medium' },
    high: { es: 'Alta', en: 'High' },
  };
  return map[severity]?.[locale] || severity;
}

function formatIndicatorType(type: string, locale: string): string {
  const map: Record<string, Record<string, string>> = {
    view_spike: { es: 'Pico de Vistas', en: 'View Spike' },
    low_engagement: { es: 'Bajo Engagement', en: 'Low Engagement' },
    growth_mismatch: { es: 'Desajuste de Crecimiento', en: 'Growth Mismatch' },
    comment_ratio: { es: 'Ratio de Comentarios', en: 'Comment Ratio' },
    like_ratio: { es: 'Ratio de Likes', en: 'Like Ratio' },
    velocity_anomaly: { es: 'Anomalía de Velocidad', en: 'Velocity Anomaly' },
  };
  return map[type]?.[locale] || type;
}

function formatGoalType(type: string, locale: string): string {
  const map: Record<string, Record<string, string>> = {
    subscribers: { es: 'Suscriptores', en: 'Subscribers' },
    views: { es: 'Vistas', en: 'Views' },
    clicks: { es: 'Clics', en: 'Clicks' },
  };
  return map[type]?.[locale] || type;
}

function formatCampaignType(type: string, locale: string): string {
  const map: Record<string, Record<string, string>> = {
    'in-stream': { es: 'In-Stream', en: 'In-Stream' },
    discovery: { es: 'Discovery', en: 'Discovery' },
    shorts: { es: 'Shorts', en: 'Shorts' },
    mixed: { es: 'Mixto', en: 'Mixed' },
  };
  return map[type]?.[locale] || type;
}

// ============================================
// TRANSLATIONS
// ============================================

interface Translations {
  // Common
  parameter: string;
  value: string;
  summary: string;
  generatedOn: string;
  channel: string;
  title: string;
  views: string;
  likes: string;
  days: string;
  reason: string;
  video: string;

  // ROI Estimator
  roiEstimator: string;
  budget: string;
  objective: string;
  niche: string;
  region: string;
  estimatedViews: string;
  averageViews: string;
  estimatedSubscribers: string;
  averageSubscribers: string;
  estimatedClicks: string;
  averageClicks: string;
  costPer: string;
  estimatedROI: string;
  regionMultiplier: string;
  recommendations: string;
  recommendation: string;

  // Video Selector
  videoSelector: string;
  videosAnalyzed: string;
  bestFormat: string;
  avgEngagement: string;
  optimalDay: string;
  optimalHour: string;
  highEngagementTopics: string;
  rankedVideos: string;
  score: string;
  tier: string;
  engagement: string;
  velocity: string;
  recency: string;
  scoreBreakdown: string;
  overall: string;
  relevance: string;
  thumbnail: string;
  length: string;

  // Ads Detector
  adsDetector: string;
  subscribers: string;
  overallAssessment: string;
  avgEngagementRate: string;
  avgLikeToViewRatio: string;
  avgCommentToViewRatio: string;
  viewsToSubsRatio: string;
  avgViewsPerVideo: string;
  analysisSummary: string;
  flaggedVideos: string;
  probability: string;
  confidence: string;
  indicators: string;
  analysis: string;
  detailedIndicators: string;
  indicatorType: string;
  severity: string;
  description: string;
  expectedRange: string;

  // Budget Planner
  budgetPlanner: string;
  goalType: string;
  targetAmount: string;
  estimatedBudget: string;
  averageBudget: string;
  recommendedDailyBudget: string;
  estimatedDuration: string;
  averageDuration: string;
  recommendedCampaignType: string;
  strategyRecommendations: string;
  strategyRecommendation: string;
}

function getTranslations(locale: 'es' | 'en'): Translations {
  if (locale === 'es') {
    return {
      parameter: 'Parámetro',
      value: 'Valor',
      summary: 'Resumen',
      generatedOn: 'Generado el',
      channel: 'Canal',
      title: 'Título',
      views: 'Vistas',
      likes: 'Likes',
      days: 'días',
      reason: 'Razón',
      video: 'Video',
      roiEstimator: 'Estimador de ROI',
      budget: 'Presupuesto',
      objective: 'Objetivo',
      niche: 'Nicho',
      region: 'Región',
      estimatedViews: 'Vistas Estimadas',
      averageViews: 'Vistas Promedio',
      estimatedSubscribers: 'Suscriptores Estimados',
      averageSubscribers: 'Suscriptores Promedio',
      estimatedClicks: 'Clics Estimados',
      averageClicks: 'Clics Promedio',
      costPer: 'Costo por',
      estimatedROI: 'ROI Estimado',
      regionMultiplier: 'Multiplicador Regional',
      recommendations: 'Recomendaciones',
      recommendation: 'Recomendación',
      videoSelector: 'Selector de Videos',
      videosAnalyzed: 'Videos Analizados',
      bestFormat: 'Mejor Formato',
      avgEngagement: 'Engagement Promedio',
      optimalDay: 'Día Óptimo',
      optimalHour: 'Hora Óptima',
      highEngagementTopics: 'Temas de Alto Engagement',
      rankedVideos: 'Videos Clasificados',
      score: 'Puntuación',
      tier: 'Nivel',
      engagement: 'Engagement',
      velocity: 'Velocidad',
      recency: 'Recencia',
      scoreBreakdown: 'Desglose de Puntuación',
      overall: 'General',
      relevance: 'Relevancia',
      thumbnail: 'Miniatura',
      length: 'Duración',
      adsDetector: 'Detector de Anuncios',
      subscribers: 'Suscriptores',
      overallAssessment: 'Evaluación General',
      avgEngagementRate: 'Tasa de Engagement Promedio',
      avgLikeToViewRatio: 'Ratio Likes/Vistas',
      avgCommentToViewRatio: 'Ratio Comentarios/Vistas',
      viewsToSubsRatio: 'Ratio Vistas/Suscriptores',
      avgViewsPerVideo: 'Vistas Promedio por Video',
      analysisSummary: 'Resumen del Análisis',
      flaggedVideos: 'Videos Marcados',
      probability: 'Probabilidad',
      confidence: 'Confianza',
      indicators: 'Indicadores',
      analysis: 'Análisis',
      detailedIndicators: 'Indicadores Detallados',
      indicatorType: 'Tipo de Indicador',
      severity: 'Severidad',
      description: 'Descripción',
      expectedRange: 'Rango Esperado',
      budgetPlanner: 'Planificador de Presupuesto',
      goalType: 'Tipo de Objetivo',
      targetAmount: 'Cantidad Objetivo',
      estimatedBudget: 'Presupuesto Estimado',
      averageBudget: 'Presupuesto Promedio',
      recommendedDailyBudget: 'Presupuesto Diario Recomendado',
      estimatedDuration: 'Duración Estimada',
      averageDuration: 'Duración Promedio',
      recommendedCampaignType: 'Tipo de Campaña Recomendado',
      strategyRecommendations: 'Recomendaciones de Estrategia',
      strategyRecommendation: 'Recomendación de Estrategia',
    };
  }

  return {
    parameter: 'Parameter',
    value: 'Value',
    summary: 'Summary',
    generatedOn: 'Generated on',
    channel: 'Channel',
    title: 'Title',
    views: 'Views',
    likes: 'Likes',
    days: 'days',
    reason: 'Reason',
    video: 'Video',
    roiEstimator: 'ROI Estimator',
    budget: 'Budget',
    objective: 'Objective',
    niche: 'Niche',
    region: 'Region',
    estimatedViews: 'Estimated Views',
    averageViews: 'Average Views',
    estimatedSubscribers: 'Estimated Subscribers',
    averageSubscribers: 'Average Subscribers',
    estimatedClicks: 'Estimated Clicks',
    averageClicks: 'Average Clicks',
    costPer: 'Cost per',
    estimatedROI: 'Estimated ROI',
    regionMultiplier: 'Region Multiplier',
    recommendations: 'Recommendations',
    recommendation: 'Recommendation',
    videoSelector: 'Video Selector',
    videosAnalyzed: 'Videos Analyzed',
    bestFormat: 'Best Format',
    avgEngagement: 'Avg Engagement',
    optimalDay: 'Optimal Day',
    optimalHour: 'Optimal Hour',
    highEngagementTopics: 'High Engagement Topics',
    rankedVideos: 'Ranked Videos',
    score: 'Score',
    tier: 'Tier',
    engagement: 'Engagement',
    velocity: 'Velocity',
    recency: 'Recency',
    scoreBreakdown: 'Score Breakdown',
    overall: 'Overall',
    relevance: 'Relevance',
    thumbnail: 'Thumbnail',
    length: 'Length',
    adsDetector: 'Ads Detector',
    subscribers: 'Subscribers',
    overallAssessment: 'Overall Assessment',
    avgEngagementRate: 'Avg Engagement Rate',
    avgLikeToViewRatio: 'Avg Like/View Ratio',
    avgCommentToViewRatio: 'Avg Comment/View Ratio',
    viewsToSubsRatio: 'Views/Subs Ratio',
    avgViewsPerVideo: 'Avg Views per Video',
    analysisSummary: 'Analysis Summary',
    flaggedVideos: 'Flagged Videos',
    probability: 'Probability',
    confidence: 'Confidence',
    indicators: 'Indicators',
    analysis: 'Analysis',
    detailedIndicators: 'Detailed Indicators',
    indicatorType: 'Indicator Type',
    severity: 'Severity',
    description: 'Description',
    expectedRange: 'Expected Range',
    budgetPlanner: 'Budget Planner',
    goalType: 'Goal Type',
    targetAmount: 'Target Amount',
    estimatedBudget: 'Estimated Budget',
    averageBudget: 'Average Budget',
    recommendedDailyBudget: 'Recommended Daily Budget',
    estimatedDuration: 'Estimated Duration',
    averageDuration: 'Average Duration',
    recommendedCampaignType: 'Recommended Campaign Type',
    strategyRecommendations: 'Strategy Recommendations',
    strategyRecommendation: 'Strategy Recommendation',
  };
}

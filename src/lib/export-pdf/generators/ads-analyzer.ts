/**
 * Ads Analyzer PDF Export
 * Generates branded PDF reports for YouTube Ads analysis tools
 */

import type {
  ROIEstimatorResult,
  VideoSelectorResult,
  AdsDetectorResult,
  BudgetPlannerResult,
} from '@/types/ads-analyzer';
import { CreatixPDF, PDF_COLORS, formatNumber, formatCurrency } from '../core/pdf-document';

interface ExportOptions {
  tier: 'pro' | 'vip';
  locale: 'es' | 'en';
}

// ============================================
// ROI ESTIMATOR PDF
// ============================================

export async function exportROIEstimatorPdf(
  result: ROIEstimatorResult,
  options: ExportOptions
): Promise<void> {
  const { tier, locale } = options;
  const t = getTranslations(locale);

  const pdf = new CreatixPDF({
    title: t.roiEstimator,
    tier,
    locale,
  });

  // Campaign Summary
  pdf.addSection(t.campaignSummary, PDF_COLORS.primary);

  pdf.addTable(
    [
      { header: t.parameter, dataKey: 'param', width: 50, align: 'left' },
      { header: t.value, dataKey: 'value', width: 50, align: 'right' },
    ],
    [
      { param: t.budget, value: formatCurrency(result.budget) },
      { param: t.objective, value: formatObjective(result.objective, locale) },
      { param: t.niche, value: formatNiche(result.niche, locale) },
      { param: t.region, value: formatRegion(result.region, locale) },
    ]
  );

  // Estimated Results
  pdf.addSection(t.estimatedResults, PDF_COLORS.success);

  const estimateRows = [
    {
      metric: t.estimatedViews,
      range: `${formatNumber(result.estimatedViews.min)} - ${formatNumber(result.estimatedViews.max)}`,
      average: formatNumber(result.estimatedViews.mid),
    },
  ];

  if (result.estimatedSubscribers) {
    estimateRows.push({
      metric: t.estimatedSubscribers,
      range: `${formatNumber(result.estimatedSubscribers.min)} - ${formatNumber(result.estimatedSubscribers.max)}`,
      average: formatNumber(result.estimatedSubscribers.mid),
    });
  }

  if (result.estimatedClicks) {
    estimateRows.push({
      metric: t.estimatedClicks,
      range: `${formatNumber(result.estimatedClicks.min)} - ${formatNumber(result.estimatedClicks.max)}`,
      average: formatNumber(result.estimatedClicks.mid),
    });
  }

  pdf.addTable(
    [
      { header: t.metric, dataKey: 'metric', width: 40, align: 'left' },
      { header: t.range, dataKey: 'range', width: 35, align: 'center' },
      { header: t.average, dataKey: 'average', width: 25, align: 'right' },
    ],
    estimateRows
  );

  // Cost Metrics
  pdf.addSection(t.costMetrics, PDF_COLORS.warning);

  pdf.addTable(
    [
      { header: t.metric, dataKey: 'metric', width: 50, align: 'left' },
      { header: t.value, dataKey: 'value', width: 50, align: 'right' },
    ],
    [
      {
        metric: `${t.costPer} ${formatResultType(result.resultType, locale)}`,
        value: `${formatCurrency(result.costPerResult.min)} - ${formatCurrency(result.costPerResult.max)}`,
      },
      { metric: t.estimatedROI, value: `${result.estimatedROIPercentage.toFixed(1)}%` },
      { metric: t.regionMultiplier, value: `${result.regionMultiplier}x` },
    ]
  );

  // Recommendations
  if (result.recommendations.length > 0) {
    pdf.addSection(t.recommendations, PDF_COLORS.accent);
    pdf.addBulletList(result.recommendations);
  }

  const filename = `roi_estimate_${result.niche}_${new Date().toISOString().split('T')[0]}.pdf`;
  pdf.save(filename);
}

// ============================================
// VIDEO SELECTOR PDF
// ============================================

export async function exportVideoSelectorPdf(
  result: VideoSelectorResult,
  options: ExportOptions
): Promise<void> {
  const { tier, locale } = options;
  const t = getTranslations(locale);

  const pdf = new CreatixPDF({
    title: t.videoSelector,
    tier,
    locale,
  });

  // Channel Summary
  pdf.addSection(t.channelSummary, PDF_COLORS.primary);

  pdf.addTable(
    [
      { header: t.parameter, dataKey: 'param', width: 50, align: 'left' },
      { header: t.value, dataKey: 'value', width: 50, align: 'right' },
    ],
    [
      { param: t.channel, value: result.channelTitle },
      { param: t.videosAnalyzed, value: formatNumber(result.totalVideosAnalyzed) },
      { param: t.bestFormat, value: formatVideoFormat(result.insights.bestFormat, locale) },
      { param: t.avgEngagement, value: `${result.insights.avgEngagementRate.toFixed(2)}%` },
    ]
  );

  // Insights
  if (result.insights.optimalPublishDay || result.insights.topicsWithHighEngagement.length > 0) {
    pdf.addSection(t.insights, PDF_COLORS.secondary);

    const insightsList: string[] = [];
    if (result.insights.optimalPublishDay) {
      insightsList.push(`${t.optimalDay}: ${result.insights.optimalPublishDay}`);
    }
    if (result.insights.optimalPublishHour !== null) {
      insightsList.push(`${t.optimalHour}: ${result.insights.optimalPublishHour}:00`);
    }
    if (result.insights.topicsWithHighEngagement.length > 0) {
      insightsList.push(`${t.highEngagementTopics}: ${result.insights.topicsWithHighEngagement.join(', ')}`);
    }

    pdf.addBulletList(insightsList);
  }

  // Top Videos for Promotion
  pdf.addSection(t.topVideosForPromotion, PDF_COLORS.success);

  const topVideos = result.rankedVideos.slice(0, 10);
  pdf.addTable(
    [
      { header: '#', dataKey: 'rank', width: 8, align: 'center' },
      { header: t.title, dataKey: 'title', width: 50, align: 'left' },
      { header: t.score, dataKey: 'score', width: 15, align: 'center' },
      { header: t.tier, dataKey: 'tier', width: 15, align: 'center' },
      { header: t.views, dataKey: 'views', width: 12, align: 'right' },
    ],
    topVideos.map((v, i) => ({
      rank: i + 1,
      title: v.video.title.length > 40 ? v.video.title.substring(0, 40) + '...' : v.video.title,
      score: `${v.overallScore}/100`,
      tier: formatTier(v.promotionTier, locale),
      views: formatNumber(v.video.viewCount),
    }))
  );

  // Score Breakdown for Top 3
  if (tier === 'vip' && topVideos.length > 0) {
    pdf.addSection(t.scoreBreakdown, PDF_COLORS.accent);

    const top3 = topVideos.slice(0, 3);
    pdf.addTable(
      [
        { header: t.video, dataKey: 'video', width: 28, align: 'left' },
        { header: t.engagement, dataKey: 'engagement', width: 12, align: 'center' },
        { header: t.velocity, dataKey: 'velocity', width: 12, align: 'center' },
        { header: t.relevance, dataKey: 'relevance', width: 12, align: 'center' },
        { header: t.thumbnail, dataKey: 'thumbnail', width: 12, align: 'center' },
        { header: t.length, dataKey: 'length', width: 12, align: 'center' },
        { header: t.recency, dataKey: 'recency', width: 12, align: 'center' },
      ],
      top3.map(v => ({
        video: v.video.title.substring(0, 20) + '...',
        engagement: v.scores.engagementRate,
        velocity: v.scores.viewVelocity,
        relevance: v.scores.topicRelevance,
        thumbnail: v.scores.thumbnailQuality,
        length: v.scores.contentLength,
        recency: v.scores.recency,
      }))
    );
  }

  const channelSlug = result.channelTitle.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 30);
  const filename = `video_selector_${channelSlug}_${new Date().toISOString().split('T')[0]}.pdf`;
  pdf.save(filename);
}

// ============================================
// ADS DETECTOR PDF
// ============================================

export async function exportAdsDetectorPdf(
  result: AdsDetectorResult,
  options: ExportOptions
): Promise<void> {
  const { tier, locale } = options;
  const t = getTranslations(locale);

  const pdf = new CreatixPDF({
    title: t.adsDetector,
    tier,
    locale,
  });

  // Channel Summary
  pdf.addSection(t.channelSummary, PDF_COLORS.primary);

  pdf.addTable(
    [
      { header: t.parameter, dataKey: 'param', width: 50, align: 'left' },
      { header: t.value, dataKey: 'value', width: 50, align: 'right' },
    ],
    [
      { param: t.channel, value: result.channelTitle },
      { param: t.subscribers, value: formatNumber(result.subscriberCount) },
      { param: t.videosAnalyzed, value: formatNumber(result.totalVideosAnalyzed) },
      { param: t.overallAssessment, value: formatAssessment(result.overallAssessment, locale) },
    ]
  );

  // Channel Metrics
  pdf.addSection(t.channelMetrics, PDF_COLORS.secondary);

  pdf.addTable(
    [
      { header: t.metric, dataKey: 'metric', width: 60, align: 'left' },
      { header: t.value, dataKey: 'value', width: 40, align: 'right' },
    ],
    [
      { metric: t.avgEngagementRate, value: `${result.channelMetrics.avgEngagementRate.toFixed(2)}%` },
      { metric: t.avgLikeToViewRatio, value: `${result.channelMetrics.avgLikeToViewRatio.toFixed(2)}%` },
      { metric: t.avgCommentToViewRatio, value: `${result.channelMetrics.avgCommentToViewRatio.toFixed(3)}%` },
      { metric: t.viewsToSubsRatio, value: result.channelMetrics.viewsToSubsRatio.toFixed(2) },
      { metric: t.avgViewsPerVideo, value: formatNumber(result.channelMetrics.avgViewsPerVideo) },
    ]
  );

  // Summary
  pdf.addSection(t.analysisSummary, PDF_COLORS.accent);
  pdf.addParagraph(result.summary);

  // Flagged Videos
  if (result.flaggedVideos.length > 0) {
    pdf.addSection(t.flaggedVideos, PDF_COLORS.warning);

    pdf.addTable(
      [
        { header: t.title, dataKey: 'title', width: 50, align: 'left' },
        { header: t.probability, dataKey: 'probability', width: 20, align: 'center' },
        { header: t.confidence, dataKey: 'confidence', width: 15, align: 'center' },
        { header: t.indicators, dataKey: 'indicators', width: 15, align: 'center' },
      ],
      result.flaggedVideos.map(v => ({
        title: v.video.title.length > 40 ? v.video.title.substring(0, 40) + '...' : v.video.title,
        probability: `${v.paidPromotionProbability}%`,
        confidence: formatConfidence(v.confidenceLevel, locale),
        indicators: v.indicators.length,
      }))
    );

    // Detailed indicators for VIP
    if (tier === 'vip') {
      pdf.addSection(t.detailedIndicators, PDF_COLORS.error);

      for (const video of result.flaggedVideos.slice(0, 5)) {
        pdf.addSubheading(video.video.title.substring(0, 50));
        pdf.addTable(
          [
            { header: t.indicatorType, dataKey: 'type', width: 30, align: 'left' },
            { header: t.severity, dataKey: 'severity', width: 15, align: 'center' },
            { header: t.description, dataKey: 'description', width: 55, align: 'left' },
          ],
          video.indicators.map(ind => ({
            type: formatIndicatorType(ind.type, locale),
            severity: formatSeverity(ind.severity, locale),
            description: ind.description,
          }))
        );
      }
    }
  }

  const channelSlug = result.channelTitle.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 30);
  const filename = `ads_detector_${channelSlug}_${new Date().toISOString().split('T')[0]}.pdf`;
  pdf.save(filename);
}

// ============================================
// BUDGET PLANNER PDF
// ============================================

export async function exportBudgetPlannerPdf(
  result: BudgetPlannerResult,
  options: ExportOptions
): Promise<void> {
  const { tier, locale } = options;
  const t = getTranslations(locale);

  const pdf = new CreatixPDF({
    title: t.budgetPlanner,
    tier,
    locale,
  });

  // Goal Summary
  pdf.addSection(t.goalSummary, PDF_COLORS.primary);

  pdf.addTable(
    [
      { header: t.parameter, dataKey: 'param', width: 50, align: 'left' },
      { header: t.value, dataKey: 'value', width: 50, align: 'right' },
    ],
    [
      { param: t.goalType, value: formatGoalType(result.goalType, locale) },
      { param: t.targetAmount, value: formatNumber(result.targetAmount) },
    ]
  );

  // Budget Calculation
  pdf.addSection(t.budgetCalculation, PDF_COLORS.success);

  pdf.addTable(
    [
      { header: t.metric, dataKey: 'metric', width: 50, align: 'left' },
      { header: t.value, dataKey: 'value', width: 50, align: 'right' },
    ],
    [
      {
        metric: t.estimatedBudget,
        value: `${formatCurrency(result.estimatedBudget.min)} - ${formatCurrency(result.estimatedBudget.max)}`,
      },
      {
        metric: t.averageBudget,
        value: formatCurrency(result.estimatedBudget.mid),
      },
      {
        metric: t.recommendedDailyBudget,
        value: formatCurrency(result.recommendedDailyBudget),
      },
    ]
  );

  // Timeline
  pdf.addSection(t.timeline, PDF_COLORS.secondary);

  pdf.addTable(
    [
      { header: t.metric, dataKey: 'metric', width: 50, align: 'left' },
      { header: t.value, dataKey: 'value', width: 50, align: 'right' },
    ],
    [
      {
        metric: t.estimatedDuration,
        value: `${result.estimatedDurationDays.min} - ${result.estimatedDurationDays.max} ${t.days}`,
      },
      {
        metric: t.averageDuration,
        value: `${result.estimatedDurationDays.mid} ${t.days}`,
      },
    ]
  );

  // Campaign Strategy
  pdf.addSection(t.campaignStrategy, PDF_COLORS.accent);

  pdf.addTable(
    [
      { header: t.parameter, dataKey: 'param', width: 40, align: 'left' },
      { header: t.value, dataKey: 'value', width: 60, align: 'left' },
    ],
    [
      { param: t.recommendedType, value: formatCampaignType(result.recommendedCampaignType, locale) },
      { param: t.reason, value: result.campaignTypeReason },
    ]
  );

  // Strategy Recommendations
  if (result.strategyRecommendations.length > 0) {
    pdf.addSection(t.strategyRecommendations, PDF_COLORS.warning);
    pdf.addBulletList(result.strategyRecommendations);
  }

  const filename = `budget_planner_${result.goalType}_${new Date().toISOString().split('T')[0]}.pdf`;
  pdf.save(filename);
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
    standard: { es: 'Estándar (2-10 min)', en: 'Standard (2-10 min)' },
    long: { es: 'Largo (+10 min)', en: 'Long (+10 min)' },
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
  metric: string;
  range: string;
  average: string;
  channel: string;
  title: string;
  views: string;
  days: string;
  reason: string;

  // ROI Estimator
  roiEstimator: string;
  campaignSummary: string;
  budget: string;
  objective: string;
  niche: string;
  region: string;
  estimatedResults: string;
  estimatedViews: string;
  estimatedSubscribers: string;
  estimatedClicks: string;
  costMetrics: string;
  costPer: string;
  estimatedROI: string;
  regionMultiplier: string;
  recommendations: string;

  // Video Selector
  videoSelector: string;
  channelSummary: string;
  videosAnalyzed: string;
  bestFormat: string;
  avgEngagement: string;
  insights: string;
  optimalDay: string;
  optimalHour: string;
  highEngagementTopics: string;
  topVideosForPromotion: string;
  score: string;
  tier: string;
  scoreBreakdown: string;
  video: string;
  engagement: string;
  velocity: string;
  relevance: string;
  thumbnail: string;
  length: string;
  recency: string;

  // Ads Detector
  adsDetector: string;
  subscribers: string;
  overallAssessment: string;
  channelMetrics: string;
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
  detailedIndicators: string;
  indicatorType: string;
  severity: string;
  description: string;

  // Budget Planner
  budgetPlanner: string;
  goalSummary: string;
  goalType: string;
  targetAmount: string;
  budgetCalculation: string;
  estimatedBudget: string;
  averageBudget: string;
  recommendedDailyBudget: string;
  timeline: string;
  estimatedDuration: string;
  averageDuration: string;
  campaignStrategy: string;
  recommendedType: string;
  strategyRecommendations: string;
}

function getTranslations(locale: 'es' | 'en'): Translations {
  if (locale === 'es') {
    return {
      parameter: 'Parámetro',
      value: 'Valor',
      metric: 'Métrica',
      range: 'Rango',
      average: 'Promedio',
      channel: 'Canal',
      title: 'Título',
      views: 'Vistas',
      days: 'días',
      reason: 'Razón',
      roiEstimator: 'Estimador de ROI',
      campaignSummary: 'Resumen de Campaña',
      budget: 'Presupuesto',
      objective: 'Objetivo',
      niche: 'Nicho',
      region: 'Región',
      estimatedResults: 'Resultados Estimados',
      estimatedViews: 'Vistas Estimadas',
      estimatedSubscribers: 'Suscriptores Estimados',
      estimatedClicks: 'Clics Estimados',
      costMetrics: 'Métricas de Costo',
      costPer: 'Costo por',
      estimatedROI: 'ROI Estimado',
      regionMultiplier: 'Multiplicador Regional',
      recommendations: 'Recomendaciones',
      videoSelector: 'Selector de Videos',
      channelSummary: 'Resumen del Canal',
      videosAnalyzed: 'Videos Analizados',
      bestFormat: 'Mejor Formato',
      avgEngagement: 'Engagement Promedio',
      insights: 'Insights',
      optimalDay: 'Día Óptimo',
      optimalHour: 'Hora Óptima',
      highEngagementTopics: 'Temas de Alto Engagement',
      topVideosForPromotion: 'Top Videos para Promoción',
      score: 'Puntuación',
      tier: 'Nivel',
      scoreBreakdown: 'Desglose de Puntuación',
      video: 'Video',
      engagement: 'Engagement',
      velocity: 'Velocidad',
      relevance: 'Relevancia',
      thumbnail: 'Miniatura',
      length: 'Duración',
      recency: 'Recencia',
      adsDetector: 'Detector de Anuncios',
      subscribers: 'Suscriptores',
      overallAssessment: 'Evaluación General',
      channelMetrics: 'Métricas del Canal',
      avgEngagementRate: 'Tasa de Engagement Promedio',
      avgLikeToViewRatio: 'Ratio Likes/Vistas Promedio',
      avgCommentToViewRatio: 'Ratio Comentarios/Vistas Promedio',
      viewsToSubsRatio: 'Ratio Vistas/Suscriptores',
      avgViewsPerVideo: 'Vistas Promedio por Video',
      analysisSummary: 'Resumen del Análisis',
      flaggedVideos: 'Videos Marcados',
      probability: 'Probabilidad',
      confidence: 'Confianza',
      indicators: 'Indicadores',
      detailedIndicators: 'Indicadores Detallados',
      indicatorType: 'Tipo de Indicador',
      severity: 'Severidad',
      description: 'Descripción',
      budgetPlanner: 'Planificador de Presupuesto',
      goalSummary: 'Resumen del Objetivo',
      goalType: 'Tipo de Objetivo',
      targetAmount: 'Cantidad Objetivo',
      budgetCalculation: 'Cálculo de Presupuesto',
      estimatedBudget: 'Presupuesto Estimado',
      averageBudget: 'Presupuesto Promedio',
      recommendedDailyBudget: 'Presupuesto Diario Recomendado',
      timeline: 'Línea de Tiempo',
      estimatedDuration: 'Duración Estimada',
      averageDuration: 'Duración Promedio',
      campaignStrategy: 'Estrategia de Campaña',
      recommendedType: 'Tipo Recomendado',
      strategyRecommendations: 'Recomendaciones de Estrategia',
    };
  }

  return {
    parameter: 'Parameter',
    value: 'Value',
    metric: 'Metric',
    range: 'Range',
    average: 'Average',
    channel: 'Channel',
    title: 'Title',
    views: 'Views',
    days: 'days',
    reason: 'Reason',
    roiEstimator: 'ROI Estimator',
    campaignSummary: 'Campaign Summary',
    budget: 'Budget',
    objective: 'Objective',
    niche: 'Niche',
    region: 'Region',
    estimatedResults: 'Estimated Results',
    estimatedViews: 'Estimated Views',
    estimatedSubscribers: 'Estimated Subscribers',
    estimatedClicks: 'Estimated Clicks',
    costMetrics: 'Cost Metrics',
    costPer: 'Cost per',
    estimatedROI: 'Estimated ROI',
    regionMultiplier: 'Region Multiplier',
    recommendations: 'Recommendations',
    videoSelector: 'Video Selector',
    channelSummary: 'Channel Summary',
    videosAnalyzed: 'Videos Analyzed',
    bestFormat: 'Best Format',
    avgEngagement: 'Avg Engagement',
    insights: 'Insights',
    optimalDay: 'Optimal Day',
    optimalHour: 'Optimal Hour',
    highEngagementTopics: 'High Engagement Topics',
    topVideosForPromotion: 'Top Videos for Promotion',
    score: 'Score',
    tier: 'Tier',
    scoreBreakdown: 'Score Breakdown',
    video: 'Video',
    engagement: 'Engagement',
    velocity: 'Velocity',
    relevance: 'Relevance',
    thumbnail: 'Thumbnail',
    length: 'Length',
    recency: 'Recency',
    adsDetector: 'Ads Detector',
    subscribers: 'Subscribers',
    overallAssessment: 'Overall Assessment',
    channelMetrics: 'Channel Metrics',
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
    detailedIndicators: 'Detailed Indicators',
    indicatorType: 'Indicator Type',
    severity: 'Severity',
    description: 'Description',
    budgetPlanner: 'Budget Planner',
    goalSummary: 'Goal Summary',
    goalType: 'Goal Type',
    targetAmount: 'Target Amount',
    budgetCalculation: 'Budget Calculation',
    estimatedBudget: 'Estimated Budget',
    averageBudget: 'Average Budget',
    recommendedDailyBudget: 'Recommended Daily Budget',
    timeline: 'Timeline',
    estimatedDuration: 'Estimated Duration',
    averageDuration: 'Average Duration',
    campaignStrategy: 'Campaign Strategy',
    recommendedType: 'Recommended Type',
    strategyRecommendations: 'Strategy Recommendations',
  };
}

/**
 * TXT Export Module for Creatix YT
 * Generates formatted text reports with branding
 * Supports ES and EN locales
 */

import type { AnalyticsData } from './youtube';
import type { ExtendedTitleAnalysis, TitleTemplate } from '@/types/titleGenerator';
import type { SingleDescriptionResult, ChannelDescriptionAnalysis } from '@/types/descriptionAnalyzer';
import type { BasicChannelData, EnhancedChannelData } from '@/types/compare';
import type { SingleVideoTagsResult, ExtendedTagAnalysis } from '@/types/tags';
import type { EnhancedAnalysisResult } from './comments-enhanced';
import type {
  ROIEstimatorResult,
  VideoSelectorResult,
  AdsDetectorResult,
  BudgetPlannerResult,
} from '@/types/ads-analyzer';
import type {
  RevenueEstimate,
  RevenueCalculatorInput,
  ChannelRevenueAnalysis,
} from '@/types/revenue';

// ============================================
// TRANSLATIONS
// ============================================

type Locale = 'es' | 'en';

interface Translations {
  // Common
  generated: string;
  channel: string;
  url: string;
  subscribers: string;
  videos: string;
  totalViews: string;
  date: string;
  views: string;
  likes: string;
  comments: string;
  duration: string;
  yes: string;
  no: string;
  na: string;

  // Headers
  channelAnalysis: string;
  titleAnalysis: string;
  descriptionSEOAnalysis: string;
  channelDescriptionsAnalysis: string;
  channelComparison: string;
  tagsAnalysis: string;
  commentsAnalysis: string;
  roiEstimator: string;
  videoSelector: string;
  adsDetector: string;
  budgetPlanner: string;
  revenueCalculator: string;
  channelRevenueAnalysis: string;
  trendingThumbnails: string;
  thumbnailAnalysis: string;

  // Sections
  channelInfo: string;
  keyMetrics: string;
  top10Videos: string;
  monthlyPerformance: string;
  yearlyPerformance: string;
  insights: string;
  recommendations: string;

  // Channel Analyzer
  avgViews: string;
  avgDuration: string;
  totalDuration: string;
  engagementRate: string;
  totalLikes: string;
  totalComments: string;
  formatDistribution: string;
  shorts: string;
  regular: string;
  longForm: string;
  month: string;
  average: string;
  year: string;

  // Title Generator
  analyzedVideos: string;
  titleLength: string;
  currentAvg: string;
  optimalRange: string;
  distribution: string;
  chars: string;
  optimal: string;
  successPatterns: string;
  pattern: string;
  usage: string;
  avgViewsShort: string;
  multiplier: string;
  numbers: string;
  questions: string;
  emojis: string;
  colons: string;
  brackets: string;
  powerWords: string;
  mostSuccessfulTitles: string;
  recommendedTemplates: string;
  example: string;
  confidence: string;

  // Description Analyzer
  videoInfo: string;
  title: string;
  seoScore: string;
  generalScore: string;
  componentBreakdown: string;
  component: string;
  score: string;
  max: string;
  status: string;
  good: string;
  improve: string;
  length: string;
  keywords: string;
  links: string;
  hashtags: string;
  timestamps: string;
  callToAction: string;
  detectedKeywords: string;
  relevance: string;
  readability: string;
  fleschScore: string;
  gradeLevel: string;
  readingTime: string;
  difficulty: string;
  easy: string;
  medium: string;
  hard: string;
  words: string;
  generalSummary: string;
  avgSEOScore: string;
  avgLength: string;
  avgWords: string;
  optimizationPatterns: string;
  withLinks: string;
  withTimestamps: string;
  withHashtags: string;
  withCTA: string;
  mostUsedKeywords: string;
  uses: string;
  avgViewsProm: string;
  ctaPatterns: string;
  type: string;
  phrase: string;
  linkUsage: string;
  bestDescriptions: string;
  descriptionsToImprove: string;
  goodPractices: string;
  needsOptimization: string;

  // Channel Compare
  comparedChannels: string;
  comparativeTable: string;
  metric: string;
  winner: string;
  totalVideos: string;
  avgViewsPerVideo: string;
  uploadFrequency: string;
  summary: string;
  winsIn: string;

  // Tags
  totalTags: string;
  tagsList: string;
  noTagsWarning: string;
  uniqueTagsFound: string;
  avgTagsPerVideo: string;
  videosWithTags: string;
  videosWithoutTags: string;
  top20Tags: string;
  mostEffectiveTags: string;
  viewsPerUse: string;
  recommendation: string;
  addMoreTags: string;
  reduceTags: string;
  goodTagRange: string;
  tips: string;
  tagTip1: string;
  tagTip2: string;
  tagTip3: string;
  tagTip4: string;

  // Comments
  analyzedComments: string;
  analysisDate: string;
  video: string;
  sentimentAnalysis: string;
  overallSentiment: string;
  positive: string;
  neutral: string;
  negative: string;
  avgScore: string;
  sentimentDistribution: string;
  mostPositiveComments: string;
  mostNegativeComments: string;
  engagementMetrics: string;
  avgLikesPerComment: string;
  avgRepliesPerComment: string;
  totalReplies: string;
  topFans: string;
  receivedLikes: string;
  sent: string;
  keywordsLabel: string;
  positives: string;
  negatives: string;
  neutrals: string;
  emojiAnalysis: string;
  totalEmojis: string;
  uniqueEmojis: string;
  topEmojis: string;
  detectedQuestions: string;
  answered: string;
  unanswered: string;
  actionCenter: string;
  unansweredQuestionsWarning: string;
  negativeFeedbackWarning: string;
  topFansToThank: string;

  // Ads Analyzer
  configuration: string;
  budget: string;
  objective: string;
  audienceGrowth: string;
  videoViews: string;
  webTraffic: string;
  niche: string;
  region: string;
  estimatedResults: string;
  metricLabel: string;
  minimum: string;
  mid: string;
  maximum: string;
  estimatedROI: string;
  costPerResult: string;
  topVideosToPromote: string;
  breakdown: string;
  engagement: string;
  velocity: string;
  thumbnailQuality: string;
  contentLength: string;
  recency: string;
  bestFormat: string;
  avgEngagement: string;
  bestDay: string;
  bestHour: string;
  overallAssessment: string;
  likelyOrganic: string;
  likelyPromoted: string;
  mixed: string;
  channelMetrics: string;
  avgEngagementRate: string;
  likeToViewRatio: string;
  commentToViewRatio: string;
  viewsToSubsRatio: string;
  flaggedVideos: string;
  paidProbability: string;
  confidenceLevel: string;
  detectedIndicators: string;
  noFlaggedVideos: string;
  goal: string;
  estimatedBudget: string;
  durationDays: string;
  days: string;
  dailyBudgetRecommended: string;
  recommendedCampaignType: string;
  recommendedStrategies: string;

  // Revenue Calculator
  parameters: string;
  monthlyViewsLabel: string;
  targetCountry: string;
  formatDistributionLabel: string;
  cpmEstimation: string;
  baseCPM: string;
  appliedMultipliers: string;
  country: string;
  season: string;
  adjustedCPM: string;
  estimatedRevenue: string;
  period: string;
  monthly: string;
  yearly: string;
  projections: string;
  estViews: string;
  revenue: string;
  monthlyGrowthApplied: string;
  sponsorshipRates: string;
  range: string;
  integration: string;
  dedicatedVideo: string;
  shortMention: string;
  calculationBasis: string;

  // Trending Thumbnails
  filters: string;
  category: string;
  topTrendingVideos: string;
  published: string;
  thumbnailUrl: string;
  quickStats: string;
  uniqueChannels: string;
  analyzedVideosCount: string;

  // Thumbnail Previewer
  imageInfo: string;
  source: string;
  customImage: string;
  colorPalette: string;
  dominantColor: string;
  fullPalette: string;
  textRecommendations: string;
  recommendedTextColor: string;
  light: string;
  dark: string;
  contrastRatio: string;
  accessible: string;
  improveContrast: string;
  optimizationTips: string;
  tip1: string;
  tip2: string;
  tip3: string;
  tip4: string;
  tip5: string;
  tip6: string;

  // Footer
  footerSupport: string;
}

function getTranslations(locale: Locale): Translations {
  if (locale === 'es') {
    return {
      // Common
      generated: 'Generado',
      channel: 'Canal',
      url: 'URL',
      subscribers: 'Suscriptores',
      videos: 'Videos',
      totalViews: 'Vistas Totales',
      date: 'Fecha',
      views: 'Vistas',
      likes: 'Likes',
      comments: 'Comentarios',
      duration: 'Duración',
      yes: 'Sí',
      no: 'No',
      na: 'N/A',

      // Headers
      channelAnalysis: 'ANÁLISIS DE CANAL',
      titleAnalysis: 'ANÁLISIS DE TÍTULOS',
      descriptionSEOAnalysis: 'ANÁLISIS SEO DE DESCRIPCIÓN',
      channelDescriptionsAnalysis: 'ANÁLISIS SEO DE DESCRIPCIONES',
      channelComparison: 'COMPARACIÓN DE CANALES',
      tagsAnalysis: 'ANÁLISIS DE TAGS',
      commentsAnalysis: 'ANÁLISIS DE COMENTARIOS',
      roiEstimator: 'ESTIMADOR DE ROI - YOUTUBE ADS',
      videoSelector: 'SELECTOR DE VIDEOS PARA PROMOCIÓN',
      adsDetector: 'DETECTOR DE PROMOCIÓN PAGADA',
      budgetPlanner: 'PLANIFICADOR DE PRESUPUESTO',
      revenueCalculator: 'CALCULADORA DE INGRESOS',
      channelRevenueAnalysis: 'ANÁLISIS DE INGRESOS DEL CANAL',
      trendingThumbnails: 'THUMBNAILS EN TENDENCIA',
      thumbnailAnalysis: 'ANÁLISIS DE THUMBNAIL',

      // Sections
      channelInfo: '📺 INFORMACIÓN DEL CANAL',
      keyMetrics: '📊 MÉTRICAS CLAVE',
      top10Videos: '🏆 TOP 10 VIDEOS POR VISTAS',
      monthlyPerformance: '📅 RENDIMIENTO MENSUAL (Últimos 12 meses)',
      yearlyPerformance: '📈 RENDIMIENTO ANUAL',
      insights: '💡 INSIGHTS',
      recommendations: '📌 RECOMENDACIONES',

      // Channel Analyzer
      avgViews: 'Vistas Promedio',
      avgDuration: 'Duración Prom.',
      totalDuration: 'Duración Total',
      engagementRate: 'Engagement Rate',
      totalLikes: 'Total Likes',
      totalComments: 'Total Comentarios',
      formatDistribution: 'Distribución de Formato',
      shorts: 'Shorts (<1 min)',
      regular: 'Regular (1-20 min)',
      longForm: 'Long-form (>20 min)',
      month: 'Mes',
      average: 'Promedio',
      year: 'Año',

      // Title Generator
      analyzedVideos: 'Videos analizados',
      titleLength: '📏 LONGITUD DE TÍTULOS',
      currentAvg: 'Promedio actual',
      optimalRange: 'Rango óptimo',
      distribution: 'Distribución',
      chars: 'caracteres',
      optimal: '⭐ ÓPTIMO',
      successPatterns: '🎯 PATRONES DE ÉXITO',
      pattern: 'Patrón',
      usage: 'Uso',
      avgViewsShort: 'Vistas Prom',
      multiplier: 'Multiplicador',
      numbers: 'Números',
      questions: 'Preguntas',
      emojis: 'Emojis',
      colons: 'Dos puntos',
      brackets: 'Corchetes',
      powerWords: '💪 POWER WORDS MÁS EFECTIVAS',
      mostSuccessfulTitles: '🏆 TÍTULOS MÁS EXITOSOS',
      recommendedTemplates: '📝 PLANTILLAS RECOMENDADAS',
      example: 'Ejemplo',
      confidence: 'Confianza',

      // Description Analyzer
      videoInfo: '📺 INFORMACIÓN DEL VIDEO',
      title: 'Título',
      seoScore: '📊 PUNTUACIÓN SEO',
      generalScore: 'Score General',
      componentBreakdown: '📈 DESGLOSE DE COMPONENTES',
      component: 'Componente',
      score: 'Score',
      max: 'Máx',
      status: 'Estado',
      good: '✓ Bien',
      improve: '⚠ Mejorar',
      length: 'Longitud',
      keywords: 'Keywords',
      links: 'Links',
      hashtags: 'Hashtags',
      timestamps: 'Timestamps',
      callToAction: 'Call to Action',
      detectedKeywords: '🔑 KEYWORDS DETECTADAS',
      relevance: 'Relevancia',
      readability: '📖 LEGIBILIDAD',
      fleschScore: 'Flesch-Kincaid Score',
      gradeLevel: 'Nivel de grado',
      readingTime: 'Tiempo de lectura',
      difficulty: 'Dificultad',
      easy: '🟢 Fácil',
      medium: '🟡 Media',
      hard: '🔴 Difícil',
      words: 'Palabras',
      generalSummary: '📊 RESUMEN GENERAL',
      avgSEOScore: 'Score SEO Promedio',
      avgLength: 'Longitud Promedio',
      avgWords: 'Palabras Promedio',
      optimizationPatterns: '📈 PATRONES DE OPTIMIZACIÓN',
      withLinks: 'Con Links',
      withTimestamps: 'Con Timestamps',
      withHashtags: 'Con Hashtags',
      withCTA: 'Con CTA',
      mostUsedKeywords: '🔑 KEYWORDS MÁS USADAS',
      uses: 'usos',
      avgViewsProm: 'vistas prom',
      ctaPatterns: '📢 PATRONES DE CTA',
      type: 'Tipo',
      phrase: 'Frase',
      linkUsage: '🔗 USO DE ENLACES',
      bestDescriptions: '🏆 MEJORES DESCRIPCIONES',
      descriptionsToImprove: '⚠️ DESCRIPCIONES A MEJORAR',
      goodPractices: '✓ Buenas prácticas aplicadas',
      needsOptimization: '✗ Necesita optimización',

      // Channel Compare
      comparedChannels: '📊 CANALES COMPARADOS',
      comparativeTable: '📈 TABLA COMPARATIVA',
      metric: 'Métrica',
      winner: '🏆',
      totalVideos: 'Videos totales',
      avgViewsPerVideo: 'Vistas promedio',
      uploadFrequency: 'Videos/mes',
      summary: '🏆 RESUMEN',
      winsIn: 'gana en',

      // Tags
      totalTags: 'Total de Tags',
      tagsList: '🏷️ LISTA DE TAGS',
      noTagsWarning: '⚠️ Este video no tiene tags configurados.',
      uniqueTagsFound: 'Tags únicos encontrados',
      avgTagsPerVideo: 'Promedio tags por video',
      videosWithTags: 'Videos con tags',
      videosWithoutTags: 'Videos sin tags',
      top20Tags: '🏆 TOP 20 TAGS MÁS USADOS',
      mostEffectiveTags: '💎 TAGS MÁS EFECTIVOS (por vistas/uso)',
      viewsPerUse: 'vistas promedio por uso',
      recommendation: 'Recomendación',
      addMoreTags: '⚠️ Recomendación: Agrega más tags (6-15 es el rango óptimo)',
      reduceTags: '⚠️ Recomendación: Reduce la cantidad de tags, enfócate en los más relevantes',
      goodTagRange: '✓ Tu promedio de tags está en un buen rango',
      tips: 'Tips',
      tagTip1: 'Mantén entre 6-15 tags por video',
      tagTip2: 'Incluye tags de marca y de tema',
      tagTip3: 'Usa variaciones: singular y plural',
      tagTip4: 'Evita tags irrelevantes (penalización)',

      // Comments
      analyzedComments: 'Comentarios analizados',
      analysisDate: 'Fecha de análisis',
      video: 'VIDEO',
      sentimentAnalysis: '💭 ANÁLISIS DE SENTIMIENTO',
      overallSentiment: 'Sentimiento General',
      positive: 'Positivo',
      neutral: 'Neutral',
      negative: 'Negativo',
      avgScore: 'Score Promedio',
      sentimentDistribution: 'Distribución',
      mostPositiveComments: '🟢 COMENTARIOS MÁS POSITIVOS',
      mostNegativeComments: '🔴 COMENTARIOS MÁS NEGATIVOS',
      engagementMetrics: '📊 MÉTRICAS DE ENGAGEMENT',
      avgLikesPerComment: 'Likes promedio por comentario',
      avgRepliesPerComment: 'Respuestas promedio por comentario',
      totalReplies: 'Total de respuestas',
      topFans: '⭐ TOP FANS',
      receivedLikes: 'likes recibidos',
      sent: 'Sent',
      keywordsLabel: '🔑 PALABRAS CLAVE',
      positives: 'Positivas',
      negatives: 'Negativas',
      neutrals: 'Neutras',
      emojiAnalysis: '😀 ANÁLISIS DE EMOJIS',
      totalEmojis: 'Total emojis',
      uniqueEmojis: 'Emojis únicos',
      topEmojis: 'Top emojis',
      detectedQuestions: '❓ PREGUNTAS DETECTADAS',
      answered: '✅ Respondida',
      unanswered: '❗ Sin respuesta',
      actionCenter: '🎯 CENTRO DE ACCIÓN',
      unansweredQuestionsWarning: 'preguntas sin responder de fans activos',
      negativeFeedbackWarning: 'comentarios negativos requieren atención',
      topFansToThank: 'top fans para agradecer',

      // Ads Analyzer
      configuration: '💰 CONFIGURACIÓN',
      budget: 'Presupuesto',
      objective: 'Objetivo',
      audienceGrowth: 'Crecimiento de audiencia',
      videoViews: 'Vistas de video',
      webTraffic: 'Tráfico web',
      niche: 'Nicho',
      region: 'Región',
      estimatedResults: '📊 RESULTADOS ESTIMADOS',
      metricLabel: 'Métrica',
      minimum: 'Mínimo',
      mid: 'Medio',
      maximum: 'Máximo',
      estimatedROI: 'ROI Estimado',
      costPerResult: 'Costo/Resultado',
      topVideosToPromote: '🏆 TOP 5 VIDEOS PARA PROMOCIONAR',
      breakdown: 'Desglose',
      engagement: 'Engagement',
      velocity: 'Velocidad',
      thumbnailQuality: 'Thumbnail',
      contentLength: 'Duración',
      recency: 'Recencia',
      bestFormat: 'Mejor formato',
      avgEngagement: 'Engagement promedio',
      bestDay: 'Mejor día',
      bestHour: 'Mejor hora',
      overallAssessment: '📊 EVALUACIÓN GENERAL',
      likelyOrganic: 'PROBABLEMENTE ORGÁNICO',
      likelyPromoted: 'PROBABLEMENTE PROMOCIONADO',
      mixed: 'MIXTO',
      channelMetrics: '📈 MÉTRICAS DEL CANAL',
      avgEngagementRate: 'Engagement promedio',
      likeToViewRatio: 'Ratio likes/vistas',
      commentToViewRatio: 'Ratio comments/vistas',
      viewsToSubsRatio: 'Ratio vistas/subs',
      flaggedVideos: '⚠️ VIDEOS FLAGUEADOS',
      paidProbability: 'Probabilidad de pago',
      confidenceLevel: 'Confianza',
      detectedIndicators: 'Indicadores detectados',
      noFlaggedVideos: '✓ No se detectaron videos con señales de promoción pagada.',
      goal: '🎯 OBJETIVO',
      estimatedBudget: '💰 PRESUPUESTO ESTIMADO',
      durationDays: 'Duración',
      days: 'días',
      dailyBudgetRecommended: 'Presupuesto diario recomendado',
      recommendedCampaignType: '📋 TIPO DE CAMPAÑA RECOMENDADA',
      recommendedStrategies: '💡 ESTRATEGIAS RECOMENDADAS',

      // Revenue Calculator
      parameters: '📊 PARÁMETROS',
      monthlyViewsLabel: 'Vistas mensuales',
      targetCountry: 'País objetivo',
      formatDistributionLabel: 'Distribución de formato',
      cpmEstimation: '💰 ESTIMACIÓN DE CPM',
      baseCPM: 'CPM Base',
      appliedMultipliers: 'Multiplicadores aplicados',
      country: 'País',
      season: 'Temporada',
      adjustedCPM: 'CPM Ajustado',
      estimatedRevenue: '💵 INGRESOS ESTIMADOS',
      period: 'Período',
      monthly: 'Mensual',
      yearly: 'Anual',
      projections: '📈 PROYECCIONES',
      estViews: 'Vistas Est.',
      revenue: 'Revenue (min - med - max)',
      monthlyGrowthApplied: 'Crecimiento mensual aplicado',
      sponsorshipRates: '🤝 TARIFAS DE SPONSORSHIP',
      range: 'Rango',
      integration: 'Integración',
      dedicatedVideo: 'Video dedicado',
      shortMention: 'Mención corta',
      calculationBasis: 'Base de cálculo',

      // Trending Thumbnails
      filters: '🔍 FILTROS',
      category: 'Categoría',
      topTrendingVideos: '🔥 TOP VIDEOS EN TENDENCIA',
      published: 'Publicado',
      thumbnailUrl: 'Thumbnail',
      quickStats: '📊 ESTADÍSTICAS RÁPIDAS',
      uniqueChannels: 'Canales únicos',
      analyzedVideosCount: 'Videos analizados',

      // Thumbnail Previewer
      imageInfo: '🖼️ INFORMACIÓN DE IMAGEN',
      source: 'Fuente',
      customImage: 'Imagen personalizada',
      colorPalette: '🎨 PALETA DE COLORES',
      dominantColor: 'Color Dominante',
      fullPalette: 'Paleta completa',
      textRecommendations: '📝 RECOMENDACIONES DE TEXTO',
      recommendedTextColor: 'Color de texto recomendado',
      light: 'CLARO (blanco)',
      dark: 'OSCURO (negro)',
      contrastRatio: 'Ratio de contraste',
      accessible: '✓ Accesible',
      improveContrast: '⚠ Mejorar contraste',
      optimizationTips: '💡 TIPS DE OPTIMIZACIÓN',
      tip1: 'Los colores vibrantes captan más atención',
      tip2: 'Usa máximo 3-4 palabras en el thumbnail',
      tip3: 'El rostro humano aumenta CTR en 30%',
      tip4: 'Evita elementos en las esquinas (se recortan)',
      tip5: 'Mantén alta resolución (1280x720 mínimo)',
      tip6: 'Usa contraste alto entre texto y fondo',

      // Footer
      footerSupport: '¿Te fue útil? Apóyanos en Ko-fi',
    };
  }

  return {
    // Common
    generated: 'Generated',
    channel: 'Channel',
    url: 'URL',
    subscribers: 'Subscribers',
    videos: 'Videos',
    totalViews: 'Total Views',
    date: 'Date',
    views: 'Views',
    likes: 'Likes',
    comments: 'Comments',
    duration: 'Duration',
    yes: 'Yes',
    no: 'No',
    na: 'N/A',

    // Headers
    channelAnalysis: 'CHANNEL ANALYSIS',
    titleAnalysis: 'TITLE ANALYSIS',
    descriptionSEOAnalysis: 'DESCRIPTION SEO ANALYSIS',
    channelDescriptionsAnalysis: 'DESCRIPTIONS SEO ANALYSIS',
    channelComparison: 'CHANNEL COMPARISON',
    tagsAnalysis: 'TAGS ANALYSIS',
    commentsAnalysis: 'COMMENTS ANALYSIS',
    roiEstimator: 'ROI ESTIMATOR - YOUTUBE ADS',
    videoSelector: 'VIDEO SELECTOR FOR PROMOTION',
    adsDetector: 'PAID PROMOTION DETECTOR',
    budgetPlanner: 'BUDGET PLANNER',
    revenueCalculator: 'REVENUE CALCULATOR',
    channelRevenueAnalysis: 'CHANNEL REVENUE ANALYSIS',
    trendingThumbnails: 'TRENDING THUMBNAILS',
    thumbnailAnalysis: 'THUMBNAIL ANALYSIS',

    // Sections
    channelInfo: '📺 CHANNEL INFORMATION',
    keyMetrics: '📊 KEY METRICS',
    top10Videos: '🏆 TOP 10 VIDEOS BY VIEWS',
    monthlyPerformance: '📅 MONTHLY PERFORMANCE (Last 12 months)',
    yearlyPerformance: '📈 YEARLY PERFORMANCE',
    insights: '💡 INSIGHTS',
    recommendations: '📌 RECOMMENDATIONS',

    // Channel Analyzer
    avgViews: 'Average Views',
    avgDuration: 'Avg Duration',
    totalDuration: 'Total Duration',
    engagementRate: 'Engagement Rate',
    totalLikes: 'Total Likes',
    totalComments: 'Total Comments',
    formatDistribution: 'Format Distribution',
    shorts: 'Shorts (<1 min)',
    regular: 'Regular (1-20 min)',
    longForm: 'Long-form (>20 min)',
    month: 'Month',
    average: 'Average',
    year: 'Year',

    // Title Generator
    analyzedVideos: 'Analyzed videos',
    titleLength: '📏 TITLE LENGTH',
    currentAvg: 'Current average',
    optimalRange: 'Optimal range',
    distribution: 'Distribution',
    chars: 'characters',
    optimal: '⭐ OPTIMAL',
    successPatterns: '🎯 SUCCESS PATTERNS',
    pattern: 'Pattern',
    usage: 'Usage',
    avgViewsShort: 'Avg Views',
    multiplier: 'Multiplier',
    numbers: 'Numbers',
    questions: 'Questions',
    emojis: 'Emojis',
    colons: 'Colons',
    brackets: 'Brackets',
    powerWords: '💪 MOST EFFECTIVE POWER WORDS',
    mostSuccessfulTitles: '🏆 MOST SUCCESSFUL TITLES',
    recommendedTemplates: '📝 RECOMMENDED TEMPLATES',
    example: 'Example',
    confidence: 'Confidence',

    // Description Analyzer
    videoInfo: '📺 VIDEO INFORMATION',
    title: 'Title',
    seoScore: '📊 SEO SCORE',
    generalScore: 'General Score',
    componentBreakdown: '📈 COMPONENT BREAKDOWN',
    component: 'Component',
    score: 'Score',
    max: 'Max',
    status: 'Status',
    good: '✓ Good',
    improve: '⚠ Improve',
    length: 'Length',
    keywords: 'Keywords',
    links: 'Links',
    hashtags: 'Hashtags',
    timestamps: 'Timestamps',
    callToAction: 'Call to Action',
    detectedKeywords: '🔑 DETECTED KEYWORDS',
    relevance: 'Relevance',
    readability: '📖 READABILITY',
    fleschScore: 'Flesch-Kincaid Score',
    gradeLevel: 'Grade Level',
    readingTime: 'Reading Time',
    difficulty: 'Difficulty',
    easy: '🟢 Easy',
    medium: '🟡 Medium',
    hard: '🔴 Hard',
    words: 'Words',
    generalSummary: '📊 GENERAL SUMMARY',
    avgSEOScore: 'Average SEO Score',
    avgLength: 'Average Length',
    avgWords: 'Average Words',
    optimizationPatterns: '📈 OPTIMIZATION PATTERNS',
    withLinks: 'With Links',
    withTimestamps: 'With Timestamps',
    withHashtags: 'With Hashtags',
    withCTA: 'With CTA',
    mostUsedKeywords: '🔑 MOST USED KEYWORDS',
    uses: 'uses',
    avgViewsProm: 'avg views',
    ctaPatterns: '📢 CTA PATTERNS',
    type: 'Type',
    phrase: 'Phrase',
    linkUsage: '🔗 LINK USAGE',
    bestDescriptions: '🏆 BEST DESCRIPTIONS',
    descriptionsToImprove: '⚠️ DESCRIPTIONS TO IMPROVE',
    goodPractices: '✓ Good practices applied',
    needsOptimization: '✗ Needs optimization',

    // Channel Compare
    comparedChannels: '📊 COMPARED CHANNELS',
    comparativeTable: '📈 COMPARATIVE TABLE',
    metric: 'Metric',
    winner: '🏆',
    totalVideos: 'Total videos',
    avgViewsPerVideo: 'Average views',
    uploadFrequency: 'Videos/month',
    summary: '🏆 SUMMARY',
    winsIn: 'wins in',

    // Tags
    totalTags: 'Total Tags',
    tagsList: '🏷️ TAGS LIST',
    noTagsWarning: '⚠️ This video has no tags configured.',
    uniqueTagsFound: 'Unique tags found',
    avgTagsPerVideo: 'Average tags per video',
    videosWithTags: 'Videos with tags',
    videosWithoutTags: 'Videos without tags',
    top20Tags: '🏆 TOP 20 MOST USED TAGS',
    mostEffectiveTags: '💎 MOST EFFECTIVE TAGS (by views/use)',
    viewsPerUse: 'average views per use',
    recommendation: 'Recommendation',
    addMoreTags: '⚠️ Recommendation: Add more tags (6-15 is the optimal range)',
    reduceTags: '⚠️ Recommendation: Reduce tags, focus on the most relevant ones',
    goodTagRange: '✓ Your tag average is in a good range',
    tips: 'Tips',
    tagTip1: 'Keep between 6-15 tags per video',
    tagTip2: 'Include brand and topic tags',
    tagTip3: 'Use variations: singular and plural',
    tagTip4: 'Avoid irrelevant tags (penalty)',

    // Comments
    analyzedComments: 'Analyzed comments',
    analysisDate: 'Analysis date',
    video: 'VIDEO',
    sentimentAnalysis: '💭 SENTIMENT ANALYSIS',
    overallSentiment: 'Overall Sentiment',
    positive: 'Positive',
    neutral: 'Neutral',
    negative: 'Negative',
    avgScore: 'Average Score',
    sentimentDistribution: 'Distribution',
    mostPositiveComments: '🟢 MOST POSITIVE COMMENTS',
    mostNegativeComments: '🔴 MOST NEGATIVE COMMENTS',
    engagementMetrics: '📊 ENGAGEMENT METRICS',
    avgLikesPerComment: 'Average likes per comment',
    avgRepliesPerComment: 'Average replies per comment',
    totalReplies: 'Total replies',
    topFans: '⭐ TOP FANS',
    receivedLikes: 'likes received',
    sent: 'Sent',
    keywordsLabel: '🔑 KEYWORDS',
    positives: 'Positive',
    negatives: 'Negative',
    neutrals: 'Neutral',
    emojiAnalysis: '😀 EMOJI ANALYSIS',
    totalEmojis: 'Total emojis',
    uniqueEmojis: 'Unique emojis',
    topEmojis: 'Top emojis',
    detectedQuestions: '❓ DETECTED QUESTIONS',
    answered: '✅ Answered',
    unanswered: '❗ Unanswered',
    actionCenter: '🎯 ACTION CENTER',
    unansweredQuestionsWarning: 'unanswered questions from active fans',
    negativeFeedbackWarning: 'negative comments need attention',
    topFansToThank: 'top fans to thank',

    // Ads Analyzer
    configuration: '💰 CONFIGURATION',
    budget: 'Budget',
    objective: 'Objective',
    audienceGrowth: 'Audience growth',
    videoViews: 'Video views',
    webTraffic: 'Web traffic',
    niche: 'Niche',
    region: 'Region',
    estimatedResults: '📊 ESTIMATED RESULTS',
    metricLabel: 'Metric',
    minimum: 'Minimum',
    mid: 'Mid',
    maximum: 'Maximum',
    estimatedROI: 'Estimated ROI',
    costPerResult: 'Cost/Result',
    topVideosToPromote: '🏆 TOP 5 VIDEOS TO PROMOTE',
    breakdown: 'Breakdown',
    engagement: 'Engagement',
    velocity: 'Velocity',
    thumbnailQuality: 'Thumbnail',
    contentLength: 'Duration',
    recency: 'Recency',
    bestFormat: 'Best format',
    avgEngagement: 'Average engagement',
    bestDay: 'Best day',
    bestHour: 'Best hour',
    overallAssessment: '📊 OVERALL ASSESSMENT',
    likelyOrganic: 'LIKELY ORGANIC',
    likelyPromoted: 'LIKELY PROMOTED',
    mixed: 'MIXED',
    channelMetrics: '📈 CHANNEL METRICS',
    avgEngagementRate: 'Average engagement',
    likeToViewRatio: 'Like/view ratio',
    commentToViewRatio: 'Comment/view ratio',
    viewsToSubsRatio: 'Views/subs ratio',
    flaggedVideos: '⚠️ FLAGGED VIDEOS',
    paidProbability: 'Paid probability',
    confidenceLevel: 'Confidence',
    detectedIndicators: 'Detected indicators',
    noFlaggedVideos: '✓ No videos with paid promotion signals detected.',
    goal: '🎯 GOAL',
    estimatedBudget: '💰 ESTIMATED BUDGET',
    durationDays: 'Duration',
    days: 'days',
    dailyBudgetRecommended: 'Recommended daily budget',
    recommendedCampaignType: '📋 RECOMMENDED CAMPAIGN TYPE',
    recommendedStrategies: '💡 RECOMMENDED STRATEGIES',

    // Revenue Calculator
    parameters: '📊 PARAMETERS',
    monthlyViewsLabel: 'Monthly views',
    targetCountry: 'Target country',
    formatDistributionLabel: 'Format distribution',
    cpmEstimation: '💰 CPM ESTIMATION',
    baseCPM: 'Base CPM',
    appliedMultipliers: 'Applied multipliers',
    country: 'Country',
    season: 'Season',
    adjustedCPM: 'Adjusted CPM',
    estimatedRevenue: '💵 ESTIMATED REVENUE',
    period: 'Period',
    monthly: 'Monthly',
    yearly: 'Yearly',
    projections: '📈 PROJECTIONS',
    estViews: 'Est. Views',
    revenue: 'Revenue (min - mid - max)',
    monthlyGrowthApplied: 'Monthly growth applied',
    sponsorshipRates: '🤝 SPONSORSHIP RATES',
    range: 'Range',
    integration: 'Integration',
    dedicatedVideo: 'Dedicated video',
    shortMention: 'Short mention',
    calculationBasis: 'Calculation basis',

    // Trending Thumbnails
    filters: '🔍 FILTERS',
    category: 'Category',
    topTrendingVideos: '🔥 TOP TRENDING VIDEOS',
    published: 'Published',
    thumbnailUrl: 'Thumbnail',
    quickStats: '📊 QUICK STATS',
    uniqueChannels: 'Unique channels',
    analyzedVideosCount: 'Analyzed videos',

    // Thumbnail Previewer
    imageInfo: '🖼️ IMAGE INFORMATION',
    source: 'Source',
    customImage: 'Custom image',
    colorPalette: '🎨 COLOR PALETTE',
    dominantColor: 'Dominant Color',
    fullPalette: 'Full palette',
    textRecommendations: '📝 TEXT RECOMMENDATIONS',
    recommendedTextColor: 'Recommended text color',
    light: 'LIGHT (white)',
    dark: 'DARK (black)',
    contrastRatio: 'Contrast ratio',
    accessible: '✓ Accessible',
    improveContrast: '⚠ Improve contrast',
    optimizationTips: '💡 OPTIMIZATION TIPS',
    tip1: 'Vibrant colors capture more attention',
    tip2: 'Use maximum 3-4 words on thumbnail',
    tip3: 'Human face increases CTR by 30%',
    tip4: 'Avoid elements in corners (cropped)',
    tip5: 'Keep high resolution (1280x720 minimum)',
    tip6: 'Use high contrast between text and background',

    // Footer
    footerSupport: 'Was it helpful? Support us on Ko-fi',
  };
}

// ============================================
// BRANDING & UTILITIES
// ============================================

const CREATIX_HEADER = `
╔══════════════════════════════════════════════════════════════════╗
║                                                                  ║
║     ██████╗██████╗ ███████╗ █████╗ ████████╗██╗██╗  ██╗         ║
║    ██╔════╝██╔══██╗██╔════╝██╔══██╗╚══██╔══╝██║╚██╗██╔╝         ║
║    ██║     ██████╔╝█████╗  ███████║   ██║   ██║ ╚███╔╝          ║
║    ██║     ██╔══██╗██╔══╝  ██╔══██║   ██║   ██║ ██╔██╗          ║
║    ╚██████╗██║  ██║███████╗██║  ██║   ██║   ██║██╔╝ ██╗         ║
║     ╚═════╝╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝   ╚═╝   ╚═╝╚═╝  ╚═╝         ║
║                     YouTube Creator Tools                        ║
║                                                                  ║
╚══════════════════════════════════════════════════════════════════╝
`.trim();

function getCreatixFooter(locale: Locale): string {
  const t = getTranslations(locale);
  return `
────────────────────────────────────────────────────────────────────
🌐 https://creatix-yt.vercel.app
💜 ${t.footerSupport}: https://ko-fi.com/creatixyt
────────────────────────────────────────────────────────────────────
`.trim();
}

function createReportHeader(title: string, locale: Locale = 'es', date: Date = new Date()): string {
  const t = getTranslations(locale);
  const localeCode = locale === 'es' ? 'es-ES' : 'en-US';
  const formattedDate = date.toLocaleString(localeCode, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return `${CREATIX_HEADER}

${title.toUpperCase()}
${t.generated}: ${formattedDate}
────────────────────────────────────────────────────────────────────
`;
}

function _createSection(title: string): string {
  return `
══════════════════════════════════════════════════════════════════
                    ${title.toUpperCase()}
══════════════════════════════════════════════════════════════════
`;
}

function createSubsection(title: string): string {
  return `
${title}
────────────────────────────────────────────────────────────────────`;
}

function formatNumber(num: number): string {
  if (num >= 1_000_000_000) {
    return (num / 1_000_000_000).toFixed(2) + 'B';
  }
  if (num >= 1_000_000) {
    return (num / 1_000_000).toFixed(2) + 'M';
  }
  if (num >= 1_000) {
    return (num / 1_000).toFixed(1) + 'K';
  }
  return num.toLocaleString('es-ES');
}

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.round(seconds % 60);

  if (hours > 0) {
    return `${hours}h ${minutes}m ${secs}s`;
  } else if (minutes > 0) {
    return `${minutes}m ${secs}s`;
  }
  return `${secs}s`;
}

function formatPercentage(num: number): string {
  return num.toFixed(1) + '%';
}

function formatCurrency(num: number): string {
  return '$' + num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function padRight(str: string, length: number): string {
  return str.substring(0, length).padEnd(length);
}

function padLeft(str: string, length: number): string {
  return str.substring(0, length).padStart(length);
}

function createProgressBar(value: number, max: number = 100, width: number = 20): string {
  const percentage = Math.min(value / max, 1);
  const filled = Math.round(percentage * width);
  const empty = width - filled;
  return '█'.repeat(filled) + '░'.repeat(empty);
}

function getTrendArrow(value: number): string {
  if (value > 0) return '▲';
  if (value < 0) return '▼';
  return '─';
}

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9-_]/g, '_').substring(0, 50);
}

function downloadTxtFile(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ============================================
// CHANNEL ANALYZER EXPORT
// ============================================

export function exportChannelAnalyzerTxt(data: AnalyticsData, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  const localeCode = locale === 'es' ? 'es-ES' : 'en-US';
  const channel = data.channel;
  let report = createReportHeader(t.channelAnalysis, locale);

  // Channel Info
  report += createSubsection(t.channelInfo);
  report += `
   ${t.channel}:        ${channel.title}
   ${t.url}:          youtube.com/${channel.customUrl || `channel/${channel.id}`}
   ${t.subscribers}: ${formatNumber(channel.subscriberCount)}
   ${t.videos}:       ${formatNumber(data.totalVideos)}
   ${t.totalViews}:  ${formatNumber(data.totalViews)}
`;

  // Key Metrics
  report += createSubsection(t.keyMetrics);
  report += `
   ┌──────────────────┬──────────────────┐
   │ ${padRight(t.avgViews, 16)} │ ${padLeft(formatNumber(Math.round(data.avgViews)), 16)} │
   │ ${padRight(t.avgDuration, 16)} │ ${padLeft(formatDuration(Math.round(data.avgDuration)), 16)} │
   │ ${padRight(t.totalDuration, 16)} │ ${padLeft(formatDuration(data.totalDuration), 16)} │
   └──────────────────┴──────────────────┘
`;

  // Top 10 Videos
  const topVideos = [...data.videos]
    .sort((a, b) => b.viewCount - a.viewCount)
    .slice(0, 10);

  report += createSubsection(t.top10Videos);
  topVideos.forEach((video, index) => {
    const title = video.title.length > 55 ? video.title.substring(0, 52) + '...' : video.title;
    report += `
   ${index + 1}. ${title}
      • ${t.views}: ${formatNumber(video.viewCount)} | ${t.likes}: ${formatNumber(video.likeCount)} | ${t.date}: ${new Date(video.publishedAt).toLocaleDateString(localeCode)}
      • URL: https://youtu.be/${video.id}
`;
  });

  // Monthly Performance
  const monthlyEntries = Object.entries(data.monthlyStats)
    .sort(([a], [b]) => b.localeCompare(a))
    .slice(0, 12);

  if (monthlyEntries.length > 0) {
    report += createSubsection(t.monthlyPerformance);
    report += `
   ${t.month}          │ ${t.videos} │ ${t.views}    │ ${t.average}
   ─────────────┼────────┼───────────┼───────────`;

    monthlyEntries.forEach(([month, stats]) => {
      report += `
   ${padRight(month, 12)} │ ${padLeft(stats.count.toString(), 6)} │ ${padLeft(formatNumber(stats.totalViews), 9)} │ ${padLeft(formatNumber(Math.round(stats.avgViews)), 9)}`;
    });
    report += '\n';
  }

  // Yearly Performance
  const yearlyEntries = Object.entries(data.yearlyStats)
    .sort(([a], [b]) => b.localeCompare(a));

  if (yearlyEntries.length > 0) {
    report += createSubsection(t.yearlyPerformance);
    report += `
   ${t.year}   │ ${t.videos} │ ${t.views}     │ ${t.average}
   ──────┼────────┼────────────┼────────────`;

    yearlyEntries.forEach(([year, stats]) => {
      report += `
   ${year}  │ ${padLeft(stats.count.toString(), 6)} │ ${padLeft(formatNumber(stats.totalViews), 10)} │ ${padLeft(formatNumber(Math.round(stats.avgViews)), 10)}`;
    });
    report += '\n';
  }

  // Calculate additional insights
  const totalLikes = data.videos.reduce((sum, v) => sum + v.likeCount, 0);
  const totalComments = data.videos.reduce((sum, v) => sum + v.commentCount, 0);
  const engagementRate = data.totalViews > 0 ? ((totalLikes + totalComments) / data.totalViews) * 100 : 0;

  const shorts = data.videos.filter(v => v.durationSeconds < 60);
  const regular = data.videos.filter(v => v.durationSeconds >= 60 && v.durationSeconds < 1200);
  const longForm = data.videos.filter(v => v.durationSeconds >= 1200);

  report += createSubsection(t.insights);
  report += `
   • ${t.engagementRate}: ${formatPercentage(engagementRate)}
   • ${t.totalLikes}: ${formatNumber(totalLikes)}
   • ${t.totalComments}: ${formatNumber(totalComments)}

   ${t.formatDistribution}:
   • ${t.shorts}:     ${shorts.length} videos (${formatPercentage((shorts.length / data.videos.length) * 100)})
   • ${t.regular}:  ${regular.length} videos (${formatPercentage((regular.length / data.videos.length) * 100)})
   • ${t.longForm}: ${longForm.length} videos (${formatPercentage((longForm.length / data.videos.length) * 100)})
`;

  report += '\n' + getCreatixFooter(locale);

  const filename = `${sanitizeFilename(channel.title)}_report_${new Date().toISOString().split('T')[0]}.txt`;
  downloadTxtFile(report, filename);
}

// ============================================
// TITLE GENERATOR EXPORT
// ============================================

export function exportTitleGeneratorTxt(
  analysis: ExtendedTitleAnalysis,
  templates: TitleTemplate[],
  locale: Locale = 'es'
): void {
  const t = getTranslations(locale);
  let report = createReportHeader(t.titleAnalysis, locale);

  report += createSubsection('📺 CANAL');
  report += `
   Canal: ${analysis.channelTitle}
   Videos analizados: ${analysis.totalVideosAnalyzed}
`;

  report += createSubsection('📏 LONGITUD DE TÍTULOS');
  report += `
   Promedio actual:    ${analysis.avgTitleLength} caracteres
   Rango óptimo:       ${analysis.optimalTitleLength.min}-${analysis.optimalTitleLength.max} caracteres

   Distribución:`;

  analysis.lengthDistribution.forEach(bucket => {
    const bar = createProgressBar(bucket.percentage, 100, 10);
    const optimal = bucket.min >= 31 && bucket.max <= 60 ? ' ⭐ ÓPTIMO' : '';
    report += `
   ${padRight(bucket.range + ' chars', 12)} ${bar} ${padLeft(formatPercentage(bucket.percentage), 5)} │ Vistas prom: ${formatNumber(bucket.avgViews)}${optimal}`;
  });

  report += createSubsection('\n🎯 PATRONES DE ÉXITO');
  report += `
   Patrón          │ Uso    │ Vistas Prom │ Multiplicador
   ────────────────┼────────┼─────────────┼──────────────
   Números         │ ${padLeft(formatPercentage(analysis.titlesWithNumbers.percentage), 6)} │ ${padLeft(formatNumber(analysis.titlesWithNumbers.avgViews), 11)} │ ${analysis.titlesWithNumbers.performanceMultiplier.toFixed(2)}x ${getTrendArrow(analysis.titlesWithNumbers.performanceMultiplier - 1)}
   Preguntas       │ ${padLeft(formatPercentage(analysis.titlesWithQuestions.percentage), 6)} │ ${padLeft(formatNumber(analysis.titlesWithQuestions.avgViews), 11)} │ ${analysis.titlesWithQuestions.performanceMultiplier.toFixed(2)}x ${getTrendArrow(analysis.titlesWithQuestions.performanceMultiplier - 1)}
   Emojis          │ ${padLeft(formatPercentage(analysis.titlesWithEmojis.percentage), 6)} │ ${padLeft(formatNumber(analysis.titlesWithEmojis.avgViews), 11)} │ ${analysis.titlesWithEmojis.performanceMultiplier.toFixed(2)}x ${getTrendArrow(analysis.titlesWithEmojis.performanceMultiplier - 1)}
   Dos puntos      │ ${padLeft(formatPercentage(analysis.titlesWithColons.percentage), 6)} │ ${padLeft(formatNumber(analysis.titlesWithColons.avgViews), 11)} │ ${analysis.titlesWithColons.performanceMultiplier.toFixed(2)}x ${getTrendArrow(analysis.titlesWithColons.performanceMultiplier - 1)}
   Corchetes       │ ${padLeft(formatPercentage(analysis.titlesWithBrackets.percentage), 6)} │ ${padLeft(formatNumber(analysis.titlesWithBrackets.avgViews), 11)} │ ${analysis.titlesWithBrackets.performanceMultiplier.toFixed(2)}x ${getTrendArrow(analysis.titlesWithBrackets.performanceMultiplier - 1)}
`;

  if (analysis.powerWords.length > 0) {
    report += createSubsection('💪 POWER WORDS MÁS EFECTIVAS');
    analysis.powerWords.slice(0, 10).forEach((pw, index) => {
      report += `
   ${index + 1}. "${pw.word}" (${pw.category})
      Uso: ${pw.count} videos │ Vistas prom: ${formatNumber(pw.avgViews)} │ Mult: ${pw.performanceMultiplier.toFixed(2)}x`;
    });
  }

  if (analysis.topPerformingTitles.length > 0) {
    report += createSubsection('\n🏆 TÍTULOS MÁS EXITOSOS');
    analysis.topPerformingTitles.slice(0, 5).forEach((title, index) => {
      report += `
   ${index + 1}. "${title.title}"
      Vistas: ${formatNumber(title.viewCount)} │ Fecha: ${new Date(title.publishedAt).toLocaleDateString('es-ES')}`;
    });
  }

  if (templates.length > 0) {
    report += createSubsection('\n📝 PLANTILLAS RECOMENDADAS');
    templates.slice(0, 5).forEach((template) => {
      const confidenceEmoji = template.confidence === 'high' ? '🟢' : template.confidence === 'medium' ? '🟡' : '🔴';
      report += `
   ┌─────────────────────────────────────────────────────────┐
   │ "${template.template}"
   │ Ejemplo: "${template.examples[0] || 'N/A'}"
   │ Confianza: ${confidenceEmoji} ${template.confidence.toUpperCase()} │ Vistas prom: ${formatNumber(template.avgViews)}
   └─────────────────────────────────────────────────────────┘`;
    });
  }

  report += '\n\n' + getCreatixFooter(locale);

  const filename = `${sanitizeFilename(analysis.channelTitle)}_titles_${new Date().toISOString().split('T')[0]}.txt`;
  downloadTxtFile(report, filename);
}

// ============================================
// DESCRIPTION ANALYZER EXPORT
// ============================================

export function exportDescriptionAnalyzerSingleTxt(result: SingleDescriptionResult, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  let report = createReportHeader(t.descriptionSEOAnalysis, locale);

  report += createSubsection('📺 INFORMACIÓN DEL VIDEO');
  report += `
   Título:  ${result.title}
   Canal:   ${result.channelTitle}
   Fecha:   ${new Date(result.publishedAt).toLocaleDateString('es-ES')}
   Vistas:  ${formatNumber(result.viewCount)}
`;

  report += createSubsection('📊 PUNTUACIÓN SEO');
  const scoreBar = createProgressBar(result.seoScore.overall, 100, 30);
  report += `
   Score General: ${result.seoScore.overall}/100
   ${scoreBar}
`;

  report += createSubsection('📈 DESGLOSE DE COMPONENTES');
  const breakdown = result.seoScore.breakdown;
  report += `
   Componente      │ Score │ Máx │ Estado
   ────────────────┼───────┼─────┼────────
   Longitud        │ ${padLeft(breakdown.length.score.toString(), 5)} │ ${padLeft(breakdown.length.maxScore.toString(), 3)} │ ${breakdown.length.score >= breakdown.length.maxScore * 0.7 ? '✓ Bien' : '⚠ Mejorar'}
   Keywords        │ ${padLeft(breakdown.keywords.score.toString(), 5)} │ ${padLeft(breakdown.keywords.maxScore.toString(), 3)} │ ${breakdown.keywords.score >= breakdown.keywords.maxScore * 0.7 ? '✓ Bien' : '⚠ Mejorar'}
   Links           │ ${padLeft(breakdown.links.score.toString(), 5)} │ ${padLeft(breakdown.links.maxScore.toString(), 3)} │ ${breakdown.links.score >= breakdown.links.maxScore * 0.7 ? '✓ Bien' : '⚠ Mejorar'}
   Hashtags        │ ${padLeft(breakdown.hashtags.score.toString(), 5)} │ ${padLeft(breakdown.hashtags.maxScore.toString(), 3)} │ ${breakdown.hashtags.score >= breakdown.hashtags.maxScore * 0.7 ? '✓ Bien' : '⚠ Mejorar'}
   Timestamps      │ ${padLeft(breakdown.timestamps.score.toString(), 5)} │ ${padLeft(breakdown.timestamps.maxScore.toString(), 3)} │ ${breakdown.timestamps.score >= breakdown.timestamps.maxScore * 0.7 ? '✓ Bien' : '⚠ Mejorar'}
   Call to Action  │ ${padLeft(breakdown.cta.score.toString(), 5)} │ ${padLeft(breakdown.cta.maxScore.toString(), 3)} │ ${breakdown.cta.score >= breakdown.cta.maxScore * 0.7 ? '✓ Bien' : '⚠ Mejorar'}
`;

  if (result.keywords.length > 0) {
    report += createSubsection('🔑 KEYWORDS DETECTADAS');
    result.keywords.slice(0, 15).forEach((kw, index) => {
      report += `
   ${padLeft((index + 1).toString(), 2)}. ${padRight(kw.word, 20)} │ ${kw.count} usos │ Relevancia: ${formatPercentage(kw.relevance * 100)}`;
    });
  }

  report += createSubsection('\n📖 LEGIBILIDAD');
  report += `
   Flesch-Kincaid Score: ${result.readability.fleschKincaid.toFixed(1)}
   Nivel de grado:       ${result.readability.gradeLevel}
   Tiempo de lectura:    ${result.readability.readingTime}
   Dificultad:           ${result.readability.difficulty === 'easy' ? '🟢 Fácil' : result.readability.difficulty === 'medium' ? '🟡 Media' : '🔴 Difícil'}
   Palabras:             ${result.wordCount}
`;

  report += '\n' + getCreatixFooter(locale);

  const filename = `descripcion_${result.videoId}_${new Date().toISOString().split('T')[0]}.txt`;
  downloadTxtFile(report, filename);
}

export function exportDescriptionAnalyzerChannelTxt(result: ChannelDescriptionAnalysis, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  let report = createReportHeader(t.channelDescriptionsAnalysis, locale);

  report += createSubsection('📺 CANAL');
  report += `
   Canal: ${result.channelTitle}
   Videos analizados: ${result.totalVideosAnalyzed}
`;

  report += createSubsection('📊 RESUMEN GENERAL');
  const scoreBar = createProgressBar(result.avgSEOScore, 100, 30);
  report += `
   Score SEO Promedio:     ${result.avgSEOScore.toFixed(1)}/100
   ${scoreBar}

   Longitud Promedio:      ${formatNumber(result.avgDescriptionLength)} caracteres
   Palabras Promedio:      ${result.avgWordCount.toFixed(0)}
`;

  report += createSubsection('📈 PATRONES DE OPTIMIZACIÓN');
  report += `
   Patrón          │ Uso    │ Vistas Prom │ Multiplicador
   ────────────────┼────────┼─────────────┼──────────────
   Con Links       │ ${padLeft(formatPercentage(result.descriptionsWithLinks.percentage), 6)} │ ${padLeft(formatNumber(result.descriptionsWithLinks.avgViews), 11)} │ ${result.descriptionsWithLinks.performanceMultiplier.toFixed(2)}x
   Con Timestamps  │ ${padLeft(formatPercentage(result.descriptionsWithTimestamps.percentage), 6)} │ ${padLeft(formatNumber(result.descriptionsWithTimestamps.avgViews), 11)} │ ${result.descriptionsWithTimestamps.performanceMultiplier.toFixed(2)}x
   Con Hashtags    │ ${padLeft(formatPercentage(result.descriptionsWithHashtags.percentage), 6)} │ ${padLeft(formatNumber(result.descriptionsWithHashtags.avgViews), 11)} │ ${result.descriptionsWithHashtags.performanceMultiplier.toFixed(2)}x
   Con CTA         │ ${padLeft(formatPercentage(result.descriptionsWithCTA.percentage), 6)} │ ${padLeft(formatNumber(result.descriptionsWithCTA.avgViews), 11)} │ ${result.descriptionsWithCTA.performanceMultiplier.toFixed(2)}x
`;

  if (result.commonKeywords.length > 0) {
    report += createSubsection('🔑 KEYWORDS MÁS USADAS');
    result.commonKeywords.slice(0, 10).forEach((kw, index) => {
      report += `
   ${padLeft((index + 1).toString(), 2)}. ${padRight(kw.keyword, 18)} │ ${padLeft(kw.count.toString(), 4)} usos │ ${formatNumber(kw.avgViews)} vistas prom`;
    });
  }

  if (result.ctaPatterns.length > 0) {
    report += createSubsection('\n📢 PATRONES DE CTA');
    report += `
   Tipo         │ Frase                        │ Uso  │ Vistas Prom
   ─────────────┼──────────────────────────────┼──────┼────────────`;
    result.ctaPatterns.slice(0, 8).forEach(cta => {
      const phrase = cta.phrase.length > 28 ? cta.phrase.substring(0, 25) + '...' : cta.phrase;
      report += `
   ${padRight(cta.type, 12)} │ ${padRight(phrase, 28)} │ ${padLeft(cta.count.toString(), 4)} │ ${formatNumber(cta.avgViews)}`;
    });
  }

  if (result.linkPatterns.length > 0) {
    report += createSubsection('\n🔗 USO DE ENLACES');
    result.linkPatterns.forEach(lp => {
      const bar = createProgressBar(lp.percentage, 100, 10);
      report += `
   ${padRight(lp.type, 12)} ${bar} ${formatPercentage(lp.percentage)}`;
    });
  }

  if (result.topPerformingDescriptions.length > 0) {
    report += createSubsection('\n🏆 MEJORES DESCRIPCIONES');
    result.topPerformingDescriptions.slice(0, 3).forEach((desc, index) => {
      report += `
   ${index + 1}. "${desc.title}"
      Score: ${desc.seoScore}/100 │ Vistas: ${formatNumber(desc.viewCount)}
      ✓ Buenas prácticas aplicadas`;
    });
  }

  if (result.worstPerformingDescriptions.length > 0) {
    report += createSubsection('\n⚠️ DESCRIPCIONES A MEJORAR');
    result.worstPerformingDescriptions.slice(0, 3).forEach((desc, index) => {
      report += `
   ${index + 1}. "${desc.title}"
      Score: ${desc.seoScore}/100 │ Vistas: ${formatNumber(desc.viewCount)}
      ✗ Necesita optimización`;
    });
  }

  report += '\n\n' + getCreatixFooter(locale);

  const filename = `${sanitizeFilename(result.channelTitle)}_descripciones_${new Date().toISOString().split('T')[0]}.txt`;
  downloadTxtFile(report, filename);
}

// ============================================
// CHANNEL COMPARE EXPORT
// ============================================

export function exportChannelCompareTxt(
  channels: (BasicChannelData | EnhancedChannelData)[],
  locale: Locale = 'es'
): void {
  const t = getTranslations(locale);
  let report = createReportHeader(t.channelComparison, locale);

  report += createSubsection('📊 CANALES COMPARADOS');
  channels.forEach((ch, index) => {
    report += `
   Canal ${String.fromCharCode(65 + index)}: ${ch.title}`;
  });
  report += '\n';

  report += createSubsection('📈 TABLA COMPARATIVA');

  // Header
  let header = '   Métrica            ';
  channels.forEach((ch, index) => {
    header += `│ ${padRight(`[${String.fromCharCode(65 + index)}] ${ch.title}`.substring(0, 15), 15)} `;
  });
  header += '│ 🏆';

  report += `
${header}
   ──────────────────────${channels.map(() => '┼─────────────────').join('')}┼────`;

  // Subscribers
  const maxSubs = Math.max(...channels.map(c => c.subscriberCount));
  let subsRow = '   Suscriptores       ';
  channels.forEach(ch => {
    subsRow += `│ ${padLeft(formatNumber(ch.subscriberCount), 15)} `;
  });
  const subsWinner = channels.findIndex(c => c.subscriberCount === maxSubs);
  subsRow += `│ ${String.fromCharCode(65 + subsWinner)}`;
  report += `\n${subsRow}`;

  // Videos
  const maxVideos = Math.max(...channels.map(c => c.videoCount));
  let videosRow = '   Videos totales     ';
  channels.forEach(ch => {
    videosRow += `│ ${padLeft(formatNumber(ch.videoCount), 15)} `;
  });
  const videosWinner = channels.findIndex(c => c.videoCount === maxVideos);
  videosRow += `│ ${String.fromCharCode(65 + videosWinner)}`;
  report += `\n${videosRow}`;

  // Views
  const maxViews = Math.max(...channels.map(c => c.viewCount));
  let viewsRow = '   Vistas totales     ';
  channels.forEach(ch => {
    viewsRow += `│ ${padLeft(formatNumber(ch.viewCount), 15)} `;
  });
  const viewsWinner = channels.findIndex(c => c.viewCount === maxViews);
  viewsRow += `│ ${String.fromCharCode(65 + viewsWinner)}`;
  report += `\n${viewsRow}`;

  // Enhanced metrics if available
  const enhanced = channels.filter((ch): ch is EnhancedChannelData => 'avgViewsPerVideo' in ch);
  if (enhanced.length === channels.length) {
    // Avg views per video
    const maxAvgViews = Math.max(...enhanced.map(c => c.avgViewsPerVideo));
    let avgViewsRow = '   Vistas promedio    ';
    enhanced.forEach(ch => {
      avgViewsRow += `│ ${padLeft(formatNumber(ch.avgViewsPerVideo), 15)} `;
    });
    const avgViewsWinner = enhanced.findIndex(c => c.avgViewsPerVideo === maxAvgViews);
    avgViewsRow += `│ ${String.fromCharCode(65 + avgViewsWinner)}`;
    report += `\n${avgViewsRow}`;

    // Engagement Rate
    const maxEngagement = Math.max(...enhanced.map(c => c.engagementRate));
    let engagementRow = '   Engagement Rate    ';
    enhanced.forEach(ch => {
      engagementRow += `│ ${padLeft(formatPercentage(ch.engagementRate), 15)} `;
    });
    const engagementWinner = enhanced.findIndex(c => c.engagementRate === maxEngagement);
    engagementRow += `│ ${String.fromCharCode(65 + engagementWinner)}`;
    report += `\n${engagementRow}`;

    // Upload Frequency
    const maxFreq = Math.max(...enhanced.map(c => c.uploadFrequency));
    let freqRow = '   Videos/mes         ';
    enhanced.forEach(ch => {
      freqRow += `│ ${padLeft(ch.uploadFrequency.toFixed(1), 15)} `;
    });
    const freqWinner = enhanced.findIndex(c => c.uploadFrequency === maxFreq);
    freqRow += `│ ${String.fromCharCode(65 + freqWinner)}`;
    report += `\n${freqRow}`;
  }

  report += '\n';

  // Summary
  report += createSubsection('🏆 RESUMEN');
  const metrics = ['Suscriptores', 'Videos', 'Vistas'];
  const winners = [subsWinner, videosWinner, viewsWinner];

  const winCount: Record<number, string[]> = {};
  winners.forEach((w, i) => {
    if (!winCount[w]) winCount[w] = [];
    winCount[w].push(metrics[i]);
  });

  Object.entries(winCount).forEach(([index, wins]) => {
    const ch = channels[parseInt(index)];
    report += `
   ${ch.title} gana en: ${wins.join(', ')}`;
  });

  report += '\n\n' + getCreatixFooter(locale);

  const filename = `comparacion_canales_${new Date().toISOString().split('T')[0]}.txt`;
  downloadTxtFile(report, filename);
}

// ============================================
// TAGS EXTRACTOR EXPORT
// ============================================

export function exportTagsSingleTxt(result: SingleVideoTagsResult, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  let report = createReportHeader(t.tagsAnalysis, locale);

  report += createSubsection('📺 INFORMACIÓN DEL VIDEO');
  report += `
   Título:  ${result.title}
   Canal:   ${result.channelTitle}
   Fecha:   ${new Date(result.publishedAt).toLocaleDateString('es-ES')}
   Vistas:  ${formatNumber(result.viewCount)}

   Total de Tags: ${result.tagCount}
`;

  if (result.tags.length > 0) {
    report += createSubsection('🏷️ LISTA DE TAGS');
    result.tags.forEach((tag, index) => {
      report += `
   ${padLeft((index + 1).toString(), 3)}. ${tag}`;
    });
  } else {
    report += `
   ⚠️ Este video no tiene tags configurados.
`;
  }

  report += '\n\n' + getCreatixFooter(locale);

  const filename = `tags_${result.videoId}_${new Date().toISOString().split('T')[0]}.txt`;
  downloadTxtFile(report, filename);
}

export function exportTagsChannelTxt(result: ExtendedTagAnalysis, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  let report = createReportHeader(t.tagsAnalysis, locale);

  report += createSubsection('📺 CANAL');
  report += `
   Canal: ${result.channelTitle}
   Videos analizados: ${result.totalVideosAnalyzed}
`;

  report += createSubsection('📊 RESUMEN');
  report += `
   Tags únicos encontrados:    ${formatNumber(result.totalUniqueTags)}
   Promedio tags por video:    ${result.avgTagsPerVideo.toFixed(1)}
   Videos con tags:            ${result.videosWithTags} (${formatPercentage((result.videosWithTags / result.totalVideosAnalyzed) * 100)})
   Videos sin tags:            ${result.videosWithoutTags} (${formatPercentage((result.videosWithoutTags / result.totalVideosAnalyzed) * 100)})
`;

  if (result.topTags.length > 0) {
    report += createSubsection('🏆 TOP 20 TAGS MÁS USADOS');
    report += `
   #  │ Tag                  │ Uso  │ Vistas Prom │ % Videos
   ───┼──────────────────────┼──────┼─────────────┼──────────`;
    result.topTags.slice(0, 20).forEach((tag, index) => {
      report += `
   ${padLeft((index + 1).toString(), 2)} │ ${padRight(tag.tag.substring(0, 20), 20)} │ ${padLeft(tag.count.toString(), 4)} │ ${padLeft(formatNumber(tag.avgViews), 11)} │ ${formatPercentage(tag.percentage)}`;
    });
  }

  if (result.tagEffectiveness.length > 0) {
    report += createSubsection('\n💎 TAGS MÁS EFECTIVOS (por vistas/uso)');
    result.tagEffectiveness.slice(0, 10).forEach((tag, index) => {
      report += `
   ${index + 1}. "${tag.tag}" → ${formatNumber(tag.viewsPerUse)} vistas promedio por uso`;
    });
  }

  // Distribution insight
  const avgTags = result.avgTagsPerVideo;
  let recommendation = '';
  if (avgTags < 5) {
    recommendation = '⚠️ Recomendación: Agrega más tags (6-15 es el rango óptimo)';
  } else if (avgTags > 20) {
    recommendation = '⚠️ Recomendación: Reduce la cantidad de tags, enfócate en los más relevantes';
  } else {
    recommendation = '✓ Tu promedio de tags está en un buen rango';
  }

  report += createSubsection('\n💡 RECOMENDACIONES');
  report += `
   ${recommendation}

   Tips:
   • Mantén entre 6-15 tags por video
   • Incluye tags de marca y de tema
   • Usa variaciones: singular y plural
   • Evita tags irrelevantes (penalización)
`;

  report += '\n' + getCreatixFooter(locale);

  const filename = `${sanitizeFilename(result.channelTitle)}_tags_${new Date().toISOString().split('T')[0]}.txt`;
  downloadTxtFile(report, filename);
}

// ============================================
// COMMENTS ANALYZER EXPORT
// ============================================

export function exportCommentsAnalyzerTxt(
  result: EnhancedAnalysisResult,
  videoTitle?: string,
  locale: Locale = 'es'
): void {
  const t = getTranslations(locale);
  let report = createReportHeader(t.commentsAnalysis, locale);

  const modeLabel = result.mode === 'video' ? 'VIDEO' : 'CANAL';
  report += createSubsection(`📺 ${modeLabel}`);
  if (videoTitle) {
    report += `
   Título: ${videoTitle}`;
  }
  report += `
   Comentarios analizados: ${formatNumber(result.totalComments)}
   Fecha de análisis: ${new Date(result.analyzedAt).toLocaleDateString('es-ES')}
`;

  report += createSubsection('💭 ANÁLISIS DE SENTIMIENTO');
  const sentimentEmoji = result.overallSentiment === 'positive' ? '🟢' : result.overallSentiment === 'negative' ? '🔴' : '🟡';
  report += `
   Sentimiento General: ${sentimentEmoji} ${result.overallSentiment.toUpperCase()}
   Score Promedio: ${result.averageSentimentScore.toFixed(2)} (-1 a +1)

   Distribución:
   Positivo   ${createProgressBar(result.sentimentPercentages.positive, 100, 20)} ${formatPercentage(result.sentimentPercentages.positive)} (${result.sentimentBreakdown.positive})
   Neutral    ${createProgressBar(result.sentimentPercentages.neutral, 100, 20)} ${formatPercentage(result.sentimentPercentages.neutral)} (${result.sentimentBreakdown.neutral})
   Negativo   ${createProgressBar(result.sentimentPercentages.negative, 100, 20)} ${formatPercentage(result.sentimentPercentages.negative)} (${result.sentimentBreakdown.negative})
`;

  if (result.topPositiveComments.length > 0) {
    report += createSubsection('🟢 COMENTARIOS MÁS POSITIVOS');
    result.topPositiveComments.slice(0, 3).forEach((c) => {
      const text = c.comment.text.length > 100 ? c.comment.text.substring(0, 97) + '...' : c.comment.text;
      report += `
   "${text}"
   — @${c.comment.authorDisplayName} │ ❤️ ${c.comment.likeCount} likes │ Score: +${c.comparative.toFixed(2)}
`;
    });
  }

  if (result.topNegativeComments.length > 0) {
    report += createSubsection('🔴 COMENTARIOS MÁS NEGATIVOS');
    result.topNegativeComments.slice(0, 3).forEach((c) => {
      const text = c.comment.text.length > 100 ? c.comment.text.substring(0, 97) + '...' : c.comment.text;
      report += `
   "${text}"
   — @${c.comment.authorDisplayName} │ ❤️ ${c.comment.likeCount} likes │ Score: ${c.comparative.toFixed(2)}
`;
    });
  }

  report += createSubsection('📊 MÉTRICAS DE ENGAGEMENT');
  report += `
   Likes promedio por comentario:      ${result.engagementMetrics.avgLikesPerComment.toFixed(1)}
   Respuestas promedio por comentario: ${result.engagementMetrics.avgRepliesPerComment.toFixed(1)}
   Total de likes:                     ${formatNumber(result.engagementMetrics.totalLikes)}
   Total de respuestas:                ${formatNumber(result.engagementMetrics.totalReplies)}
`;

  if (result.topFans.length > 0) {
    report += createSubsection('⭐ TOP FANS');
    result.topFans.slice(0, 5).forEach((fan, index) => {
      const sentimentEmoji = fan.avgSentiment > 0.1 ? '🟢' : fan.avgSentiment < -0.1 ? '🔴' : '🟡';
      report += `
   ${index + 1}. @${fan.authorDisplayName}
      ${fan.commentCount} comentarios │ ${fan.totalLikes} likes recibidos │ ${sentimentEmoji} Sent: ${fan.avgSentiment > 0 ? '+' : ''}${fan.avgSentiment.toFixed(2)}`;
    });
  }

  if (result.topKeywords.length > 0) {
    report += createSubsection('\n🔑 PALABRAS CLAVE');
    const positive = result.topKeywords.filter(k => k.sentiment === 'positive').slice(0, 5);
    const negative = result.topKeywords.filter(k => k.sentiment === 'negative').slice(0, 5);
    const neutral = result.topKeywords.filter(k => k.sentiment === 'neutral').slice(0, 5);

    if (positive.length > 0) {
      report += `
   Positivas: ${positive.map(k => k.word).join(', ')}`;
    }
    if (negative.length > 0) {
      report += `
   Negativas: ${negative.map(k => k.word).join(', ')}`;
    }
    if (neutral.length > 0) {
      report += `
   Neutras: ${neutral.map(k => k.word).join(', ')}`;
    }
  }

  // VIP Features
  if (result.emojiAnalysis) {
    report += createSubsection('\n😀 ANÁLISIS DE EMOJIS');
    report += `
   Total emojis: ${result.emojiAnalysis.totalEmojis}
   Emojis únicos: ${result.emojiAnalysis.uniqueEmojis}

   Top emojis:`;
    result.emojiAnalysis.topEmojis.slice(0, 10).forEach(e => {
      const sentLabel = e.sentiment === 'positive' ? '🟢' : e.sentiment === 'negative' ? '🔴' : '🟡';
      report += ` ${e.emoji}(${e.count})${sentLabel}`;
    });
  }

  if (result.questions && result.questions.length > 0) {
    report += createSubsection('\n❓ PREGUNTAS DETECTADAS');
    result.questions.slice(0, 5).forEach((q) => {
      const replyStatus = q.hasCreatorReply ? '✅ Respondida' : '❗ Sin respuesta';
      const text = q.questionText.length > 80 ? q.questionText.substring(0, 77) + '...' : q.questionText;
      report += `
   "${text}"
   — @${q.comment.authorDisplayName} │ ${replyStatus}`;
    });
  }

  if (result.actionItems) {
    report += createSubsection('\n🎯 CENTRO DE ACCIÓN');
    if (result.actionItems.unansweredQuestions.length > 0) {
      report += `
   ⚠ ${result.actionItems.unansweredQuestions.length} preguntas sin responder de fans activos`;
    }
    if (result.actionItems.negativeFeedback.length > 0) {
      report += `
   ⚠ ${result.actionItems.negativeFeedback.length} comentarios negativos requieren atención`;
    }
    if (result.actionItems.topFansToEngage.length > 0) {
      report += `
   ✓ ${result.actionItems.topFansToEngage.length} top fans para agradecer`;
    }
  }

  report += '\n\n' + getCreatixFooter(locale);

  const filename = `comentarios_${result.mode}_${new Date().toISOString().split('T')[0]}.txt`;
  downloadTxtFile(report, filename);
}

// ============================================
// ADS ANALYZER EXPORT
// ============================================

export function exportAdsROITxt(result: ROIEstimatorResult, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  let report = createReportHeader(t.roiEstimator, locale);

  report += createSubsection('💰 CONFIGURACIÓN');
  report += `
   Presupuesto:    ${formatCurrency(result.budget)}
   Objetivo:       ${result.objective === 'audience_growth' ? 'Crecimiento de audiencia' : result.objective === 'video_views' ? 'Vistas de video' : 'Tráfico web'}
   Nicho:          ${result.niche}
   Región:         ${result.region}
`;

  report += createSubsection('📊 RESULTADOS ESTIMADOS');
  report += `
   ┌─────────────────┬──────────┬──────────┬──────────┐
   │ Métrica         │ Mínimo   │ Medio    │ Máximo   │
   ├─────────────────┼──────────┼──────────┼──────────┤
   │ Vistas          │ ${padLeft(formatNumber(result.estimatedViews.min), 8)} │ ${padLeft(formatNumber(result.estimatedViews.mid), 8)} │ ${padLeft(formatNumber(result.estimatedViews.max), 8)} │`;

  if (result.estimatedSubscribers) {
    report += `
   │ Suscriptores    │ ${padLeft(formatNumber(result.estimatedSubscribers.min), 8)} │ ${padLeft(formatNumber(result.estimatedSubscribers.mid), 8)} │ ${padLeft(formatNumber(result.estimatedSubscribers.max), 8)} │`;
  }

  if (result.estimatedClicks) {
    report += `
   │ Clicks          │ ${padLeft(formatNumber(result.estimatedClicks.min), 8)} │ ${padLeft(formatNumber(result.estimatedClicks.mid), 8)} │ ${padLeft(formatNumber(result.estimatedClicks.max), 8)} │`;
  }

  report += `
   │ Costo/${result.resultType.substring(0, 4)}     │ ${padLeft(formatCurrency(result.costPerResult.min), 8)} │ ${padLeft(formatCurrency(result.costPerResult.mid), 8)} │ ${padLeft(formatCurrency(result.costPerResult.max), 8)} │
   └─────────────────┴──────────┴──────────┴──────────┘

   ROI Estimado: ${result.estimatedROIPercentage}%
`;

  if (result.recommendations.length > 0) {
    report += createSubsection('📌 RECOMENDACIONES');
    result.recommendations.forEach((rec, index) => {
      report += `
   ${index + 1}. ${rec}`;
    });
  }

  report += '\n\n' + getCreatixFooter(locale);

  const filename = `roi_estimacion_${new Date().toISOString().split('T')[0]}.txt`;
  downloadTxtFile(report, filename);
}

export function exportVideoSelectorTxt(result: VideoSelectorResult, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  let report = createReportHeader(t.videoSelector, locale);

  report += createSubsection('📺 CANAL');
  report += `
   Canal: ${result.channelTitle}
   Videos analizados: ${result.totalVideosAnalyzed}
`;

  report += createSubsection('🏆 TOP 5 VIDEOS PARA PROMOCIONAR');
  result.rankedVideos.slice(0, 5).forEach((v, index) => {
    const tierEmoji = v.promotionTier === 'excellent' ? '⭐' : v.promotionTier === 'good' ? '🟢' : v.promotionTier === 'moderate' ? '🟡' : '🔴';
    report += `
   #${index + 1} │ Score: ${v.overallScore}/100 │ ${tierEmoji} ${v.promotionTier.toUpperCase()}
   ────────────────────────────────────────────────────────────
   "${v.video.title}"

   Desglose:
   Engagement    ${createProgressBar(v.scores.engagementRate, 100, 20)} ${v.scores.engagementRate}
   Velocidad     ${createProgressBar(v.scores.viewVelocity, 100, 20)} ${v.scores.viewVelocity}
   Relevancia    ${createProgressBar(v.scores.topicRelevance, 100, 20)} ${v.scores.topicRelevance}
   Thumbnail     ${createProgressBar(v.scores.thumbnailQuality, 100, 20)} ${v.scores.thumbnailQuality}
   Duración      ${createProgressBar(v.scores.contentLength, 100, 20)} ${v.scores.contentLength}
   Recencia      ${createProgressBar(v.scores.recency, 100, 20)} ${v.scores.recency}
`;
    if (v.recommendationReasons.length > 0) {
      report += `
   ✓ ${v.recommendationReasons.join('\n   ✓ ')}`;
    }
    if (v.warnings.length > 0) {
      report += `
   ⚠ ${v.warnings.join('\n   ⚠ ')}`;
    }
    report += '\n';
  });

  report += createSubsection('💡 INSIGHTS');
  report += `
   Mejor formato: ${result.insights.bestFormat}
   Engagement promedio: ${formatPercentage(result.insights.avgEngagementRate)}`;
  if (result.insights.optimalPublishDay) {
    report += `
   Mejor día: ${result.insights.optimalPublishDay}`;
  }
  if (result.insights.optimalPublishHour !== null) {
    report += `
   Mejor hora: ${result.insights.optimalPublishHour}:00`;
  }

  report += '\n\n' + getCreatixFooter(locale);

  const filename = `${sanitizeFilename(result.channelTitle)}_videos_promocion_${new Date().toISOString().split('T')[0]}.txt`;
  downloadTxtFile(report, filename);
}

export function exportAdsDetectorTxt(result: AdsDetectorResult, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  let report = createReportHeader(t.adsDetector, locale);

  report += createSubsection('📺 CANAL');
  report += `
   Canal: ${result.channelTitle}
   Suscriptores: ${formatNumber(result.subscriberCount)}
   Videos analizados: ${result.totalVideosAnalyzed}
`;

  const assessmentEmoji = result.overallAssessment === 'likely_organic' ? '🟢' : result.overallAssessment === 'likely_promoted' ? '🔴' : '🟡';
  report += createSubsection('📊 EVALUACIÓN GENERAL');
  report += `
   ${assessmentEmoji} ${result.overallAssessment.replace(/_/g, ' ').toUpperCase()}

   ${result.summary}
`;

  report += createSubsection('📈 MÉTRICAS DEL CANAL');
  report += `
   Engagement promedio:       ${formatPercentage(result.channelMetrics.avgEngagementRate)}
   Ratio likes/vistas:        ${formatPercentage(result.channelMetrics.avgLikeToViewRatio)}
   Ratio comments/vistas:     ${formatPercentage(result.channelMetrics.avgCommentToViewRatio)}
   Ratio vistas/subs:         ${result.channelMetrics.viewsToSubsRatio.toFixed(2)}
   Vistas promedio por video: ${formatNumber(result.channelMetrics.avgViewsPerVideo)}
`;

  if (result.flaggedVideos.length > 0) {
    report += createSubsection('⚠️ VIDEOS FLAGUEADOS');
    result.flaggedVideos.forEach((v) => {
      const confEmoji = v.confidenceLevel === 'high' ? '🔴' : v.confidenceLevel === 'medium' ? '🟡' : '🟢';
      report += `
   "${v.video.title}"
   Probabilidad de pago: ${v.paidPromotionProbability}% │ Confianza: ${confEmoji} ${v.confidenceLevel.toUpperCase()}

   Indicadores detectados:`;
      v.indicators.forEach(ind => {
        const sevEmoji = ind.severity === 'high' ? '🔴' : ind.severity === 'medium' ? '🟡' : '🟢';
        report += `
   ${sevEmoji} ${ind.description}`;
      });
      report += '\n';
    });
  } else {
    report += `
   ✓ No se detectaron videos con señales de promoción pagada.
`;
  }

  report += '\n' + getCreatixFooter(locale);

  const filename = `${sanitizeFilename(result.channelTitle)}_ads_detector_${new Date().toISOString().split('T')[0]}.txt`;
  downloadTxtFile(report, filename);
}

export function exportBudgetPlannerTxt(result: BudgetPlannerResult, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  let report = createReportHeader(t.budgetPlanner, locale);

  report += createSubsection('🎯 OBJETIVO');
  report += `
   Meta: ${formatNumber(result.targetAmount)} ${result.goalType === 'subscribers' ? 'suscriptores' : result.goalType === 'views' ? 'vistas' : 'clicks'}
`;

  report += createSubsection('💰 PRESUPUESTO ESTIMADO');
  report += `
   ┌─────────────┬────────────┬────────────┬────────────┐
   │             │ Mínimo     │ Medio      │ Máximo     │
   ├─────────────┼────────────┼────────────┼────────────┤
   │ Presupuesto │ ${padLeft(formatCurrency(result.estimatedBudget.min), 10)} │ ${padLeft(formatCurrency(result.estimatedBudget.mid), 10)} │ ${padLeft(formatCurrency(result.estimatedBudget.max), 10)} │
   │ Duración    │ ${padLeft(result.estimatedDurationDays.min + ' días', 10)} │ ${padLeft(result.estimatedDurationDays.mid + ' días', 10)} │ ${padLeft(result.estimatedDurationDays.max + ' días', 10)} │
   └─────────────┴────────────┴────────────┴────────────┘

   Presupuesto diario recomendado: ${formatCurrency(result.recommendedDailyBudget)}
`;

  report += createSubsection('📋 TIPO DE CAMPAÑA RECOMENDADA');
  report += `
   ${result.recommendedCampaignType.toUpperCase()}
   ${result.campaignTypeReason}
`;

  if (result.strategyRecommendations.length > 0) {
    report += createSubsection('💡 ESTRATEGIAS RECOMENDADAS');
    result.strategyRecommendations.forEach((rec, index) => {
      report += `
   ${index + 1}. ${rec}`;
    });
  }

  report += '\n\n' + getCreatixFooter(locale);

  const filename = `budget_planner_${new Date().toISOString().split('T')[0]}.txt`;
  downloadTxtFile(report, filename);
}

// ============================================
// REVENUE CALCULATOR EXPORT
// ============================================

export function exportRevenueCalculatorTxt(
  input: RevenueCalculatorInput,
  result: RevenueEstimate,
  locale: Locale = 'es'
): void {
  const t = getTranslations(locale);
  let report = createReportHeader(t.revenueCalculator, locale);

  report += createSubsection('📊 PARÁMETROS');
  report += `
   Vistas mensuales:    ${formatNumber(input.monthlyViews)}
   País objetivo:       ${input.countryCode}
   Nicho:               ${input.niche}

   Distribución de formato:
   Shorts   ${createProgressBar(input.formatMix.shorts, 100, 20)} ${formatPercentage(input.formatMix.shorts)}
   Regular  ${createProgressBar(input.formatMix.regular, 100, 20)} ${formatPercentage(input.formatMix.regular)}
   Long     ${createProgressBar(input.formatMix.long, 100, 20)} ${formatPercentage(input.formatMix.long)}
`;

  report += createSubsection('💰 ESTIMACIÓN DE CPM');
  report += `
   CPM Base:              ${formatCurrency(result.baseCPM)}

   Multiplicadores aplicados:
   • País:                ×${result.breakdown.countryMultiplier.toFixed(2)}
   • Nicho:               ×${result.breakdown.nicheMultiplier.toFixed(2)}
   • Formato:             ×${result.breakdown.formatMultiplier.toFixed(2)}`;
  if (result.breakdown.seasonalMultiplier) {
    report += `
   • Temporada:           ×${result.breakdown.seasonalMultiplier.toFixed(2)}`;
  }
  report += `

   CPM Ajustado:          ${formatCurrency(result.adjustedCPM)}
`;

  report += createSubsection('💵 INGRESOS ESTIMADOS');
  report += `
   ┌─────────────┬────────────┬────────────┬────────────┐
   │ Período     │ Mínimo     │ Medio      │ Máximo     │
   ├─────────────┼────────────┼────────────┼────────────┤
   │ Mensual     │ ${padLeft(formatCurrency(result.monthlyRevenue.low), 10)} │ ${padLeft(formatCurrency(result.monthlyRevenue.mid), 10)} │ ${padLeft(formatCurrency(result.monthlyRevenue.high), 10)} │
   │ Anual       │ ${padLeft(formatCurrency(result.yearlyRevenue.low), 10)} │ ${padLeft(formatCurrency(result.yearlyRevenue.mid), 10)} │ ${padLeft(formatCurrency(result.yearlyRevenue.high), 10)} │
   └─────────────┴────────────┴────────────┴────────────┘
`;

  report += '\n' + getCreatixFooter(locale);

  const filename = `revenue_calculator_${new Date().toISOString().split('T')[0]}.txt`;
  downloadTxtFile(report, filename);
}

export function exportRevenueAnalysisTxt(result: ChannelRevenueAnalysis, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  let report = createReportHeader(t.channelRevenueAnalysis, locale);

  report += createSubsection('📺 CANAL');
  report += `
   Canal: ${result.channelTitle}
   Suscriptores:         ${formatNumber(result.subscriberCount)}
   Vistas totales:       ${formatNumber(result.totalViews)}
   Videos totales:       ${formatNumber(result.totalVideos)}
   Vistas promedio:      ${formatNumber(result.avgViewsPerVideo)}
   Vistas mensuales:     ${formatNumber(result.avgViewsPerMonth)}
   Crecimiento:          ${result.viewGrowthRate > 0 ? '+' : ''}${formatPercentage(result.viewGrowthRate)}
`;

  report += createSubsection('📊 DISTRIBUCIÓN DE FORMATO');
  report += `
   Shorts    ${createProgressBar(result.formatDistribution.shorts, 100, 20)} ${formatPercentage(result.formatDistribution.shorts)}
   Regular   ${createProgressBar(result.formatDistribution.regular, 100, 20)} ${formatPercentage(result.formatDistribution.regular)}
   Long      ${createProgressBar(result.formatDistribution.long, 100, 20)} ${formatPercentage(result.formatDistribution.long)}
`;

  report += createSubsection('💰 INGRESOS ESTIMADOS ACTUALES');
  report += `
   Mensual:  ${formatCurrency(result.estimatedMonthlyRevenue.low)} - ${formatCurrency(result.estimatedMonthlyRevenue.mid)} - ${formatCurrency(result.estimatedMonthlyRevenue.high)}
             (mínimo)            (medio)             (máximo)
`;

  report += createSubsection('📈 PROYECCIONES');
  report += `
   ┌──────────┬──────────────┬─────────────────────────────────┐
   │ Período  │ Vistas Est.  │ Revenue (min - med - max)       │
   ├──────────┼──────────────┼─────────────────────────────────┤
   │ 3 meses  │ ${padLeft(formatNumber(result.projections.threeMonth.estimatedViews), 12)} │ ${formatCurrency(result.projections.threeMonth.estimatedRevenue.low)} - ${formatCurrency(result.projections.threeMonth.estimatedRevenue.mid)} - ${formatCurrency(result.projections.threeMonth.estimatedRevenue.high)} │
   │ 6 meses  │ ${padLeft(formatNumber(result.projections.sixMonth.estimatedViews), 12)} │ ${formatCurrency(result.projections.sixMonth.estimatedRevenue.low)} - ${formatCurrency(result.projections.sixMonth.estimatedRevenue.mid)} - ${formatCurrency(result.projections.sixMonth.estimatedRevenue.high)} │
   │ 12 meses │ ${padLeft(formatNumber(result.projections.twelveMonth.estimatedViews), 12)} │ ${formatCurrency(result.projections.twelveMonth.estimatedRevenue.low)} - ${formatCurrency(result.projections.twelveMonth.estimatedRevenue.mid)} - ${formatCurrency(result.projections.twelveMonth.estimatedRevenue.high)} │
   └──────────┴──────────────┴─────────────────────────────────┘
   * Crecimiento mensual aplicado: ${formatPercentage(result.viewGrowthRate)}
`;

  report += createSubsection('🤝 TARIFAS DE SPONSORSHIP');
  report += `
   Tipo              │ Rango
   ──────────────────┼─────────────────
   Integración       │ ${formatCurrency(result.sponsorshipRates.integration.low)} - ${formatCurrency(result.sponsorshipRates.integration.high)}
   Video dedicado    │ ${formatCurrency(result.sponsorshipRates.dedicated.low)} - ${formatCurrency(result.sponsorshipRates.dedicated.high)}
   Mención corta     │ ${formatCurrency(result.sponsorshipRates.shortMention.low)} - ${formatCurrency(result.sponsorshipRates.shortMention.high)}

   Base de cálculo: ${result.sponsorshipRates.basis}
`;

  if (result.insights.length > 0) {
    report += createSubsection('💡 INSIGHTS');
    result.insights.forEach(insight => {
      const emoji = insight.type === 'positive' ? '✅' : insight.type === 'warning' ? '⚠️' : '💡';
      report += `
   ${emoji} ${insight.titleKey}${insight.value ? `: ${insight.value}` : ''}`;
    });
  }

  report += '\n\n' + getCreatixFooter(locale);

  const filename = `${sanitizeFilename(result.channelTitle)}_revenue_${new Date().toISOString().split('T')[0]}.txt`;
  downloadTxtFile(report, filename);
}

// ============================================
// TRENDING THUMBNAILS EXPORT
// ============================================

interface TrendingVideo {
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

export function exportTrendingThumbnailsTxt(
  videos: TrendingVideo[],
  region: string,
  category: string,
  locale: Locale = 'es'
): void {
  const t = getTranslations(locale);
  let report = createReportHeader(t.trendingThumbnails, locale);

  report += createSubsection('🔍 FILTROS');
  report += `
   🌍 Región: ${region}
   📁 Categoría: ${category}
   📅 Fecha: ${new Date().toLocaleDateString('es-ES')}
`;

  report += createSubsection('🔥 TOP VIDEOS EN TENDENCIA');

  videos.slice(0, 20).forEach((video, index) => {
    const title = video.title.length > 60 ? video.title.substring(0, 57) + '...' : video.title;
    report += `
   #${index + 1} ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   📺 ${title}
   👤 Canal: ${video.channelName}
   👁️  Vistas: ${formatNumber(video.viewCount)} │ ⏱️  Duración: ${video.duration}
   📅 Publicado: ${new Date(video.publishedAt).toLocaleDateString('es-ES')}
   🔗 https://youtu.be/${video.videoId}
   🖼️  Thumbnail: ${video.thumbnailUrl}
`;
  });

  // Quick stats
  const avgViews = videos.reduce((sum, v) => sum + v.viewCount, 0) / videos.length;
  const uniqueChannels = new Set(videos.map(v => v.channelId)).size;

  report += createSubsection('📊 ESTADÍSTICAS RÁPIDAS');
  report += `
   Vistas promedio:     ${formatNumber(avgViews)}
   Canales únicos:      ${uniqueChannels}
   Videos analizados:   ${videos.length}
`;

  report += '\n' + getCreatixFooter(locale);

  const filename = `trending_${region}_${category}_${new Date().toISOString().split('T')[0]}.txt`;
  downloadTxtFile(report, filename);
}

// ============================================
// THUMBNAIL PREVIEWER EXPORT
// ============================================

interface ThumbnailAnalysis {
  videoId?: string;
  dominantColor: string;
  paletteColors: string[];
  textColorRecommendation: 'light' | 'dark';
  contrastRatio?: number;
}

export function exportThumbnailPreviewerTxt(analysis: ThumbnailAnalysis, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  let report = createReportHeader(t.thumbnailAnalysis, locale);

  report += createSubsection('🖼️ INFORMACIÓN DE IMAGEN');
  report += `
   Fuente: ${analysis.videoId ? `Video ID: ${analysis.videoId}` : 'Imagen personalizada'}
`;

  report += createSubsection('🎨 PALETA DE COLORES');
  report += `
   Color Dominante:  ${analysis.dominantColor}

   Paleta completa:`;
  analysis.paletteColors.forEach((color, index) => {
    report += `
   ${index + 1}. ${color}`;
  });

  report += createSubsection('\n📝 RECOMENDACIONES DE TEXTO');
  report += `
   Color de texto recomendado: ${analysis.textColorRecommendation === 'light' ? 'CLARO (blanco)' : 'OSCURO (negro)'}`;
  if (analysis.contrastRatio) {
    report += `
   Ratio de contraste: ${analysis.contrastRatio.toFixed(1)}:1 ${analysis.contrastRatio >= 4.5 ? '✓ Accesible' : '⚠ Mejorar contraste'}`;
  }

  report += createSubsection('\n💡 TIPS DE OPTIMIZACIÓN');
  report += `
   • Los colores vibrantes captan más atención
   • Usa máximo 3-4 palabras en el thumbnail
   • El rostro humano aumenta CTR en 30%
   • Evita elementos en las esquinas (se recortan)
   • Mantén alta resolución (1280x720 mínimo)
   • Usa contraste alto entre texto y fondo
`;

  report += '\n' + getCreatixFooter(locale);

  const filename = `thumbnail_analisis_${new Date().toISOString().split('T')[0]}.txt`;
  downloadTxtFile(report, filename);
}

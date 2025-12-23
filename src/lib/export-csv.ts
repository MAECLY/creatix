/**
 * CSV Export Module for Creatix YT
 * Extended CSV exports for all tools
 * Supports ES and EN locales
 */

import Papa from 'papaparse';
import type { AnalyticsData } from './youtube';
import type { ExtendedTitleAnalysis, TitleTemplate, PowerWordPattern } from '@/types/titleGenerator';
import type { SingleDescriptionResult, ChannelDescriptionAnalysis } from '@/types/descriptionAnalyzer';
import type { BasicChannelData, EnhancedChannelData } from '@/types/compare';
import type { SingleVideoTagsResult, ExtendedTagAnalysis } from '@/types/tags';
import type { EnhancedAnalysisResult, TopFan } from './comments-enhanced';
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
  videoId: string;
  title: string;
  publishDate: string;
  views: string;
  likes: string;
  comments: string;
  duration: string;
  durationSec: string;
  engagementRate: string;
  isShort: string;
  url: string;
  yes: string;
  no: string;
  channel: string;
  date: string;
  category: string;
  position: string;
  region: string;
  na: string;

  // Channel Analyzer
  month: string;
  videos: string;
  totalViews: string;
  avgViews: string;
  totalDuration: string;
  avgDuration: string;
  totalLikes: string;
  totalComments: string;
  year: string;
  bestMonth: string;
  worstMonth: string;

  // Title Generator
  length: string;
  hasNumbers: string;
  hasQuestion: string;
  hasEmojis: string;
  hasColon: string;
  hasBrackets: string;
  powerWords: string;
  word: string;
  frequency: string;
  multiplier: string;
  template: string;
  examples: string;
  usage: string;
  confidence: string;

  // Description Analyzer
  seoScore: string;
  lengthScore: string;
  keywordsScore: string;
  linksScore: string;
  hashtagsScore: string;
  timestampsScore: string;
  ctaScore: string;
  wordCount: string;
  charCount: string;
  fleschScore: string;
  readingLevel: string;
  difficulty: string;
  keyword: string;
  avgViewsLabel: string;
  percentVideos: string;
  ctaType: string;
  phrase: string;

  // Channel Compare
  metric: string;
  subscribers: string;
  videosPerMonth: string;
  ageMonths: string;
  channelLabel: string;
  id: string;
  shortsPercent: string;

  // Tags
  tag: string;
  videoTitle: string;
  totalViewsTag: string;
  viewsPerUse: string;

  // Comments
  author: string;
  text: string;
  replies: string;
  sentiment: string;
  score: string;
  intensity: string;
  avgSentiment: string;
  channelId: string;

  // Ads Analyzer
  budget: string;
  objective: string;
  niche: string;
  estViewsMin: string;
  estViewsMid: string;
  estViewsMax: string;
  estSubsMin: string;
  estSubsMid: string;
  estSubsMax: string;
  estClicksMin: string;
  estClicksMid: string;
  estClicksMax: string;
  costPerResultMin: string;
  costPerResultMid: string;
  costPerResultMax: string;
  estROI: string;
  totalScore: string;
  tier: string;
  engagementScore: string;
  velocityScore: string;
  relevanceScore: string;
  thumbnailScore: string;
  contentLengthScore: string;
  recencyScore: string;
  reasons: string;
  warnings: string;
  paidProbability: string;
  confidenceLevel: string;
  indicators: string;
  analysis: string;
  goalType: string;
  target: string;
  budgetMin: string;
  budgetMid: string;
  budgetMax: string;
  durationMin: string;
  durationMid: string;
  durationMax: string;
  dailyBudget: string;
  campaignType: string;
  reason: string;

  // Revenue Calculator
  monthlyViews: string;
  country: string;
  shortsPct: string;
  regularPct: string;
  longPct: string;
  baseCPM: string;
  adjustedCPM: string;
  countryMult: string;
  nicheMult: string;
  formatMult: string;
  seasonalMult: string;
  monthlyRevenueMin: string;
  monthlyRevenueMid: string;
  monthlyRevenueMax: string;
  yearlyRevenueMin: string;
  yearlyRevenueMid: string;
  yearlyRevenueMax: string;
  estViews: string;
  revenueMin: string;
  revenueMid: string;
  revenueMax: string;
  growthApplied: string;
  period: string;
  avgViewsPerVideo: string;
  avgViewsPerMonth: string;
  growthRate: string;
  sponsorIntegrationMin: string;
  sponsorIntegrationMax: string;
  sponsorDedicatedMin: string;
  sponsorDedicatedMax: string;

  // Trending & Thumbnail
  published: string;
  categoryFilter: string;
  thumbnailUrl: string;
  dominantColor: string;
  palette: string;
  recommendedText: string;
  contrastRatio: string;
  custom: string;
}

function getTranslations(locale: Locale): Translations {
  if (locale === 'es') {
    return {
      // Common
      videoId: 'Video ID',
      title: 'Título',
      publishDate: 'Fecha Publicación',
      views: 'Vistas',
      likes: 'Likes',
      comments: 'Comentarios',
      duration: 'Duración',
      durationSec: 'Duración (seg)',
      engagementRate: 'Tasa Engagement (%)',
      isShort: 'Es Short',
      url: 'URL',
      yes: 'Sí',
      no: 'No',
      channel: 'Canal',
      date: 'Fecha',
      category: 'Categoría',
      position: 'Posición',
      region: 'Región',
      na: 'N/A',

      // Channel Analyzer
      month: 'Mes',
      videos: 'Videos',
      totalViews: 'Vistas Totales',
      avgViews: 'Vistas Promedio',
      totalDuration: 'Duración Total',
      avgDuration: 'Duración Promedio',
      totalLikes: 'Likes Totales',
      totalComments: 'Comentarios Totales',
      year: 'Año',
      bestMonth: 'Mejor Mes',
      worstMonth: 'Peor Mes',

      // Title Generator
      length: 'Longitud',
      hasNumbers: 'Tiene Números',
      hasQuestion: 'Tiene Pregunta',
      hasEmojis: 'Tiene Emojis',
      hasColon: 'Tiene Dos Puntos',
      hasBrackets: 'Tiene Corchetes',
      powerWords: 'Power Words',
      word: 'Palabra',
      frequency: 'Frecuencia',
      multiplier: 'Multiplicador',
      template: 'Plantilla',
      examples: 'Ejemplos',
      usage: 'Uso',
      confidence: 'Confianza',

      // Description Analyzer
      seoScore: 'SEO Score',
      lengthScore: 'Score Longitud',
      keywordsScore: 'Score Keywords',
      linksScore: 'Score Links',
      hashtagsScore: 'Score Hashtags',
      timestampsScore: 'Score Timestamps',
      ctaScore: 'Score CTA',
      wordCount: 'Palabras',
      charCount: 'Caracteres',
      fleschScore: 'Flesch Score',
      readingLevel: 'Nivel Lectura',
      difficulty: 'Dificultad',
      keyword: 'Keyword',
      avgViewsLabel: 'Vistas Promedio',
      percentVideos: '% Videos',
      ctaType: 'Tipo CTA',
      phrase: 'Frase',

      // Channel Compare
      metric: 'Métrica',
      subscribers: 'Suscriptores',
      videosPerMonth: 'Videos/Mes',
      ageMonths: 'Edad (meses)',
      channelLabel: 'Canal',
      id: 'ID',
      shortsPercent: 'Shorts (%)',

      // Tags
      tag: 'Tag',
      videoTitle: 'Título Video',
      totalViewsTag: 'Vistas Totales',
      viewsPerUse: 'Vistas por Uso',

      // Comments
      author: 'Autor',
      text: 'Texto',
      replies: 'Respuestas',
      sentiment: 'Sentimiento',
      score: 'Score',
      intensity: 'Intensidad',
      avgSentiment: 'Sentimiento Promedio',
      channelId: 'Canal ID',

      // Ads Analyzer
      budget: 'Presupuesto',
      objective: 'Objetivo',
      niche: 'Nicho',
      estViewsMin: 'Vistas Est. Min',
      estViewsMid: 'Vistas Est. Media',
      estViewsMax: 'Vistas Est. Max',
      estSubsMin: 'Subs Est. Min',
      estSubsMid: 'Subs Est. Media',
      estSubsMax: 'Subs Est. Max',
      estClicksMin: 'Clicks Est. Min',
      estClicksMid: 'Clicks Est. Media',
      estClicksMax: 'Clicks Est. Max',
      costPerResultMin: 'Costo/Resultado Min',
      costPerResultMid: 'Costo/Resultado Mid',
      costPerResultMax: 'Costo/Resultado Max',
      estROI: 'ROI Estimado (%)',
      totalScore: 'Score Total',
      tier: 'Tier',
      engagementScore: 'Score Engagement',
      velocityScore: 'Score Velocidad',
      relevanceScore: 'Score Relevancia',
      thumbnailScore: 'Score Thumbnail',
      contentLengthScore: 'Score Duración',
      recencyScore: 'Score Recencia',
      reasons: 'Razones',
      warnings: 'Advertencias',
      paidProbability: 'Probabilidad Paid (%)',
      confidenceLevel: 'Confianza',
      indicators: 'Indicadores',
      analysis: 'Análisis',
      goalType: 'Objetivo',
      target: 'Meta',
      budgetMin: 'Presupuesto Min',
      budgetMid: 'Presupuesto Media',
      budgetMax: 'Presupuesto Max',
      durationMin: 'Duración Min (días)',
      durationMid: 'Duración Media (días)',
      durationMax: 'Duración Max (días)',
      dailyBudget: 'Presupuesto Diario',
      campaignType: 'Tipo Campaña',
      reason: 'Razón',

      // Revenue Calculator
      monthlyViews: 'Vistas Mensuales',
      country: 'País',
      shortsPct: '% Shorts',
      regularPct: '% Regular',
      longPct: '% Long',
      baseCPM: 'CPM Base',
      adjustedCPM: 'CPM Ajustado',
      countryMult: 'Mult. País',
      nicheMult: 'Mult. Nicho',
      formatMult: 'Mult. Formato',
      seasonalMult: 'Mult. Temporal',
      monthlyRevenueMin: 'Revenue Mensual Min',
      monthlyRevenueMid: 'Revenue Mensual Media',
      monthlyRevenueMax: 'Revenue Mensual Max',
      yearlyRevenueMin: 'Revenue Anual Min',
      yearlyRevenueMid: 'Revenue Anual Media',
      yearlyRevenueMax: 'Revenue Anual Max',
      estViews: 'Vistas Estimadas',
      revenueMin: 'Revenue Min',
      revenueMid: 'Revenue Media',
      revenueMax: 'Revenue Max',
      growthApplied: 'Crecimiento Aplicado (%)',
      period: 'Período',
      avgViewsPerVideo: 'Vistas Promedio',
      avgViewsPerMonth: 'Vistas Mensuales',
      growthRate: 'Crecimiento (%)',
      sponsorIntegrationMin: 'Sponsor Integración Min',
      sponsorIntegrationMax: 'Sponsor Integración Max',
      sponsorDedicatedMin: 'Sponsor Dedicado Min',
      sponsorDedicatedMax: 'Sponsor Dedicado Max',

      // Trending & Thumbnail
      published: 'Publicado',
      categoryFilter: 'Categoría Filtro',
      thumbnailUrl: 'Thumbnail URL',
      dominantColor: 'Color Dominante',
      palette: 'Paleta',
      recommendedText: 'Texto Recomendado',
      contrastRatio: 'Ratio Contraste',
      custom: 'Personalizado',
    };
  }

  return {
    // Common
    videoId: 'Video ID',
    title: 'Title',
    publishDate: 'Publish Date',
    views: 'Views',
    likes: 'Likes',
    comments: 'Comments',
    duration: 'Duration',
    durationSec: 'Duration (sec)',
    engagementRate: 'Engagement Rate (%)',
    isShort: 'Is Short',
    url: 'URL',
    yes: 'Yes',
    no: 'No',
    channel: 'Channel',
    date: 'Date',
    category: 'Category',
    position: 'Position',
    region: 'Region',
    na: 'N/A',

    // Channel Analyzer
    month: 'Month',
    videos: 'Videos',
    totalViews: 'Total Views',
    avgViews: 'Avg Views',
    totalDuration: 'Total Duration',
    avgDuration: 'Avg Duration',
    totalLikes: 'Total Likes',
    totalComments: 'Total Comments',
    year: 'Year',
    bestMonth: 'Best Month',
    worstMonth: 'Worst Month',

    // Title Generator
    length: 'Length',
    hasNumbers: 'Has Numbers',
    hasQuestion: 'Has Question',
    hasEmojis: 'Has Emojis',
    hasColon: 'Has Colon',
    hasBrackets: 'Has Brackets',
    powerWords: 'Power Words',
    word: 'Word',
    frequency: 'Frequency',
    multiplier: 'Multiplier',
    template: 'Template',
    examples: 'Examples',
    usage: 'Usage',
    confidence: 'Confidence',

    // Description Analyzer
    seoScore: 'SEO Score',
    lengthScore: 'Length Score',
    keywordsScore: 'Keywords Score',
    linksScore: 'Links Score',
    hashtagsScore: 'Hashtags Score',
    timestampsScore: 'Timestamps Score',
    ctaScore: 'CTA Score',
    wordCount: 'Words',
    charCount: 'Characters',
    fleschScore: 'Flesch Score',
    readingLevel: 'Reading Level',
    difficulty: 'Difficulty',
    keyword: 'Keyword',
    avgViewsLabel: 'Avg Views',
    percentVideos: '% Videos',
    ctaType: 'CTA Type',
    phrase: 'Phrase',

    // Channel Compare
    metric: 'Metric',
    subscribers: 'Subscribers',
    videosPerMonth: 'Videos/Month',
    ageMonths: 'Age (months)',
    channelLabel: 'Channel',
    id: 'ID',
    shortsPercent: 'Shorts (%)',

    // Tags
    tag: 'Tag',
    videoTitle: 'Video Title',
    totalViewsTag: 'Total Views',
    viewsPerUse: 'Views per Use',

    // Comments
    author: 'Author',
    text: 'Text',
    replies: 'Replies',
    sentiment: 'Sentiment',
    score: 'Score',
    intensity: 'Intensity',
    avgSentiment: 'Avg Sentiment',
    channelId: 'Channel ID',

    // Ads Analyzer
    budget: 'Budget',
    objective: 'Objective',
    niche: 'Niche',
    estViewsMin: 'Est. Views Min',
    estViewsMid: 'Est. Views Mid',
    estViewsMax: 'Est. Views Max',
    estSubsMin: 'Est. Subs Min',
    estSubsMid: 'Est. Subs Mid',
    estSubsMax: 'Est. Subs Max',
    estClicksMin: 'Est. Clicks Min',
    estClicksMid: 'Est. Clicks Mid',
    estClicksMax: 'Est. Clicks Max',
    costPerResultMin: 'Cost/Result Min',
    costPerResultMid: 'Cost/Result Mid',
    costPerResultMax: 'Cost/Result Max',
    estROI: 'Est. ROI (%)',
    totalScore: 'Total Score',
    tier: 'Tier',
    engagementScore: 'Engagement Score',
    velocityScore: 'Velocity Score',
    relevanceScore: 'Relevance Score',
    thumbnailScore: 'Thumbnail Score',
    contentLengthScore: 'Content Length Score',
    recencyScore: 'Recency Score',
    reasons: 'Reasons',
    warnings: 'Warnings',
    paidProbability: 'Paid Probability (%)',
    confidenceLevel: 'Confidence',
    indicators: 'Indicators',
    analysis: 'Analysis',
    goalType: 'Goal Type',
    target: 'Target',
    budgetMin: 'Budget Min',
    budgetMid: 'Budget Mid',
    budgetMax: 'Budget Max',
    durationMin: 'Duration Min (days)',
    durationMid: 'Duration Mid (days)',
    durationMax: 'Duration Max (days)',
    dailyBudget: 'Daily Budget',
    campaignType: 'Campaign Type',
    reason: 'Reason',

    // Revenue Calculator
    monthlyViews: 'Monthly Views',
    country: 'Country',
    shortsPct: '% Shorts',
    regularPct: '% Regular',
    longPct: '% Long',
    baseCPM: 'Base CPM',
    adjustedCPM: 'Adjusted CPM',
    countryMult: 'Country Mult.',
    nicheMult: 'Niche Mult.',
    formatMult: 'Format Mult.',
    seasonalMult: 'Seasonal Mult.',
    monthlyRevenueMin: 'Monthly Revenue Min',
    monthlyRevenueMid: 'Monthly Revenue Mid',
    monthlyRevenueMax: 'Monthly Revenue Max',
    yearlyRevenueMin: 'Yearly Revenue Min',
    yearlyRevenueMid: 'Yearly Revenue Mid',
    yearlyRevenueMax: 'Yearly Revenue Max',
    estViews: 'Estimated Views',
    revenueMin: 'Revenue Min',
    revenueMid: 'Revenue Mid',
    revenueMax: 'Revenue Max',
    growthApplied: 'Growth Applied (%)',
    period: 'Period',
    avgViewsPerVideo: 'Avg Views/Video',
    avgViewsPerMonth: 'Avg Views/Month',
    growthRate: 'Growth (%)',
    sponsorIntegrationMin: 'Sponsor Integration Min',
    sponsorIntegrationMax: 'Sponsor Integration Max',
    sponsorDedicatedMin: 'Sponsor Dedicated Min',
    sponsorDedicatedMax: 'Sponsor Dedicated Max',

    // Trending & Thumbnail
    published: 'Published',
    categoryFilter: 'Category Filter',
    thumbnailUrl: 'Thumbnail URL',
    dominantColor: 'Dominant Color',
    palette: 'Palette',
    recommendedText: 'Recommended Text',
    contrastRatio: 'Contrast Ratio',
    custom: 'Custom',
  };
}

// ============================================
// UTILITIES
// ============================================

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9-_]/g, '_').substring(0, 50);
}

function downloadCsvFile(csvContent: string, filename: string): void {
  // Add BOM for Excel UTF-8 compatibility
  const csvWithBom = '\ufeff' + csvContent;
  const blob = new Blob([csvWithBom], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.round(seconds % 60);
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// ============================================
// CHANNEL ANALYZER EXPORT (Enhanced)
// ============================================

export function exportChannelVideosCSV(data: AnalyticsData, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  const csvData = data.videos.map((v) => {
    const isShort = v.durationSeconds < 60;
    const engagementRate = v.viewCount > 0
      ? ((v.likeCount + v.commentCount) / v.viewCount * 100).toFixed(2)
      : '0.00';

    return {
      [t.videoId]: v.id,
      [t.title]: v.title,
      [t.publishDate]: new Date(v.publishedAt).toISOString().split('T')[0],
      [t.views]: v.viewCount,
      [t.likes]: v.likeCount,
      [t.comments]: v.commentCount,
      [t.duration]: formatDuration(v.durationSeconds),
      [t.durationSec]: v.durationSeconds,
      [t.engagementRate]: engagementRate,
      [t.isShort]: isShort ? t.yes : t.no,
      [t.url]: `https://youtube.com/watch?v=${v.id}`,
    };
  });

  const csv = Papa.unparse(csvData);
  const filename = `${sanitizeFilename(data.channel.title)}_videos_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportChannelMonthlyCSV(data: AnalyticsData, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  // Calculate additional metrics per month
  const videosByMonth: Record<string, typeof data.videos> = {};
  data.videos.forEach(v => {
    const date = new Date(v.publishedAt);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    if (!videosByMonth[monthKey]) videosByMonth[monthKey] = [];
    videosByMonth[monthKey].push(v);
  });

  const csvData = Object.entries(data.monthlyStats)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, stats]) => {
      const monthVideos = videosByMonth[month] || [];
      const totalLikes = monthVideos.reduce((sum, v) => sum + v.likeCount, 0);
      const totalComments = monthVideos.reduce((sum, v) => sum + v.commentCount, 0);
      const engagementRate = stats.totalViews > 0
        ? ((totalLikes + totalComments) / stats.totalViews * 100).toFixed(2)
        : '0.00';

      return {
        [t.month]: month,
        [t.videos]: stats.count,
        [t.totalViews]: stats.totalViews,
        [t.avgViews]: Math.round(stats.avgViews),
        [t.totalDuration]: formatDuration(stats.totalDuration),
        [t.avgDuration]: formatDuration(Math.round(stats.avgDuration)),
        [t.totalLikes]: totalLikes,
        [t.totalComments]: totalComments,
        [t.engagementRate]: engagementRate,
      };
    });

  const csv = Papa.unparse(csvData);
  const filename = `${sanitizeFilename(data.channel.title)}_monthly_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportChannelYearlyCSV(data: AnalyticsData, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  // Find best/worst months per year
  const monthlyByYear: Record<string, { month: string; views: number }[]> = {};
  Object.entries(data.monthlyStats).forEach(([month, stats]) => {
    const year = month.split('-')[0];
    if (!monthlyByYear[year]) monthlyByYear[year] = [];
    monthlyByYear[year].push({ month, views: stats.totalViews });
  });

  const csvData = Object.entries(data.yearlyStats)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([year, stats]) => {
      const months = monthlyByYear[year] || [];
      const bestMonth = months.length > 0
        ? months.reduce((best, curr) => curr.views > best.views ? curr : best).month
        : t.na;
      const worstMonth = months.length > 0
        ? months.reduce((worst, curr) => curr.views < worst.views ? curr : worst).month
        : t.na;

      return {
        [t.year]: year,
        [t.videos]: stats.count,
        [t.totalViews]: stats.totalViews,
        [t.avgViews]: Math.round(stats.avgViews),
        [t.totalDuration]: formatDuration(stats.totalDuration),
        [t.bestMonth]: bestMonth,
        [t.worstMonth]: worstMonth,
      };
    });

  const csv = Papa.unparse(csvData);
  const filename = `${sanitizeFilename(data.channel.title)}_yearly_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

// ============================================
// TITLE GENERATOR EXPORT
// ============================================

export function exportTitleAnalysisCSV(analysis: ExtendedTitleAnalysis, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  const csvData = analysis.topPerformingTitles.map((title) => {
    // Detect patterns
    const hasNumbers = /\d/.test(title.title);
    const hasQuestion = /\?/.test(title.title);
    const hasEmojis = /[\u{1F300}-\u{1F9FF}]/u.test(title.title);
    const hasColon = /:/.test(title.title);
    const hasBrackets = /[\[\](){}]/.test(title.title);

    // Find power words used
    const powerWordsUsed = analysis.powerWords
      .filter(pw => title.title.toLowerCase().includes(pw.word.toLowerCase()))
      .map(pw => pw.word);

    return {
      [t.title]: title.title,
      [t.videoId]: title.videoId,
      [t.views]: title.viewCount,
      [t.length]: title.title.length,
      [t.hasNumbers]: hasNumbers ? t.yes : t.no,
      [t.hasQuestion]: hasQuestion ? t.yes : t.no,
      [t.hasEmojis]: hasEmojis ? t.yes : t.no,
      [t.hasColon]: hasColon ? t.yes : t.no,
      [t.hasBrackets]: hasBrackets ? t.yes : t.no,
      [t.powerWords]: powerWordsUsed.join('; '),
      [t.date]: new Date(title.publishedAt).toISOString().split('T')[0],
    };
  });

  const csv = Papa.unparse(csvData);
  const filename = `${sanitizeFilename(analysis.channelTitle)}_titles_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportPowerWordsCSV(analysis: ExtendedTitleAnalysis, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  const csvData = analysis.powerWords.map((pw: PowerWordPattern) => ({
    [t.word]: pw.word,
    [t.frequency]: pw.count,
    [t.avgViewsLabel]: pw.avgViews,
    [t.multiplier]: pw.performanceMultiplier.toFixed(2),
    [t.category]: pw.category,
  }));

  const csv = Papa.unparse(csvData);
  const filename = `${sanitizeFilename(analysis.channelTitle)}_power_words_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportTitleTemplatesCSV(templates: TitleTemplate[], channelName: string, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  const csvData = templates.map((template) => ({
    [t.template]: template.template,
    [t.examples]: template.examples.join('; '),
    [t.avgViewsLabel]: template.avgViews,
    [t.usage]: template.count,
    [t.confidence]: template.confidence,
  }));

  const csv = Papa.unparse(csvData);
  const filename = `${sanitizeFilename(channelName)}_templates_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

// ============================================
// DESCRIPTION ANALYZER EXPORT
// ============================================

export function exportDescriptionSingleCSV(result: SingleDescriptionResult, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  const breakdown = result.seoScore.breakdown;

  const csvData = [{
    [t.videoId]: result.videoId,
    [t.title]: result.title,
    [t.channel]: result.channelTitle,
    [t.date]: new Date(result.publishedAt).toISOString().split('T')[0],
    [t.views]: result.viewCount,
    [t.likes]: result.likeCount,
    [t.comments]: result.commentCount,
    [t.seoScore]: result.seoScore.overall,
    [t.lengthScore]: breakdown.length.score,
    [t.keywordsScore]: breakdown.keywords.score,
    [t.linksScore]: breakdown.links.score,
    [t.hashtagsScore]: breakdown.hashtags.score,
    [t.timestampsScore]: breakdown.timestamps.score,
    [t.ctaScore]: breakdown.cta.score,
    [t.wordCount]: result.wordCount,
    [t.charCount]: result.descriptionLength,
    [t.fleschScore]: result.readability.fleschKincaid.toFixed(1),
    [t.readingLevel]: result.readability.gradeLevel,
    [t.difficulty]: result.readability.difficulty,
  }];

  const csv = Papa.unparse(csvData);
  const filename = `description_${result.videoId}_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportDescriptionChannelCSV(result: ChannelDescriptionAnalysis, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  // Export all videos with their SEO scores
  const allVideos = [...result.topPerformingDescriptions, ...result.worstPerformingDescriptions];

  const csvData = allVideos.map((desc) => ({
    [t.videoId]: desc.videoId,
    [t.title]: desc.title,
    [t.views]: desc.viewCount,
    [t.seoScore]: desc.seoScore,
    [t.wordCount]: desc.wordCount,
  }));

  const csv = Papa.unparse(csvData);
  const filename = `${sanitizeFilename(result.channelTitle)}_descriptions_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportDescriptionKeywordsCSV(result: ChannelDescriptionAnalysis, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  const csvData = result.commonKeywords.map((kw) => ({
    [t.keyword]: kw.keyword,
    [t.frequency]: kw.count,
    [t.avgViewsLabel]: kw.avgViews,
    [t.percentVideos]: kw.percentage.toFixed(1),
  }));

  const csv = Papa.unparse(csvData);
  const filename = `${sanitizeFilename(result.channelTitle)}_keywords_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportDescriptionCTAsCSV(result: ChannelDescriptionAnalysis, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  const csvData = result.ctaPatterns.map((cta) => ({
    [t.ctaType]: cta.type,
    [t.phrase]: cta.phrase,
    [t.frequency]: cta.count,
    [t.avgViewsLabel]: cta.avgViews,
  }));

  const csv = Papa.unparse(csvData);
  const filename = `${sanitizeFilename(result.channelTitle)}_ctas_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

// ============================================
// CHANNEL COMPARE EXPORT
// ============================================

export function exportChannelCompareCSV(channels: (BasicChannelData | EnhancedChannelData)[], locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  const metricsMap: Record<string, string> = {
    subscribers: t.subscribers,
    videos: t.videos,
    totalViews: t.totalViews,
    avgViews: t.avgViews,
    engagementRate: t.engagementRate,
    videosPerMonth: t.videosPerMonth,
    ageMonths: t.ageMonths,
  };

  const metricKeys = ['subscribers', 'videos', 'totalViews'];

  const enhanced = channels.filter((ch): ch is EnhancedChannelData => 'avgViewsPerVideo' in ch);
  if (enhanced.length === channels.length) {
    metricKeys.push('avgViews', 'engagementRate', 'videosPerMonth', 'ageMonths');
  }

  // Create comparison rows
  const csvData = metricKeys.map(metricKey => {
    const row: Record<string, string | number> = { [t.metric]: metricsMap[metricKey] };

    channels.forEach((ch, index) => {
      const label = `${t.channelLabel} ${String.fromCharCode(65 + index)} (${ch.title.substring(0, 20)})`;
      switch (metricKey) {
        case 'subscribers':
          row[label] = ch.subscriberCount;
          break;
        case 'videos':
          row[label] = ch.videoCount;
          break;
        case 'totalViews':
          row[label] = ch.viewCount;
          break;
        case 'avgViews':
          row[label] = (ch as EnhancedChannelData).avgViewsPerVideo || 0;
          break;
        case 'engagementRate':
          row[label] = ((ch as EnhancedChannelData).engagementRate || 0).toFixed(2) + '%';
          break;
        case 'videosPerMonth':
          row[label] = ((ch as EnhancedChannelData).uploadFrequency || 0).toFixed(1);
          break;
        case 'ageMonths':
          row[label] = (ch as EnhancedChannelData).channelAgeMonths || 0;
          break;
      }
    });

    return row;
  });

  const csv = Papa.unparse(csvData);
  const filename = `channel_compare_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportChannelCompareDetailCSV(channels: (BasicChannelData | EnhancedChannelData)[], locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  const csvData = channels.map((ch, index) => {
    const enhanced = ch as EnhancedChannelData;
    const hasEnhanced = 'avgViewsPerVideo' in ch;

    return {
      [t.channelLabel]: `${String.fromCharCode(65 + index)} - ${ch.title}`,
      [t.id]: ch.id,
      [t.subscribers]: ch.subscriberCount,
      [t.videos]: ch.videoCount,
      [t.totalViews]: ch.viewCount,
      [t.avgViews]: hasEnhanced ? enhanced.avgViewsPerVideo : t.na,
      [t.engagementRate]: hasEnhanced ? enhanced.engagementRate.toFixed(2) : t.na,
      [t.videosPerMonth]: hasEnhanced ? enhanced.uploadFrequency.toFixed(1) : t.na,
      [t.shortsPercent]: hasEnhanced ? enhanced.shortsPercentage.toFixed(1) : t.na,
      [t.ageMonths]: hasEnhanced ? enhanced.channelAgeMonths : t.na,
    };
  });

  const csv = Papa.unparse(csvData);
  const filename = `channel_compare_detail_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

// ============================================
// TAGS EXTRACTOR EXPORT
// ============================================

export function exportTagsSingleCSV(result: SingleVideoTagsResult, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  const csvData = result.tags.map((tag, index) => ({
    '#': index + 1,
    [t.tag]: tag,
    [t.videoId]: result.videoId,
    [t.videoTitle]: result.title,
    [t.channel]: result.channelTitle,
    [t.views]: result.viewCount,
  }));

  const csv = Papa.unparse(csvData);
  const filename = `tags_${result.videoId}_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportTagsChannelCSV(result: ExtendedTagAnalysis, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  const csvData = result.topTags.map((tag) => ({
    [t.tag]: tag.tag,
    [t.frequency]: tag.count,
    [t.percentVideos]: tag.percentage.toFixed(1),
    [t.avgViewsLabel]: tag.avgViews,
  }));

  const csv = Papa.unparse(csvData);
  const filename = `${sanitizeFilename(result.channelTitle)}_tags_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportTagEffectivenessCSV(result: ExtendedTagAnalysis, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  const csvData = result.tagEffectiveness.map((tag) => ({
    [t.tag]: tag.tag,
    [t.usage]: tag.usageCount,
    [t.totalViewsTag]: tag.totalViews,
    [t.viewsPerUse]: tag.viewsPerUse,
  }));

  const csv = Papa.unparse(csvData);
  const filename = `${sanitizeFilename(result.channelTitle)}_tags_effectiveness_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

// ============================================
// COMMENTS ANALYZER EXPORT
// ============================================

export function exportCommentsCSV(result: EnhancedAnalysisResult, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  const allComments = [
    ...result.topPositiveComments,
    ...result.topNegativeComments,
    ...result.mostEngagedComments,
  ];

  // Remove duplicates
  const seen = new Set<string>();
  const uniqueComments = allComments.filter(c => {
    if (seen.has(c.comment.id)) return false;
    seen.add(c.comment.id);
    return true;
  });

  const csvData = uniqueComments.map((c) => ({
    [t.id]: c.comment.id,
    [t.author]: c.comment.authorDisplayName,
    [t.text]: c.comment.text.substring(0, 500),
    [t.date]: new Date(c.comment.publishedAt).toISOString().split('T')[0],
    [t.likes]: c.comment.likeCount,
    [t.replies]: c.comment.replyCount,
    [t.sentiment]: c.sentiment,
    [t.score]: c.comparative.toFixed(3),
    [t.intensity]: c.intensity,
    [t.videoId]: c.comment.videoId || '',
    [t.videoTitle]: c.comment.videoTitle || '',
  }));

  const csv = Papa.unparse(csvData);
  const filename = `comments_${result.mode}_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportCommentsKeywordsCSV(result: EnhancedAnalysisResult, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  const csvData = result.topKeywords.map((kw) => ({
    [t.word]: kw.word,
    [t.frequency]: kw.count,
    [t.sentiment]: kw.sentiment,
  }));

  const csv = Papa.unparse(csvData);
  const filename = `comments_keywords_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportTopFansCSV(result: EnhancedAnalysisResult, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  const csvData = result.topFans.map((fan: TopFan) => ({
    [t.author]: fan.authorDisplayName,
    [t.comments]: fan.commentCount,
    [t.totalLikes]: fan.totalLikes,
    [t.avgSentiment]: fan.avgSentiment.toFixed(3),
    [t.channelId]: fan.authorChannelId || '',
  }));

  const csv = Papa.unparse(csvData);
  const filename = `top_fans_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

// ============================================
// ADS ANALYZER EXPORT
// ============================================

export function exportROIEstimateCSV(result: ROIEstimatorResult, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  const csvData = [{
    [t.budget]: result.budget,
    [t.objective]: result.objective,
    [t.niche]: result.niche,
    [t.region]: result.region,
    [t.estViewsMin]: result.estimatedViews.min,
    [t.estViewsMid]: result.estimatedViews.mid,
    [t.estViewsMax]: result.estimatedViews.max,
    [t.estSubsMin]: result.estimatedSubscribers?.min || t.na,
    [t.estSubsMid]: result.estimatedSubscribers?.mid || t.na,
    [t.estSubsMax]: result.estimatedSubscribers?.max || t.na,
    [t.estClicksMin]: result.estimatedClicks?.min || t.na,
    [t.estClicksMid]: result.estimatedClicks?.mid || t.na,
    [t.estClicksMax]: result.estimatedClicks?.max || t.na,
    [t.costPerResultMin]: result.costPerResult.min.toFixed(4),
    [t.costPerResultMid]: result.costPerResult.mid.toFixed(4),
    [t.costPerResultMax]: result.costPerResult.max.toFixed(4),
    [t.estROI]: result.estimatedROIPercentage,
  }];

  const csv = Papa.unparse(csvData);
  const filename = `roi_estimate_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportVideoSelectorCSV(result: VideoSelectorResult, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  const csvData = result.rankedVideos.map((v) => ({
    [t.videoId]: v.video.id,
    [t.title]: v.video.title,
    [t.totalScore]: v.overallScore,
    [t.tier]: v.promotionTier,
    [t.engagementScore]: v.scores.engagementRate,
    [t.velocityScore]: v.scores.viewVelocity,
    [t.relevanceScore]: v.scores.topicRelevance,
    [t.thumbnailScore]: v.scores.thumbnailQuality,
    [t.contentLengthScore]: v.scores.contentLength,
    [t.recencyScore]: v.scores.recency,
    [t.views]: v.video.viewCount,
    [t.likes]: v.video.likeCount,
    [t.comments]: v.video.commentCount,
    [t.reasons]: v.recommendationReasons.join('; '),
    [t.warnings]: v.warnings.join('; '),
  }));

  const csv = Papa.unparse(csvData);
  const filename = `${sanitizeFilename(result.channelTitle)}_video_selector_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportAdsDetectorCSV(result: AdsDetectorResult, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  const csvData = result.flaggedVideos.map((v) => ({
    [t.videoId]: v.video.id,
    [t.title]: v.video.title,
    [t.paidProbability]: v.paidPromotionProbability,
    [t.confidenceLevel]: v.confidenceLevel,
    [t.indicators]: v.indicators.map(i => `${i.type}(${i.severity})`).join('; '),
    [t.analysis]: v.analysis,
    [t.views]: v.video.viewCount,
    [t.likes]: v.video.likeCount,
    [t.date]: new Date(v.video.publishedAt).toISOString().split('T')[0],
  }));

  const csv = Papa.unparse(csvData);
  const filename = `${sanitizeFilename(result.channelTitle)}_ads_detector_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportBudgetPlannerCSV(result: BudgetPlannerResult, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  const csvData = [{
    [t.goalType]: result.goalType,
    [t.target]: result.targetAmount,
    [t.budgetMin]: result.estimatedBudget.min.toFixed(2),
    [t.budgetMid]: result.estimatedBudget.mid.toFixed(2),
    [t.budgetMax]: result.estimatedBudget.max.toFixed(2),
    [t.durationMin]: result.estimatedDurationDays.min,
    [t.durationMid]: result.estimatedDurationDays.mid,
    [t.durationMax]: result.estimatedDurationDays.max,
    [t.dailyBudget]: result.recommendedDailyBudget.toFixed(2),
    [t.campaignType]: result.recommendedCampaignType,
    [t.reason]: result.campaignTypeReason,
  }];

  const csv = Papa.unparse(csvData);
  const filename = `budget_planner_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

// ============================================
// REVENUE CALCULATOR EXPORT
// ============================================

export function exportRevenueCalculatorCSV(
  input: RevenueCalculatorInput,
  result: RevenueEstimate,
  locale: Locale = 'es'
): void {
  const t = getTranslations(locale);
  const csvData = [{
    [t.monthlyViews]: input.monthlyViews,
    [t.country]: input.countryCode,
    [t.niche]: input.niche,
    [t.shortsPct]: input.formatMix.shorts,
    [t.regularPct]: input.formatMix.regular,
    [t.longPct]: input.formatMix.long,
    [t.baseCPM]: result.baseCPM.toFixed(2),
    [t.adjustedCPM]: result.adjustedCPM.toFixed(2),
    [t.countryMult]: result.breakdown.countryMultiplier.toFixed(2),
    [t.nicheMult]: result.breakdown.nicheMultiplier.toFixed(2),
    [t.formatMult]: result.breakdown.formatMultiplier.toFixed(2),
    [t.seasonalMult]: result.breakdown.seasonalMultiplier?.toFixed(2) || t.na,
    [t.monthlyRevenueMin]: result.monthlyRevenue.low.toFixed(2),
    [t.monthlyRevenueMid]: result.monthlyRevenue.mid.toFixed(2),
    [t.monthlyRevenueMax]: result.monthlyRevenue.high.toFixed(2),
    [t.yearlyRevenueMin]: result.yearlyRevenue.low.toFixed(2),
    [t.yearlyRevenueMid]: result.yearlyRevenue.mid.toFixed(2),
    [t.yearlyRevenueMax]: result.yearlyRevenue.high.toFixed(2),
  }];

  const csv = Papa.unparse(csvData);
  const filename = `revenue_calculator_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportRevenueAnalysisCSV(result: ChannelRevenueAnalysis, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  const csvData = [{
    [t.channel]: result.channelTitle,
    [t.subscribers]: result.subscriberCount,
    [t.totalViews]: result.totalViews,
    [t.videos]: result.totalVideos,
    [t.avgViewsPerVideo]: result.avgViewsPerVideo,
    [t.avgViewsPerMonth]: result.avgViewsPerMonth,
    [t.growthRate]: result.viewGrowthRate.toFixed(2),
    [t.shortsPct]: result.formatDistribution.shorts.toFixed(1),
    [t.regularPct]: result.formatDistribution.regular.toFixed(1),
    [t.longPct]: result.formatDistribution.long.toFixed(1),
    [t.monthlyRevenueMin]: result.estimatedMonthlyRevenue.low.toFixed(2),
    [t.monthlyRevenueMid]: result.estimatedMonthlyRevenue.mid.toFixed(2),
    [t.monthlyRevenueMax]: result.estimatedMonthlyRevenue.high.toFixed(2),
    [t.sponsorIntegrationMin]: result.sponsorshipRates.integration.low.toFixed(2),
    [t.sponsorIntegrationMax]: result.sponsorshipRates.integration.high.toFixed(2),
    [t.sponsorDedicatedMin]: result.sponsorshipRates.dedicated.low.toFixed(2),
    [t.sponsorDedicatedMax]: result.sponsorshipRates.dedicated.high.toFixed(2),
  }];

  const csv = Papa.unparse(csvData);
  const filename = `${sanitizeFilename(result.channelTitle)}_revenue_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportRevenueProjectionsCSV(result: ChannelRevenueAnalysis, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  const projections = [
    result.projections.threeMonth,
    result.projections.sixMonth,
    result.projections.twelveMonth,
  ];

  const csvData = projections.map((p) => ({
    [t.period]: p.period,
    [t.estViews]: p.estimatedViews,
    [t.revenueMin]: p.estimatedRevenue.low.toFixed(2),
    [t.revenueMid]: p.estimatedRevenue.mid.toFixed(2),
    [t.revenueMax]: p.estimatedRevenue.high.toFixed(2),
    [t.growthApplied]: p.growthApplied.toFixed(2),
  }));

  const csv = Papa.unparse(csvData);
  const filename = `${sanitizeFilename(result.channelTitle)}_projections_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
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

export function exportTrendingThumbnailsCSV(
  videos: TrendingVideo[],
  region: string,
  category: string,
  locale: Locale = 'es'
): void {
  const t = getTranslations(locale);
  const csvData = videos.map((v, index) => ({
    [t.position]: index + 1,
    [t.videoId]: v.videoId,
    [t.title]: v.title,
    [t.channel]: v.channelName,
    [t.channelId]: v.channelId,
    [t.views]: v.viewCount,
    [t.published]: new Date(v.publishedAt).toISOString().split('T')[0],
    [t.duration]: v.duration,
    [t.category]: v.categoryId,
    [t.region]: region,
    [t.categoryFilter]: category,
    [t.thumbnailUrl]: v.thumbnailUrl,
  }));

  const csv = Papa.unparse(csvData);
  const filename = `trending_${region}_${category}_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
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

export function exportThumbnailAnalysisCSV(analysis: ThumbnailAnalysis, locale: Locale = 'es'): void {
  const t = getTranslations(locale);
  const csvData = [{
    [t.videoId]: analysis.videoId || t.custom,
    [t.dominantColor]: analysis.dominantColor,
    [t.palette]: analysis.paletteColors.join('; '),
    [t.recommendedText]: analysis.textColorRecommendation,
    [t.contrastRatio]: analysis.contrastRatio?.toFixed(2) || t.na,
  }];

  const csv = Papa.unparse(csvData);
  const filename = `thumbnail_analysis_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

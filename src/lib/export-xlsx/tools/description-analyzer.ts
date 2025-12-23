/**
 * Description Analyzer XLSX Export
 * Generates branded Excel workbooks for single video and channel analysis
 */

import type {
  SingleDescriptionResult,
  ChannelDescriptionAnalysis,
} from '@/types/descriptionAnalyzer';
import {
  createCreatixWorkbook,
  addBrandedSheet,
  addDataRows,
  addBrandedFooter,
  type ColumnDefinition,
} from '../core/workbook';
import { NUMBER_FORMATS, COLUMN_WIDTHS } from '../core/styles';
import { generateFilename } from '../core/utils';

/**
 * Export Single Video Description Analysis to XLSX
 */
export async function exportDescriptionSingleXlsx(
  result: SingleDescriptionResult,
  locale: 'es' | 'en' = 'es'
): Promise<void> {
  const t = getTranslations(locale);

  const workbook = await createCreatixWorkbook({
    toolName: 'Description Analyzer',
    locale,
  });

  // 1. Summary Sheet
  addSingleSummarySheet(workbook, result, t);

  // 2. SEO Breakdown Sheet
  addSeoBreakdownSheet(workbook, result, t);

  // 3. Keywords Sheet
  if (result.keywords.length > 0) {
    addKeywordsSheet(workbook, result, t);
  }

  const filename = generateFilename(`description-${result.videoId}`);
  const { downloadWorkbook } = await import('../core/workbook');
  await downloadWorkbook(workbook, filename);
}

/**
 * Export Channel Description Analysis to XLSX
 */
export async function exportDescriptionChannelXlsx(
  result: ChannelDescriptionAnalysis,
  locale: 'es' | 'en' = 'es'
): Promise<void> {
  const t = getTranslations(locale);

  const workbook = await createCreatixWorkbook({
    toolName: 'Description Analyzer',
    locale,
  });

  // 1. Summary Sheet
  addChannelSummarySheet(workbook, result, t);

  // 2. Pattern Statistics Sheet
  addPatternStatsSheet(workbook, result, t);

  // 3. Top Performing Sheet
  if (result.topPerformingDescriptions.length > 0) {
    addTopPerformingSheet(workbook, result, t);
  }

  // 4. Worst Performing Sheet
  if (result.worstPerformingDescriptions.length > 0) {
    addWorstPerformingSheet(workbook, result, t);
  }

  // 5. Keywords Sheet
  if (result.commonKeywords.length > 0) {
    addChannelKeywordsSheet(workbook, result, t);
  }

  // 6. CTA Patterns Sheet
  if (result.ctaPatterns.length > 0) {
    addCtaPatternsSheet(workbook, result, t);
  }

  const filename = generateFilename(`descriptions-${result.channelTitle.replace(/[^a-zA-Z0-9]/g, '-')}`);
  const { downloadWorkbook } = await import('../core/workbook');
  await downloadWorkbook(workbook, filename);
}

// Helper functions for single video analysis

function addSingleSummarySheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  result: SingleDescriptionResult,
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: t.property, key: 'property', width: COLUMN_WIDTHS.large },
    { header: t.value, key: 'value', width: COLUMN_WIDTHS.extraLarge, alignment: 'left' },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.summary,
    title: t.descriptionAnalysis,
    subtitle: `${t.generatedOn} ${new Date().toLocaleDateString()}`,
    columns,
    freezeRow: 5,
    autoFilter: false,
  });

  const summaryData = [
    { property: t.title, value: result.title },
    { property: t.channel, value: result.channelTitle },
    { property: t.videoId, value: result.videoId },
    { property: t.publishedAt, value: new Date(result.publishedAt).toLocaleDateString() },
    { property: t.views, value: result.viewCount.toLocaleString() },
    { property: t.likes, value: result.likeCount.toLocaleString() },
    { property: t.comments, value: result.commentCount.toLocaleString() },
    { property: t.wordCount, value: result.wordCount.toString() },
    { property: t.descriptionLength, value: `${result.descriptionLength} ${t.characters}` },
    { property: t.seoScore, value: `${result.seoScore.overall}/100` },
    { property: t.fleschKincaid, value: result.readability.fleschKincaid.toFixed(1) },
    { property: t.gradeLevel, value: result.readability.gradeLevel },
    { property: t.readingTime, value: result.readability.readingTime },
    { property: t.difficulty, value: translateDifficulty(result.readability.difficulty, t) },
  ];

  addDataRows(worksheet, summaryData, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, 22, 2);
}

function addSeoBreakdownSheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  result: SingleDescriptionResult,
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: t.category, key: 'category', width: COLUMN_WIDTHS.large },
    { header: t.score, key: 'score', width: COLUMN_WIDTHS.small, alignment: 'center', format: NUMBER_FORMATS.number },
    { header: t.maxScore, key: 'maxScore', width: COLUMN_WIDTHS.small, alignment: 'center', format: NUMBER_FORMATS.number },
    { header: t.percentage, key: 'percentage', width: COLUMN_WIDTHS.medium, alignment: 'center', format: NUMBER_FORMATS.percentage },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.seoBreakdown,
    title: t.seoBreakdown,
    columns,
    freezeRow: 5,
    autoFilter: false,
  });

  const breakdownData = [
    {
      category: t.length,
      score: result.seoScore.breakdown.length.score,
      maxScore: result.seoScore.breakdown.length.maxScore,
      percentage: result.seoScore.breakdown.length.score / result.seoScore.breakdown.length.maxScore,
    },
    {
      category: t.keywords,
      score: result.seoScore.breakdown.keywords.score,
      maxScore: result.seoScore.breakdown.keywords.maxScore,
      percentage: result.seoScore.breakdown.keywords.score / result.seoScore.breakdown.keywords.maxScore,
    },
    {
      category: t.links,
      score: result.seoScore.breakdown.links.score,
      maxScore: result.seoScore.breakdown.links.maxScore,
      percentage: result.seoScore.breakdown.links.score / result.seoScore.breakdown.links.maxScore,
    },
    {
      category: t.hashtags,
      score: result.seoScore.breakdown.hashtags.score,
      maxScore: result.seoScore.breakdown.hashtags.maxScore,
      percentage: result.seoScore.breakdown.hashtags.score / result.seoScore.breakdown.hashtags.maxScore,
    },
    {
      category: t.timestamps,
      score: result.seoScore.breakdown.timestamps.score,
      maxScore: result.seoScore.breakdown.timestamps.maxScore,
      percentage: result.seoScore.breakdown.timestamps.score / result.seoScore.breakdown.timestamps.maxScore,
    },
    {
      category: t.cta,
      score: result.seoScore.breakdown.cta.score,
      maxScore: result.seoScore.breakdown.cta.maxScore,
      percentage: result.seoScore.breakdown.cta.score / result.seoScore.breakdown.cta.maxScore,
    },
    {
      category: t.total,
      score: result.seoScore.overall,
      maxScore: 100,
      percentage: result.seoScore.overall / 100,
    },
  ];

  const endRow = addDataRows(worksheet, breakdownData, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, endRow + 2, columns.length);
}

function addKeywordsSheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  result: SingleDescriptionResult,
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: '#', key: 'rank', width: COLUMN_WIDTHS.tiny, alignment: 'center' },
    { header: t.keyword, key: 'word', width: COLUMN_WIDTHS.large },
    { header: t.count, key: 'count', width: COLUMN_WIDTHS.small, alignment: 'center', format: NUMBER_FORMATS.number },
    { header: t.relevance, key: 'relevance', width: COLUMN_WIDTHS.medium, alignment: 'center', format: NUMBER_FORMATS.percentage },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.extractedKeywords,
    title: t.extractedKeywords,
    columns,
    freezeRow: 5,
    autoFilter: true,
  });

  const keywordsData = result.keywords.map((kw, i) => ({
    rank: i + 1,
    word: kw.word,
    count: kw.count,
    relevance: kw.relevance,
  }));

  const endRow = addDataRows(worksheet, keywordsData, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, endRow + 2, columns.length);
}

// Helper functions for channel analysis

function addChannelSummarySheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  result: ChannelDescriptionAnalysis,
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: t.metric, key: 'metric', width: COLUMN_WIDTHS.large },
    { header: t.value, key: 'value', width: COLUMN_WIDTHS.large, alignment: 'right' },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.summary,
    title: `${t.channelDescriptionAnalysis}`,
    subtitle: `${result.channelTitle} - ${t.generatedOn} ${new Date().toLocaleDateString()}`,
    columns,
    freezeRow: 5,
    autoFilter: false,
  });

  const summaryData = [
    { metric: t.channelName, value: result.channelTitle },
    { metric: t.videosAnalyzed, value: result.totalVideosAnalyzed.toLocaleString() },
    { metric: t.avgSeoScore, value: `${result.avgSEOScore}/100` },
    { metric: t.avgDescLength, value: result.avgDescriptionLength.toFixed(0) },
    { metric: t.avgWordCount, value: result.avgWordCount.toFixed(0) },
    { metric: `${t.withLinks} %`, value: `${result.descriptionsWithLinks.percentage}%` },
    { metric: `${t.withTimestamps} %`, value: `${result.descriptionsWithTimestamps.percentage}%` },
    { metric: `${t.withHashtags} %`, value: `${result.descriptionsWithHashtags.percentage}%` },
    { metric: `${t.withCta} %`, value: `${result.descriptionsWithCTA.percentage}%` },
  ];

  addDataRows(worksheet, summaryData, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, 16, 2);
}

function addPatternStatsSheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  result: ChannelDescriptionAnalysis,
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: t.pattern, key: 'pattern', width: COLUMN_WIDTHS.large },
    { header: t.count, key: 'count', width: COLUMN_WIDTHS.small, alignment: 'center', format: NUMBER_FORMATS.number },
    { header: t.percentage, key: 'percentage', width: COLUMN_WIDTHS.medium, alignment: 'center', format: NUMBER_FORMATS.percentage },
    { header: t.avgViews, key: 'avgViews', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.number },
    { header: t.performanceMultiplier, key: 'multiplier', width: COLUMN_WIDTHS.medium, alignment: 'center' },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.patternStatistics,
    title: t.patternStatistics,
    columns,
    freezeRow: 5,
    autoFilter: false,
  });

  const patternsData = [
    {
      pattern: t.withLinks,
      count: result.descriptionsWithLinks.count,
      percentage: result.descriptionsWithLinks.percentage / 100,
      avgViews: result.descriptionsWithLinks.avgViews,
      multiplier: `${result.descriptionsWithLinks.performanceMultiplier >= 1 ? '+' : ''}${Math.round((result.descriptionsWithLinks.performanceMultiplier - 1) * 100)}%`,
    },
    {
      pattern: t.withTimestamps,
      count: result.descriptionsWithTimestamps.count,
      percentage: result.descriptionsWithTimestamps.percentage / 100,
      avgViews: result.descriptionsWithTimestamps.avgViews,
      multiplier: `${result.descriptionsWithTimestamps.performanceMultiplier >= 1 ? '+' : ''}${Math.round((result.descriptionsWithTimestamps.performanceMultiplier - 1) * 100)}%`,
    },
    {
      pattern: t.withHashtags,
      count: result.descriptionsWithHashtags.count,
      percentage: result.descriptionsWithHashtags.percentage / 100,
      avgViews: result.descriptionsWithHashtags.avgViews,
      multiplier: `${result.descriptionsWithHashtags.performanceMultiplier >= 1 ? '+' : ''}${Math.round((result.descriptionsWithHashtags.performanceMultiplier - 1) * 100)}%`,
    },
    {
      pattern: t.withCta,
      count: result.descriptionsWithCTA.count,
      percentage: result.descriptionsWithCTA.percentage / 100,
      avgViews: result.descriptionsWithCTA.avgViews,
      multiplier: `${result.descriptionsWithCTA.performanceMultiplier >= 1 ? '+' : ''}${Math.round((result.descriptionsWithCTA.performanceMultiplier - 1) * 100)}%`,
    },
  ];

  const endRow = addDataRows(worksheet, patternsData, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, endRow + 2, columns.length);
}

function addTopPerformingSheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  result: ChannelDescriptionAnalysis,
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: '#', key: 'rank', width: COLUMN_WIDTHS.tiny, alignment: 'center' },
    { header: t.title, key: 'title', width: COLUMN_WIDTHS.extraLarge },
    { header: t.views, key: 'views', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.number },
    { header: t.seoScore, key: 'seoScore', width: COLUMN_WIDTHS.small, alignment: 'center', format: NUMBER_FORMATS.number },
    { header: t.wordCount, key: 'wordCount', width: COLUMN_WIDTHS.small, alignment: 'center', format: NUMBER_FORMATS.number },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.topPerforming,
    title: t.topPerforming,
    columns,
    freezeRow: 5,
    autoFilter: true,
  });

  const videosData = result.topPerformingDescriptions.map((video, i) => ({
    rank: i + 1,
    title: video.title,
    views: video.viewCount,
    seoScore: video.seoScore,
    wordCount: video.wordCount,
  }));

  const endRow = addDataRows(worksheet, videosData, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, endRow + 2, columns.length);
}

function addWorstPerformingSheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  result: ChannelDescriptionAnalysis,
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: '#', key: 'rank', width: COLUMN_WIDTHS.tiny, alignment: 'center' },
    { header: t.title, key: 'title', width: COLUMN_WIDTHS.extraLarge },
    { header: t.views, key: 'views', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.number },
    { header: t.seoScore, key: 'seoScore', width: COLUMN_WIDTHS.small, alignment: 'center', format: NUMBER_FORMATS.number },
    { header: t.wordCount, key: 'wordCount', width: COLUMN_WIDTHS.small, alignment: 'center', format: NUMBER_FORMATS.number },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.worstPerforming,
    title: t.worstPerforming,
    columns,
    freezeRow: 5,
    autoFilter: true,
  });

  const videosData = result.worstPerformingDescriptions.map((video, i) => ({
    rank: i + 1,
    title: video.title,
    views: video.viewCount,
    seoScore: video.seoScore,
    wordCount: video.wordCount,
  }));

  const endRow = addDataRows(worksheet, videosData, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, endRow + 2, columns.length);
}

function addChannelKeywordsSheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  result: ChannelDescriptionAnalysis,
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: '#', key: 'rank', width: COLUMN_WIDTHS.tiny, alignment: 'center' },
    { header: t.keyword, key: 'keyword', width: COLUMN_WIDTHS.large },
    { header: t.count, key: 'count', width: COLUMN_WIDTHS.small, alignment: 'center', format: NUMBER_FORMATS.number },
    { header: t.percentage, key: 'percentage', width: COLUMN_WIDTHS.medium, alignment: 'center', format: NUMBER_FORMATS.percentage },
    { header: t.avgViews, key: 'avgViews', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.number },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.commonKeywords,
    title: t.commonKeywords,
    columns,
    freezeRow: 5,
    autoFilter: true,
  });

  const keywordsData = result.commonKeywords.map((kw, i) => ({
    rank: i + 1,
    keyword: kw.keyword,
    count: kw.count,
    percentage: kw.percentage / 100,
    avgViews: kw.avgViews,
  }));

  const endRow = addDataRows(worksheet, keywordsData, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, endRow + 2, columns.length);
}

function addCtaPatternsSheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  result: ChannelDescriptionAnalysis,
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: t.ctaType, key: 'type', width: COLUMN_WIDTHS.medium },
    { header: t.phrase, key: 'phrase', width: COLUMN_WIDTHS.extraLarge },
    { header: t.count, key: 'count', width: COLUMN_WIDTHS.small, alignment: 'center', format: NUMBER_FORMATS.number },
    { header: t.avgViews, key: 'avgViews', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.number },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.ctaPatterns,
    title: t.ctaPatterns,
    columns,
    freezeRow: 5,
    autoFilter: true,
  });

  const ctaData = result.ctaPatterns.map((cta) => ({
    type: cta.type.charAt(0).toUpperCase() + cta.type.slice(1),
    phrase: cta.phrase,
    count: cta.count,
    avgViews: cta.avgViews,
  }));

  const endRow = addDataRows(worksheet, ctaData, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, endRow + 2, columns.length);
}

function translateDifficulty(
  difficulty: 'easy' | 'medium' | 'hard',
  t: Translations
): string {
  const map = {
    easy: t.easy,
    medium: t.medium,
    hard: t.hard,
  };
  return map[difficulty] || difficulty;
}

interface Translations {
  summary: string;
  descriptionAnalysis: string;
  channelDescriptionAnalysis: string;
  generatedOn: string;
  property: string;
  value: string;
  metric: string;
  title: string;
  channel: string;
  videoId: string;
  publishedAt: string;
  views: string;
  likes: string;
  comments: string;
  wordCount: string;
  descriptionLength: string;
  characters: string;
  seoScore: string;
  seoBreakdown: string;
  category: string;
  score: string;
  maxScore: string;
  percentage: string;
  total: string;
  length: string;
  keywords: string;
  links: string;
  hashtags: string;
  timestamps: string;
  cta: string;
  extractedKeywords: string;
  keyword: string;
  count: string;
  relevance: string;
  fleschKincaid: string;
  gradeLevel: string;
  readingTime: string;
  difficulty: string;
  easy: string;
  medium: string;
  hard: string;
  channelName: string;
  videosAnalyzed: string;
  avgSeoScore: string;
  avgDescLength: string;
  avgWordCount: string;
  patternStatistics: string;
  pattern: string;
  avgViews: string;
  performanceMultiplier: string;
  withLinks: string;
  withTimestamps: string;
  withHashtags: string;
  withCta: string;
  topPerforming: string;
  worstPerforming: string;
  commonKeywords: string;
  ctaPatterns: string;
  ctaType: string;
  phrase: string;
}

function getTranslations(locale: 'es' | 'en'): Translations {
  if (locale === 'es') {
    return {
      summary: 'Resumen',
      descriptionAnalysis: 'Análisis de Descripción',
      channelDescriptionAnalysis: 'Análisis de Descripciones del Canal',
      generatedOn: 'Generado el',
      property: 'Propiedad',
      value: 'Valor',
      metric: 'Métrica',
      title: 'Título',
      channel: 'Canal',
      videoId: 'ID del Video',
      publishedAt: 'Publicado',
      views: 'Vistas',
      likes: 'Likes',
      comments: 'Comentarios',
      wordCount: 'Palabras',
      descriptionLength: 'Longitud de Descripción',
      characters: 'caracteres',
      seoScore: 'Puntuación SEO',
      seoBreakdown: 'Desglose SEO',
      category: 'Categoría',
      score: 'Puntos',
      maxScore: 'Máximo',
      percentage: 'Porcentaje',
      total: 'Total',
      length: 'Longitud',
      keywords: 'Palabras Clave',
      links: 'Enlaces',
      hashtags: 'Hashtags',
      timestamps: 'Marcas de Tiempo',
      cta: 'CTA',
      extractedKeywords: 'Palabras Clave',
      keyword: 'Palabra',
      count: 'Cantidad',
      relevance: 'Relevancia',
      fleschKincaid: 'Flesch-Kincaid',
      gradeLevel: 'Nivel de Grado',
      readingTime: 'Tiempo de Lectura',
      difficulty: 'Dificultad',
      easy: 'Fácil',
      medium: 'Medio',
      hard: 'Difícil',
      channelName: 'Nombre del Canal',
      videosAnalyzed: 'Videos Analizados',
      avgSeoScore: 'Puntuación SEO Promedio',
      avgDescLength: 'Longitud Promedio',
      avgWordCount: 'Palabras Promedio',
      patternStatistics: 'Estadísticas de Patrones',
      pattern: 'Patrón',
      avgViews: 'Vistas Promedio',
      performanceMultiplier: 'Multiplicador',
      withLinks: 'Con Enlaces',
      withTimestamps: 'Con Marcas de Tiempo',
      withHashtags: 'Con Hashtags',
      withCta: 'Con CTA',
      topPerforming: 'Mejor Rendimiento',
      worstPerforming: 'Peor Rendimiento',
      commonKeywords: 'Keywords Comunes',
      ctaPatterns: 'Patrones CTA',
      ctaType: 'Tipo',
      phrase: 'Frase',
    };
  }

  return {
    summary: 'Summary',
    descriptionAnalysis: 'Description Analysis',
    channelDescriptionAnalysis: 'Channel Descriptions Analysis',
    generatedOn: 'Generated on',
    property: 'Property',
    value: 'Value',
    metric: 'Metric',
    title: 'Title',
    channel: 'Channel',
    videoId: 'Video ID',
    publishedAt: 'Published',
    views: 'Views',
    likes: 'Likes',
    comments: 'Comments',
    wordCount: 'Words',
    descriptionLength: 'Description Length',
    characters: 'characters',
    seoScore: 'SEO Score',
    seoBreakdown: 'SEO Breakdown',
    category: 'Category',
    score: 'Score',
    maxScore: 'Max',
    percentage: 'Percentage',
    total: 'Total',
    length: 'Length',
    keywords: 'Keywords',
    links: 'Links',
    hashtags: 'Hashtags',
    timestamps: 'Timestamps',
    cta: 'CTA',
    extractedKeywords: 'Keywords',
    keyword: 'Keyword',
    count: 'Count',
    relevance: 'Relevance',
    fleschKincaid: 'Flesch-Kincaid',
    gradeLevel: 'Grade Level',
    readingTime: 'Reading Time',
    difficulty: 'Difficulty',
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard',
    channelName: 'Channel Name',
    videosAnalyzed: 'Videos Analyzed',
    avgSeoScore: 'Average SEO Score',
    avgDescLength: 'Average Length',
    avgWordCount: 'Average Words',
    patternStatistics: 'Pattern Statistics',
    pattern: 'Pattern',
    avgViews: 'Average Views',
    performanceMultiplier: 'Multiplier',
    withLinks: 'With Links',
    withTimestamps: 'With Timestamps',
    withHashtags: 'With Hashtags',
    withCta: 'With CTA',
    topPerforming: 'Top Performing',
    worstPerforming: 'Worst Performing',
    commonKeywords: 'Common Keywords',
    ctaPatterns: 'CTA Patterns',
    ctaType: 'Type',
    phrase: 'Phrase',
  };
}

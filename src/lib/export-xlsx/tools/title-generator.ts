/**
 * Title Generator XLSX Export
 * Generates a branded Excel workbook with pattern analysis and templates
 */

import type { ExtendedTitleAnalysis, TitleTemplate } from '@/types/titleGenerator';
import {
  createCreatixWorkbook,
  addBrandedSheet,
  addDataRows,
  addBrandedFooter,
  downloadWorkbook,
  type ColumnDefinition,
} from '../core/workbook';
import { NUMBER_FORMATS, COLUMN_WIDTHS } from '../core/styles';
import { generateFilename } from '../core/utils';

/**
 * Export Title Generator data to XLSX
 */
export async function exportTitleGeneratorXlsx(
  analysis: ExtendedTitleAnalysis,
  templates: TitleTemplate[],
  locale: 'es' | 'en' = 'es'
): Promise<void> {
  const t = getTranslations(locale);
  const channelName = analysis.channelTitle;

  // Create workbook
  const workbook = await createCreatixWorkbook({
    toolName: 'Title Generator',
    channelName,
    locale,
  });

  // 1. Summary Sheet
  addSummarySheet(workbook, analysis, t);

  // 2. Patterns Sheet
  addPatternsSheet(workbook, analysis, t);

  // 3. Power Words Sheet
  addPowerWordsSheet(workbook, analysis, t);

  // 4. Top Titles Sheet
  addTopTitlesSheet(workbook, analysis, t);

  // 5. Templates Sheet
  addTemplatesSheet(workbook, templates, t);

  // Download
  const filename = generateFilename('title-generator', channelName);
  await downloadWorkbook(workbook, filename);
}

/**
 * Add Summary sheet with analysis overview
 */
function addSummarySheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  analysis: ExtendedTitleAnalysis,
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: t.metric, key: 'metric', width: COLUMN_WIDTHS.large },
    { header: t.value, key: 'value', width: COLUMN_WIDTHS.large, alignment: 'right' },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.summary,
    title: `${analysis.channelTitle} - ${t.titleAnalysis}`,
    subtitle: `${t.generatedOn} ${new Date().toLocaleDateString()}`,
    columns,
    freezeRow: 5,
    autoFilter: false,
  });

  // Summary metrics
  const summaryData = [
    { metric: t.videosAnalyzed, value: analysis.totalVideosAnalyzed.toLocaleString() },
    { metric: t.avgTitleLength, value: `${Math.round(analysis.avgTitleLength)} ${t.characters}` },
    { metric: t.optimalLength, value: `${analysis.optimalTitleLength.min}-${analysis.optimalTitleLength.max} ${t.characters}` },
    { metric: t.channelAvgViews, value: Math.round(analysis.channelAverageViews).toLocaleString() },
  ];

  addDataRows(worksheet, summaryData, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, 12, 2);
}

/**
 * Add Patterns sheet with pattern statistics
 */
function addPatternsSheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  analysis: ExtendedTitleAnalysis,
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: t.pattern, key: 'pattern', width: COLUMN_WIDTHS.large },
    { header: t.count, key: 'count', width: COLUMN_WIDTHS.small, alignment: 'center', format: NUMBER_FORMATS.number },
    { header: t.percentage, key: 'percentage', width: COLUMN_WIDTHS.small, alignment: 'center', format: NUMBER_FORMATS.percentage },
    { header: t.avgViews, key: 'avgViews', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.number },
    { header: t.performanceMultiplier, key: 'multiplier', width: COLUMN_WIDTHS.medium, alignment: 'center' },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.patterns,
    title: t.patternAnalysis,
    columns,
    freezeRow: 5,
    autoFilter: true,
  });

  // Pattern data
  const patternData = [
    {
      pattern: t.titlesWithNumbers,
      count: analysis.titlesWithNumbers.count,
      percentage: analysis.titlesWithNumbers.percentage / 100,
      avgViews: Math.round(analysis.titlesWithNumbers.avgViews),
      multiplier: `${analysis.titlesWithNumbers.performanceMultiplier.toFixed(2)}x`,
    },
    {
      pattern: t.titlesWithQuestions,
      count: analysis.titlesWithQuestions.count,
      percentage: analysis.titlesWithQuestions.percentage / 100,
      avgViews: Math.round(analysis.titlesWithQuestions.avgViews),
      multiplier: `${analysis.titlesWithQuestions.performanceMultiplier.toFixed(2)}x`,
    },
    {
      pattern: t.titlesWithEmojis,
      count: analysis.titlesWithEmojis.count,
      percentage: analysis.titlesWithEmojis.percentage / 100,
      avgViews: Math.round(analysis.titlesWithEmojis.avgViews),
      multiplier: `${analysis.titlesWithEmojis.performanceMultiplier.toFixed(2)}x`,
    },
    {
      pattern: t.titlesWithColons,
      count: analysis.titlesWithColons.count,
      percentage: analysis.titlesWithColons.percentage / 100,
      avgViews: Math.round(analysis.titlesWithColons.avgViews),
      multiplier: `${analysis.titlesWithColons.performanceMultiplier.toFixed(2)}x`,
    },
    {
      pattern: t.titlesWithBrackets,
      count: analysis.titlesWithBrackets.count,
      percentage: analysis.titlesWithBrackets.percentage / 100,
      avgViews: Math.round(analysis.titlesWithBrackets.avgViews),
      multiplier: `${analysis.titlesWithBrackets.performanceMultiplier.toFixed(2)}x`,
    },
  ];

  // Sort by performance multiplier descending
  patternData.sort((a, b) => parseFloat(b.multiplier) - parseFloat(a.multiplier));

  const endRow = addDataRows(worksheet, patternData, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, endRow + 2, columns.length);
}

/**
 * Add Power Words sheet
 */
function addPowerWordsSheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  analysis: ExtendedTitleAnalysis,
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: '#', key: 'rank', width: COLUMN_WIDTHS.tiny, alignment: 'center' },
    { header: t.word, key: 'word', width: COLUMN_WIDTHS.medium },
    { header: t.category, key: 'category', width: COLUMN_WIDTHS.medium },
    { header: t.count, key: 'count', width: COLUMN_WIDTHS.small, alignment: 'center', format: NUMBER_FORMATS.number },
    { header: t.avgViews, key: 'avgViews', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.number },
    { header: t.performanceMultiplier, key: 'multiplier', width: COLUMN_WIDTHS.medium, alignment: 'center' },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.powerWords,
    title: t.powerWords,
    subtitle: `${analysis.powerWords.length} ${t.wordsFound}`,
    columns,
    freezeRow: 5,
    autoFilter: true,
  });

  // Power words data sorted by performance
  const powerWordsData = analysis.powerWords
    .slice()
    .sort((a, b) => b.performanceMultiplier - a.performanceMultiplier)
    .map((pw, i) => ({
      rank: i + 1,
      word: pw.word,
      category: translateCategory(pw.category, t),
      count: pw.count,
      avgViews: Math.round(pw.avgViews),
      multiplier: `${pw.performanceMultiplier.toFixed(2)}x`,
    }));

  const endRow = addDataRows(worksheet, powerWordsData, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, endRow + 2, columns.length);
}

/**
 * Add Top Titles sheet
 */
function addTopTitlesSheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  analysis: ExtendedTitleAnalysis,
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: '#', key: 'rank', width: COLUMN_WIDTHS.tiny, alignment: 'center' },
    { header: t.title, key: 'title', width: COLUMN_WIDTHS.title },
    { header: t.views, key: 'views', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.number },
    { header: t.publishedDate, key: 'published', width: COLUMN_WIDTHS.medium },
    { header: 'URL', key: 'url', width: COLUMN_WIDTHS.url, isLink: true },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.topTitles,
    title: t.topPerformingTitles,
    columns,
    freezeRow: 5,
    autoFilter: false,
  });

  // Top titles data
  const topTitlesData = analysis.topPerformingTitles.map((tt, i) => ({
    rank: i + 1,
    title: tt.title,
    views: tt.viewCount,
    published: new Date(tt.publishedAt).toLocaleDateString(),
    url: `https://youtube.com/watch?v=${tt.videoId}`,
  }));

  const endRow = addDataRows(worksheet, topTitlesData, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, endRow + 2, columns.length);
}

/**
 * Add Templates sheet
 */
function addTemplatesSheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  templates: TitleTemplate[],
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: '#', key: 'rank', width: COLUMN_WIDTHS.tiny, alignment: 'center' },
    { header: t.template, key: 'template', width: COLUMN_WIDTHS.title },
    { header: t.examples, key: 'examples', width: COLUMN_WIDTHS.title },
    { header: t.count, key: 'count', width: COLUMN_WIDTHS.small, alignment: 'center', format: NUMBER_FORMATS.number },
    { header: t.avgViews, key: 'avgViews', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.number },
    { header: t.confidence, key: 'confidence', width: COLUMN_WIDTHS.small, alignment: 'center' },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.templates,
    title: t.generatedTemplates,
    subtitle: `${templates.length} ${t.templatesFound}`,
    columns,
    freezeRow: 5,
    autoFilter: true,
  });

  // Templates data sorted by avg views
  const templatesData = templates
    .slice()
    .sort((a, b) => b.avgViews - a.avgViews)
    .map((tpl, i) => ({
      rank: i + 1,
      template: tpl.template,
      examples: tpl.examples.slice(0, 2).join(' | '),
      count: tpl.count,
      avgViews: Math.round(tpl.avgViews),
      confidence: translateConfidence(tpl.confidence, t),
    }));

  const endRow = addDataRows(worksheet, templatesData, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, endRow + 2, columns.length);
}

/**
 * Translate category
 */
function translateCategory(
  category: 'urgency' | 'curiosity' | 'value' | 'emotion' | 'specificity',
  t: Translations
): string {
  const translations: Record<typeof category, string> = {
    urgency: t.categoryUrgency,
    curiosity: t.categoryCuriosity,
    value: t.categoryValue,
    emotion: t.categoryEmotion,
    specificity: t.categorySpecificity,
  };
  return translations[category] || category;
}

/**
 * Translate confidence level
 */
function translateConfidence(
  confidence: 'high' | 'medium' | 'low',
  t: Translations
): string {
  const translations: Record<typeof confidence, string> = {
    high: t.confidenceHigh,
    medium: t.confidenceMedium,
    low: t.confidenceLow,
  };
  return translations[confidence] || confidence;
}

// Translations type
interface Translations {
  summary: string;
  patterns: string;
  powerWords: string;
  topTitles: string;
  templates: string;
  titleAnalysis: string;
  generatedOn: string;
  metric: string;
  value: string;
  videosAnalyzed: string;
  avgTitleLength: string;
  optimalLength: string;
  channelAvgViews: string;
  characters: string;
  pattern: string;
  count: string;
  percentage: string;
  avgViews: string;
  performanceMultiplier: string;
  titlesWithNumbers: string;
  titlesWithQuestions: string;
  titlesWithEmojis: string;
  titlesWithColons: string;
  titlesWithBrackets: string;
  patternAnalysis: string;
  word: string;
  category: string;
  wordsFound: string;
  categoryUrgency: string;
  categoryCuriosity: string;
  categoryValue: string;
  categoryEmotion: string;
  categorySpecificity: string;
  title: string;
  views: string;
  publishedDate: string;
  topPerformingTitles: string;
  template: string;
  examples: string;
  confidence: string;
  generatedTemplates: string;
  templatesFound: string;
  confidenceHigh: string;
  confidenceMedium: string;
  confidenceLow: string;
}

/**
 * Get translations for export
 */
function getTranslations(locale: 'es' | 'en'): Translations {
  if (locale === 'es') {
    return {
      summary: 'Resumen',
      patterns: 'Patrones',
      powerWords: 'Power Words',
      topTitles: 'Top Títulos',
      templates: 'Templates',
      titleAnalysis: 'Análisis de Títulos',
      generatedOn: 'Generado el',
      metric: 'Métrica',
      value: 'Valor',
      videosAnalyzed: 'Videos Analizados',
      avgTitleLength: 'Longitud Promedio de Título',
      optimalLength: 'Longitud Óptima',
      channelAvgViews: 'Vistas Promedio del Canal',
      characters: 'caracteres',
      pattern: 'Patrón',
      count: 'Cantidad',
      percentage: 'Porcentaje',
      avgViews: 'Vistas Promedio',
      performanceMultiplier: 'Multiplicador',
      titlesWithNumbers: 'Con Números',
      titlesWithQuestions: 'Con Preguntas',
      titlesWithEmojis: 'Con Emojis',
      titlesWithColons: 'Con Dos Puntos',
      titlesWithBrackets: 'Con Corchetes',
      patternAnalysis: 'Análisis de Patrones',
      word: 'Palabra',
      category: 'Categoría',
      wordsFound: 'palabras encontradas',
      categoryUrgency: 'Urgencia',
      categoryCuriosity: 'Curiosidad',
      categoryValue: 'Valor',
      categoryEmotion: 'Emoción',
      categorySpecificity: 'Especificidad',
      title: 'Título',
      views: 'Vistas',
      publishedDate: 'Fecha de Publicación',
      topPerformingTitles: 'Títulos con Mejor Rendimiento',
      template: 'Template',
      examples: 'Ejemplos',
      confidence: 'Confianza',
      generatedTemplates: 'Templates Generados',
      templatesFound: 'templates encontrados',
      confidenceHigh: 'Alta',
      confidenceMedium: 'Media',
      confidenceLow: 'Baja',
    };
  }

  return {
    summary: 'Summary',
    patterns: 'Patterns',
    powerWords: 'Power Words',
    topTitles: 'Top Titles',
    templates: 'Templates',
    titleAnalysis: 'Title Analysis',
    generatedOn: 'Generated on',
    metric: 'Metric',
    value: 'Value',
    videosAnalyzed: 'Videos Analyzed',
    avgTitleLength: 'Average Title Length',
    optimalLength: 'Optimal Length',
    channelAvgViews: 'Channel Average Views',
    characters: 'characters',
    pattern: 'Pattern',
    count: 'Count',
    percentage: 'Percentage',
    avgViews: 'Avg Views',
    performanceMultiplier: 'Multiplier',
    titlesWithNumbers: 'With Numbers',
    titlesWithQuestions: 'With Questions',
    titlesWithEmojis: 'With Emojis',
    titlesWithColons: 'With Colons',
    titlesWithBrackets: 'With Brackets',
    patternAnalysis: 'Pattern Analysis',
    word: 'Word',
    category: 'Category',
    wordsFound: 'words found',
    categoryUrgency: 'Urgency',
    categoryCuriosity: 'Curiosity',
    categoryValue: 'Value',
    categoryEmotion: 'Emotion',
    categorySpecificity: 'Specificity',
    title: 'Title',
    views: 'Views',
    publishedDate: 'Published Date',
    topPerformingTitles: 'Top Performing Titles',
    template: 'Template',
    examples: 'Examples',
    confidence: 'Confidence',
    generatedTemplates: 'Generated Templates',
    templatesFound: 'templates found',
    confidenceHigh: 'High',
    confidenceMedium: 'Medium',
    confidenceLow: 'Low',
  };
}

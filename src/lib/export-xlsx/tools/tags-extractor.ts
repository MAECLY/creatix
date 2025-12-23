/**
 * Tags Extractor XLSX Export
 * Generates a branded Excel workbook with tag analysis
 */

import type { ExtendedTagAnalysis, SingleVideoTagsResult } from '@/types/tags';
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
 * Export Channel Tags Analysis to XLSX
 */
export async function exportTagsExtractorXlsx(
  analysis: ExtendedTagAnalysis,
  locale: 'es' | 'en' = 'es'
): Promise<void> {
  const t = getTranslations(locale);
  const channelName = analysis.channelTitle;

  const workbook = await createCreatixWorkbook({
    toolName: 'Tags Extractor',
    channelName,
    locale,
  });

  // 1. Summary Sheet
  addSummarySheet(workbook, analysis, t);

  // 2. Top Tags Sheet
  addTopTagsSheet(workbook, analysis, t);

  // 3. Tag Effectiveness Sheet
  addEffectivenessSheet(workbook, analysis, t);

  const filename = generateFilename('tags-extractor', channelName);
  await downloadWorkbook(workbook, filename);
}

/**
 * Export Single Video Tags to XLSX
 */
export async function exportSingleVideoTagsXlsx(
  result: SingleVideoTagsResult,
  locale: 'es' | 'en' = 'es'
): Promise<void> {
  const t = getTranslations(locale);

  const workbook = await createCreatixWorkbook({
    toolName: 'Video Tags',
    channelName: result.channelTitle,
    locale,
  });

  const columns: ColumnDefinition[] = [
    { header: '#', key: 'index', width: COLUMN_WIDTHS.tiny, alignment: 'center' },
    { header: t.tag, key: 'tag', width: COLUMN_WIDTHS.large },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: 'Tags',
    title: result.title,
    subtitle: `${result.tagCount} tags`,
    columns,
    freezeRow: 5,
    autoFilter: false,
  });

  const tagsData = result.tags.map((tag, i) => ({
    index: i + 1,
    tag,
  }));

  const endRow = addDataRows(worksheet, tagsData, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, endRow + 2, columns.length);

  const filename = generateFilename('video-tags', result.title.substring(0, 30));
  await downloadWorkbook(workbook, filename);
}

function addSummarySheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  analysis: ExtendedTagAnalysis,
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: t.metric, key: 'metric', width: COLUMN_WIDTHS.large },
    { header: t.value, key: 'value', width: COLUMN_WIDTHS.large, alignment: 'right' },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.summary,
    title: `${analysis.channelTitle} - ${t.tagsAnalysis}`,
    subtitle: `${t.generatedOn} ${new Date().toLocaleDateString()}`,
    columns,
    freezeRow: 5,
    autoFilter: false,
  });

  const summaryData = [
    { metric: t.videosAnalyzed, value: analysis.totalVideosAnalyzed.toLocaleString() },
    { metric: t.videosWithTags, value: analysis.videosWithTags.toLocaleString() },
    { metric: t.videosWithoutTags, value: analysis.videosWithoutTags.toLocaleString() },
    { metric: t.uniqueTags, value: analysis.totalUniqueTags.toLocaleString() },
    { metric: t.avgTagsPerVideo, value: analysis.avgTagsPerVideo.toFixed(1) },
  ];

  addDataRows(worksheet, summaryData, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, 12, 2);
}

function addTopTagsSheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  analysis: ExtendedTagAnalysis,
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: '#', key: 'rank', width: COLUMN_WIDTHS.tiny, alignment: 'center' },
    { header: t.tag, key: 'tag', width: COLUMN_WIDTHS.large },
    { header: t.count, key: 'count', width: COLUMN_WIDTHS.small, alignment: 'center', format: NUMBER_FORMATS.number },
    { header: t.percentage, key: 'percentage', width: COLUMN_WIDTHS.small, alignment: 'center', format: NUMBER_FORMATS.percentage },
    { header: t.avgViews, key: 'avgViews', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.number },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.topTags,
    title: t.topTags,
    subtitle: `${analysis.topTags.length} tags`,
    columns,
    freezeRow: 5,
    autoFilter: true,
  });

  const tagsData = analysis.topTags.map((tag, i) => ({
    rank: i + 1,
    tag: tag.tag,
    count: tag.count,
    percentage: tag.percentage / 100,
    avgViews: Math.round(tag.avgViews),
  }));

  const endRow = addDataRows(worksheet, tagsData, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, endRow + 2, columns.length);
}

function addEffectivenessSheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  analysis: ExtendedTagAnalysis,
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: '#', key: 'rank', width: COLUMN_WIDTHS.tiny, alignment: 'center' },
    { header: t.tag, key: 'tag', width: COLUMN_WIDTHS.large },
    { header: t.usageCount, key: 'usageCount', width: COLUMN_WIDTHS.small, alignment: 'center', format: NUMBER_FORMATS.number },
    { header: t.totalViews, key: 'totalViews', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.number },
    { header: t.viewsPerUse, key: 'viewsPerUse', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.number },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.effectiveness,
    title: t.tagEffectiveness,
    columns,
    freezeRow: 5,
    autoFilter: true,
  });

  const effectivenessData = analysis.tagEffectiveness
    .slice()
    .sort((a, b) => b.viewsPerUse - a.viewsPerUse)
    .map((tag, i) => ({
      rank: i + 1,
      tag: tag.tag,
      usageCount: tag.usageCount,
      totalViews: tag.totalViews,
      viewsPerUse: Math.round(tag.viewsPerUse),
    }));

  const endRow = addDataRows(worksheet, effectivenessData, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, endRow + 2, columns.length);
}

interface Translations {
  summary: string;
  topTags: string;
  effectiveness: string;
  tagsAnalysis: string;
  generatedOn: string;
  metric: string;
  value: string;
  videosAnalyzed: string;
  videosWithTags: string;
  videosWithoutTags: string;
  uniqueTags: string;
  avgTagsPerVideo: string;
  count: string;
  percentage: string;
  avgViews: string;
  usageCount: string;
  totalViews: string;
  viewsPerUse: string;
  tagEffectiveness: string;
  tag: string;
}

function getTranslations(locale: 'es' | 'en'): Translations {
  if (locale === 'es') {
    return {
      summary: 'Resumen',
      topTags: 'Top Tags',
      effectiveness: 'Efectividad',
      tagsAnalysis: 'Análisis de Tags',
      generatedOn: 'Generado el',
      metric: 'Métrica',
      value: 'Valor',
      videosAnalyzed: 'Videos Analizados',
      videosWithTags: 'Videos con Tags',
      videosWithoutTags: 'Videos sin Tags',
      uniqueTags: 'Tags Únicos',
      avgTagsPerVideo: 'Promedio de Tags por Video',
      count: 'Cantidad',
      percentage: 'Porcentaje',
      avgViews: 'Vistas Promedio',
      usageCount: 'Usos',
      totalViews: 'Vistas Totales',
      viewsPerUse: 'Vistas por Uso',
      tagEffectiveness: 'Efectividad de Tags',
      tag: 'Tag',
    };
  }

  return {
    summary: 'Summary',
    topTags: 'Top Tags',
    effectiveness: 'Effectiveness',
    tagsAnalysis: 'Tags Analysis',
    generatedOn: 'Generated on',
    metric: 'Metric',
    value: 'Value',
    videosAnalyzed: 'Videos Analyzed',
    videosWithTags: 'Videos with Tags',
    videosWithoutTags: 'Videos without Tags',
    uniqueTags: 'Unique Tags',
    avgTagsPerVideo: 'Avg Tags per Video',
    count: 'Count',
    percentage: 'Percentage',
    avgViews: 'Avg Views',
    usageCount: 'Uses',
    totalViews: 'Total Views',
    viewsPerUse: 'Views per Use',
    tagEffectiveness: 'Tag Effectiveness',
    tag: 'Tag',
  };
}

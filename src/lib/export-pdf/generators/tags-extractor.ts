/**
 * Tags Extractor PDF Export
 * Generates a branded PDF report with tag analysis
 */

import type { ExtendedTagAnalysis, SingleVideoTagsResult } from '@/types/tags';
import { CreatixPDF, PDF_COLORS, formatNumber } from '../core/pdf-document';

interface ExportOptions {
  tier: 'pro' | 'vip';
  locale: 'es' | 'en';
}

/**
 * Export Channel Tags Analysis to PDF
 */
export async function exportTagsExtractorPdf(
  analysis: ExtendedTagAnalysis,
  options: ExportOptions
): Promise<void> {
  const { tier, locale } = options;
  const t = getTranslations(locale);
  const channelName = analysis.channelTitle;

  const pdf = new CreatixPDF({
    title: t.tagsAnalysis,
    subtitle: channelName,
    tier,
    locale,
    channelName,
  });

  // 1. Overview
  pdf.addSection(t.overview, PDF_COLORS.primary);

  pdf.addTable(
    [
      { header: t.metric, dataKey: 'metric', width: 60, align: 'left' },
      { header: t.value, dataKey: 'value', width: 50, align: 'right' },
    ],
    [
      { metric: t.videosAnalyzed, value: analysis.totalVideosAnalyzed.toLocaleString() },
      { metric: t.videosWithTags, value: analysis.videosWithTags.toLocaleString() },
      { metric: t.videosWithoutTags, value: analysis.videosWithoutTags.toLocaleString() },
      { metric: t.uniqueTags, value: analysis.totalUniqueTags.toLocaleString() },
      { metric: t.avgTagsPerVideo, value: analysis.avgTagsPerVideo.toFixed(1) },
    ]
  );

  // 2. Top Tags
  pdf.addSection(t.topTags, PDF_COLORS.secondary);

  pdf.addTable(
    [
      { header: '#', dataKey: 'rank', width: 10, align: 'center' },
      { header: t.tag, dataKey: 'tag', width: 50, align: 'left' },
      { header: t.count, dataKey: 'count', width: 20, align: 'center', format: 'number' },
      { header: '%', dataKey: 'percentage', width: 15, align: 'center', format: 'percentage' },
      { header: t.avgViews, dataKey: 'avgViews', width: 30, align: 'right', format: 'number' },
    ],
    analysis.topTags.slice(0, 25).map((tag, i) => ({
      rank: i + 1,
      tag: tag.tag.length > 30 ? tag.tag.substring(0, 30) + '...' : tag.tag,
      count: tag.count,
      percentage: tag.percentage,
      avgViews: Math.round(tag.avgViews),
    })),
    { compact: true }
  );

  // 3. Tag Effectiveness
  pdf.addSection(t.tagEffectiveness, PDF_COLORS.success);

  const topEffective = analysis.tagEffectiveness
    .slice()
    .sort((a, b) => b.viewsPerUse - a.viewsPerUse)
    .slice(0, 20);

  pdf.addTable(
    [
      { header: '#', dataKey: 'rank', width: 10, align: 'center' },
      { header: t.tag, dataKey: 'tag', width: 50, align: 'left' },
      { header: t.uses, dataKey: 'uses', width: 20, align: 'center', format: 'number' },
      { header: t.viewsPerUse, dataKey: 'viewsPerUse', width: 35, align: 'right', format: 'number' },
    ],
    topEffective.map((tag, i) => ({
      rank: i + 1,
      tag: tag.tag.length > 30 ? tag.tag.substring(0, 30) + '...' : tag.tag,
      uses: tag.usageCount,
      viewsPerUse: Math.round(tag.viewsPerUse),
    })),
    { compact: true }
  );

  const sanitizedName = channelName.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 50);
  const filename = `${sanitizedName}_tags_analysis_${new Date().toISOString().split('T')[0]}.pdf`;
  pdf.save(filename);
}

/**
 * Export Single Video Tags to PDF
 */
export async function exportSingleVideoTagsPdf(
  result: SingleVideoTagsResult,
  options: ExportOptions
): Promise<void> {
  const { tier, locale } = options;
  const t = getTranslations(locale);

  const pdf = new CreatixPDF({
    title: t.videoTags,
    subtitle: result.title,
    tier,
    locale,
    channelName: result.channelTitle,
  });

  // Video info
  pdf.addSection(t.videoInfo, PDF_COLORS.primary);

  pdf.addTable(
    [
      { header: t.metric, dataKey: 'metric', width: 50, align: 'left' },
      { header: t.value, dataKey: 'value', width: 60, align: 'right' },
    ],
    [
      { metric: t.channel, value: result.channelTitle },
      { metric: t.views, value: formatNumber(result.viewCount) },
      { metric: t.likes, value: formatNumber(result.likeCount) },
      { metric: t.comments, value: formatNumber(result.commentCount) },
      { metric: t.tagCount, value: result.tagCount.toString() },
    ]
  );

  // Tags list
  pdf.addSection(`Tags (${result.tagCount})`, PDF_COLORS.secondary);

  // Display tags in a multi-column layout
  const tagsPerColumn = Math.ceil(result.tags.length / 3);
  const tagColumns = [];
  for (let i = 0; i < result.tags.length; i += tagsPerColumn) {
    tagColumns.push(result.tags.slice(i, i + tagsPerColumn));
  }

  // Simple tag list table
  pdf.addTable(
    [
      { header: '#', dataKey: 'index', width: 10, align: 'center' },
      { header: t.tag, dataKey: 'tag', width: 100, align: 'left' },
    ],
    result.tags.map((tag, i) => ({
      index: i + 1,
      tag,
    })),
    { compact: true }
  );

  const sanitizedName = result.title.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 30);
  const filename = `video_tags_${sanitizedName}_${new Date().toISOString().split('T')[0]}.pdf`;
  pdf.save(filename);
}

interface Translations {
  tagsAnalysis: string;
  overview: string;
  metric: string;
  value: string;
  videosAnalyzed: string;
  videosWithTags: string;
  videosWithoutTags: string;
  uniqueTags: string;
  avgTagsPerVideo: string;
  topTags: string;
  count: string;
  avgViews: string;
  tagEffectiveness: string;
  uses: string;
  viewsPerUse: string;
  videoTags: string;
  videoInfo: string;
  channel: string;
  views: string;
  likes: string;
  comments: string;
  tagCount: string;
  tag: string;
}

function getTranslations(locale: 'es' | 'en'): Translations {
  if (locale === 'es') {
    return {
      tagsAnalysis: 'Análisis de Tags',
      overview: 'Resumen General',
      metric: 'Métrica',
      value: 'Valor',
      videosAnalyzed: 'Videos Analizados',
      videosWithTags: 'Videos con Tags',
      videosWithoutTags: 'Videos sin Tags',
      uniqueTags: 'Tags Únicos',
      avgTagsPerVideo: 'Promedio de Tags por Video',
      topTags: 'Top Tags por Frecuencia',
      count: 'Cantidad',
      avgViews: 'Vistas Prom.',
      tagEffectiveness: 'Tags Más Efectivos',
      uses: 'Usos',
      viewsPerUse: 'Vistas por Uso',
      videoTags: 'Tags del Video',
      videoInfo: 'Información del Video',
      channel: 'Canal',
      views: 'Vistas',
      likes: 'Me gusta',
      comments: 'Comentarios',
      tagCount: 'Cantidad de Tags',
      tag: 'Tag',
    };
  }

  return {
    tagsAnalysis: 'Tags Analysis',
    overview: 'Overview',
    metric: 'Metric',
    value: 'Value',
    videosAnalyzed: 'Videos Analyzed',
    videosWithTags: 'Videos with Tags',
    videosWithoutTags: 'Videos without Tags',
    uniqueTags: 'Unique Tags',
    avgTagsPerVideo: 'Avg Tags per Video',
    topTags: 'Top Tags by Frequency',
    count: 'Count',
    avgViews: 'Avg Views',
    tagEffectiveness: 'Most Effective Tags',
    uses: 'Uses',
    viewsPerUse: 'Views per Use',
    videoTags: 'Video Tags',
    videoInfo: 'Video Information',
    channel: 'Channel',
    views: 'Views',
    likes: 'Likes',
    comments: 'Comments',
    tagCount: 'Tag Count',
    tag: 'Tag',
  };
}

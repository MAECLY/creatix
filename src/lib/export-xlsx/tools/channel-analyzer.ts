/**
 * Channel Analyzer XLSX Export
 * Generates a branded Excel workbook with multiple sheets
 */

import type { AnalyticsData } from '@/lib/youtube';
import {
  createCreatixWorkbook,
  addBrandedSheet,
  addDataRows,
  addSummaryRow,
  addBrandedFooter,
  addImageToWorksheet,
  downloadWorkbook,
  type ColumnDefinition,
} from '../core/workbook';
import { NUMBER_FORMATS, COLUMN_WIDTHS } from '../core/styles';
import { formatNumber, formatDuration, parseIsoDuration, generateFilename } from '../core/utils';

interface ChartImages {
  monthlyChart?: string;
  yearlyChart?: string;
}

/**
 * Export Channel Analyzer data to XLSX
 */
export async function exportChannelAnalyzerXlsx(
  data: AnalyticsData,
  locale: 'es' | 'en' = 'es',
  chartImages?: ChartImages
): Promise<void> {
  const t = getTranslations(locale);
  const channelName = data.channel.title;

  // Create workbook
  const workbook = await createCreatixWorkbook({
    toolName: 'Channel Analyzer',
    channelName,
    locale,
  });

  // 1. Summary Sheet
  addSummarySheet(workbook, data, t);

  // 2. Videos Sheet
  addVideosSheet(workbook, data, t);

  // 3. Monthly Stats Sheet with chart
  await addMonthlySheet(workbook, data, t, chartImages?.monthlyChart);

  // 4. Yearly Stats Sheet with chart
  await addYearlySheet(workbook, data, t, chartImages?.yearlyChart);

  // 5. Top 10 Videos Sheet
  addTopVideosSheet(workbook, data, t);

  // Download
  const filename = generateFilename('channel-analyzer', channelName);
  await downloadWorkbook(workbook, filename);
}

/**
 * Add Summary sheet with channel overview
 */
function addSummarySheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  data: AnalyticsData,
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: t.metric, key: 'metric', width: COLUMN_WIDTHS.large },
    { header: t.value, key: 'value', width: COLUMN_WIDTHS.large, alignment: 'right' },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.summary,
    title: `${data.channel.title} - ${t.channelAnalysis}`,
    subtitle: `${t.generatedOn} ${new Date().toLocaleDateString()}`,
    columns,
    freezeRow: 5,
    autoFilter: false,
  });

  // Summary metrics
  const summaryData = [
    { metric: t.subscribers, value: formatNumber(data.channel.subscriberCount) },
    { metric: t.totalVideos, value: formatNumber(data.totalVideos) },
    { metric: t.totalViews, value: formatNumber(data.totalViews) },
    { metric: t.avgViewsPerVideo, value: formatNumber(Math.round(data.avgViews)) },
    { metric: t.totalDuration, value: formatDuration(data.totalDuration) },
    { metric: t.avgDuration, value: formatDuration(Math.round(data.avgDuration)) },
  ];

  addDataRows(worksheet, summaryData, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, 12, 2);
}

/**
 * Add Videos sheet with all videos
 */
function addVideosSheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  data: AnalyticsData,
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: '#', key: 'index', width: COLUMN_WIDTHS.tiny, alignment: 'center' },
    { header: t.title, key: 'title', width: COLUMN_WIDTHS.title },
    { header: t.publishedDate, key: 'published', width: COLUMN_WIDTHS.medium },
    { header: t.views, key: 'views', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.number },
    { header: t.likes, key: 'likes', width: COLUMN_WIDTHS.small, alignment: 'right', format: NUMBER_FORMATS.number },
    { header: t.comments, key: 'comments', width: COLUMN_WIDTHS.small, alignment: 'right', format: NUMBER_FORMATS.number },
    { header: t.duration, key: 'duration', width: COLUMN_WIDTHS.small, alignment: 'center' },
    { header: 'URL', key: 'url', width: COLUMN_WIDTHS.url, isLink: true },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.videos,
    title: t.allVideos,
    subtitle: `${data.videos.length} ${t.videos.toLowerCase()}`,
    columns,
    freezeRow: 5,
    autoFilter: true,
  });

  // Video data
  const videoData = data.videos.map((v, i) => ({
    index: i + 1,
    title: v.title,
    published: new Date(v.publishedAt).toLocaleDateString(),
    views: v.viewCount,
    likes: v.likeCount,
    comments: v.commentCount,
    duration: parseIsoDuration(v.duration),
    url: `https://youtube.com/watch?v=${v.id}`,
  }));

  const endRow = addDataRows(worksheet, videoData, columns, 5, { alternateColors: true });

  // Summary row
  addSummaryRow(
    worksheet,
    {
      index: '',
      title: t.total,
      published: '',
      views: data.totalViews,
      likes: data.videos.reduce((sum, v) => sum + v.likeCount, 0),
      comments: data.videos.reduce((sum, v) => sum + v.commentCount, 0),
      duration: formatDuration(data.totalDuration),
      url: '',
    },
    columns,
    endRow,
    t.total
  );

  addBrandedFooter(worksheet, endRow + 3, columns.length);
}

/**
 * Add Monthly Stats sheet with optional chart
 */
async function addMonthlySheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  data: AnalyticsData,
  t: Translations,
  chartImage?: string
): Promise<void> {
  const columns: ColumnDefinition[] = [
    { header: t.month, key: 'month', width: COLUMN_WIDTHS.medium },
    { header: t.videoCount, key: 'count', width: COLUMN_WIDTHS.small, alignment: 'center', format: NUMBER_FORMATS.number },
    { header: t.totalViews, key: 'totalViews', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.number },
    { header: t.avgViews, key: 'avgViews', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.number },
    { header: t.totalDuration, key: 'totalDuration', width: COLUMN_WIDTHS.medium, alignment: 'right' },
    { header: t.avgDuration, key: 'avgDuration', width: COLUMN_WIDTHS.medium, alignment: 'right' },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.monthlyStats,
    title: t.monthlyStats,
    columns,
    freezeRow: chartImage ? 20 : 5, // More space if we have a chart
    autoFilter: true,
  });

  // Add chart image if available
  let dataStartRow = 5;
  if (chartImage) {
    try {
      await addImageToWorksheet(workbook, worksheet, chartImage, {
        startCol: 1,
        startRow: 5,
        endCol: 7,
        endRow: 18,
      });
      dataStartRow = 20; // Start data after the chart
    } catch (error) {
      console.warn('Failed to add monthly chart to XLSX:', error);
    }
  }

  // Monthly data sorted by date
  const monthlyData = Object.entries(data.monthlyStats)
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([month, stats]) => ({
      month,
      count: stats.count,
      totalViews: stats.totalViews,
      avgViews: Math.round(stats.avgViews),
      totalDuration: formatDuration(stats.totalDuration),
      avgDuration: formatDuration(Math.round(stats.avgDuration)),
    }));

  const endRow = addDataRows(worksheet, monthlyData, columns, dataStartRow, { alternateColors: true });
  addBrandedFooter(worksheet, endRow + 2, columns.length);
}

/**
 * Add Yearly Stats sheet with optional chart
 */
async function addYearlySheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  data: AnalyticsData,
  t: Translations,
  chartImage?: string
): Promise<void> {
  const columns: ColumnDefinition[] = [
    { header: t.year, key: 'year', width: COLUMN_WIDTHS.small },
    { header: t.videoCount, key: 'count', width: COLUMN_WIDTHS.small, alignment: 'center', format: NUMBER_FORMATS.number },
    { header: t.totalViews, key: 'totalViews', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.number },
    { header: t.avgViews, key: 'avgViews', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.number },
    { header: t.totalDuration, key: 'totalDuration', width: COLUMN_WIDTHS.medium, alignment: 'right' },
    { header: t.avgDuration, key: 'avgDuration', width: COLUMN_WIDTHS.medium, alignment: 'right' },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.yearlyStats,
    title: t.yearlyStats,
    columns,
    freezeRow: chartImage ? 20 : 5,
    autoFilter: true,
  });

  // Add chart image if available
  let dataStartRow = 5;
  if (chartImage) {
    try {
      await addImageToWorksheet(workbook, worksheet, chartImage, {
        startCol: 1,
        startRow: 5,
        endCol: 7,
        endRow: 18,
      });
      dataStartRow = 20;
    } catch (error) {
      console.warn('Failed to add yearly chart to XLSX:', error);
    }
  }

  // Yearly data sorted by year
  const yearlyData = Object.entries(data.yearlyStats)
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([year, stats]) => ({
      year,
      count: stats.count,
      totalViews: stats.totalViews,
      avgViews: Math.round(stats.avgViews),
      totalDuration: formatDuration(stats.totalDuration),
      avgDuration: formatDuration(Math.round(stats.avgDuration)),
    }));

  const endRow = addDataRows(worksheet, yearlyData, columns, dataStartRow, { alternateColors: true });
  addBrandedFooter(worksheet, endRow + 2, columns.length);
}

/**
 * Add Top 10 Videos sheet
 */
function addTopVideosSheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  data: AnalyticsData,
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: '#', key: 'rank', width: COLUMN_WIDTHS.tiny, alignment: 'center' },
    { header: t.title, key: 'title', width: COLUMN_WIDTHS.title },
    { header: t.views, key: 'views', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.number },
    { header: t.likes, key: 'likes', width: COLUMN_WIDTHS.small, alignment: 'right', format: NUMBER_FORMATS.number },
    { header: t.comments, key: 'comments', width: COLUMN_WIDTHS.small, alignment: 'right', format: NUMBER_FORMATS.number },
    { header: t.publishedDate, key: 'published', width: COLUMN_WIDTHS.medium },
    { header: 'URL', key: 'url', width: COLUMN_WIDTHS.url, isLink: true },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: 'Top 10',
    title: t.top10Videos,
    columns,
    freezeRow: 5,
    autoFilter: false,
  });

  // Top 10 videos by views
  const topVideos = [...data.videos]
    .sort((a, b) => b.viewCount - a.viewCount)
    .slice(0, 10)
    .map((v, i) => ({
      rank: i + 1,
      title: v.title,
      views: v.viewCount,
      likes: v.likeCount,
      comments: v.commentCount,
      published: new Date(v.publishedAt).toLocaleDateString(),
      url: `https://youtube.com/watch?v=${v.id}`,
    }));

  const endRow = addDataRows(worksheet, topVideos, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, endRow + 2, columns.length);
}

// Translations type
interface Translations {
  summary: string;
  videos: string;
  monthlyStats: string;
  yearlyStats: string;
  channelAnalysis: string;
  generatedOn: string;
  metric: string;
  value: string;
  subscribers: string;
  totalVideos: string;
  totalViews: string;
  avgViewsPerVideo: string;
  totalDuration: string;
  avgDuration: string;
  title: string;
  publishedDate: string;
  views: string;
  likes: string;
  comments: string;
  duration: string;
  allVideos: string;
  total: string;
  month: string;
  year: string;
  videoCount: string;
  avgViews: string;
  top10Videos: string;
}

/**
 * Get translations for export
 */
function getTranslations(locale: 'es' | 'en'): Translations {
  if (locale === 'es') {
    return {
      summary: 'Resumen',
      videos: 'Videos',
      monthlyStats: 'Estadísticas Mensuales',
      yearlyStats: 'Estadísticas Anuales',
      channelAnalysis: 'Análisis de Canal',
      generatedOn: 'Generado el',
      metric: 'Métrica',
      value: 'Valor',
      subscribers: 'Suscriptores',
      totalVideos: 'Total de Videos',
      totalViews: 'Vistas Totales',
      avgViewsPerVideo: 'Vistas Promedio por Video',
      totalDuration: 'Duración Total',
      avgDuration: 'Duración Promedio',
      title: 'Título',
      publishedDate: 'Fecha de Publicación',
      views: 'Vistas',
      likes: 'Me gusta',
      comments: 'Comentarios',
      duration: 'Duración',
      allVideos: 'Todos los Videos',
      total: 'TOTAL',
      month: 'Mes',
      year: 'Año',
      videoCount: 'Videos',
      avgViews: 'Vistas Promedio',
      top10Videos: 'Top 10 Videos por Vistas',
    };
  }

  return {
    summary: 'Summary',
    videos: 'Videos',
    monthlyStats: 'Monthly Stats',
    yearlyStats: 'Yearly Stats',
    channelAnalysis: 'Channel Analysis',
    generatedOn: 'Generated on',
    metric: 'Metric',
    value: 'Value',
    subscribers: 'Subscribers',
    totalVideos: 'Total Videos',
    totalViews: 'Total Views',
    avgViewsPerVideo: 'Avg Views per Video',
    totalDuration: 'Total Duration',
    avgDuration: 'Avg Duration',
    title: 'Title',
    publishedDate: 'Published Date',
    views: 'Views',
    likes: 'Likes',
    comments: 'Comments',
    duration: 'Duration',
    allVideos: 'All Videos',
    total: 'TOTAL',
    month: 'Month',
    year: 'Year',
    videoCount: 'Videos',
    avgViews: 'Avg Views',
    top10Videos: 'Top 10 Videos by Views',
  };
}

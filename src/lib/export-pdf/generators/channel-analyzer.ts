/**
 * Channel Analyzer PDF Export
 * Generates a branded PDF report with charts and optional thumbnails (VIP)
 */

import type { AnalyticsData } from '@/lib/youtube';
import { CreatixPDF, PDF_COLORS, formatNumber, formatDuration } from '../core/pdf-document';
import { captureChart } from '../core/chart-capture';
import { fetchThumbnailBase64 } from '../core/thumbnail-embed';

interface ExportOptions {
  tier: 'pro' | 'vip';
  locale: 'es' | 'en';
  chartElements?: {
    monthlyChart?: HTMLElement | null;
    yearlyChart?: HTMLElement | null;
  };
}

/**
 * Export Channel Analyzer data to PDF
 */
export async function exportChannelAnalyzerPdf(
  data: AnalyticsData,
  options: ExportOptions
): Promise<void> {
  const { tier, locale, chartElements } = options;
  const t = getTranslations(locale);
  const channelName = data.channel.title;

  // Create PDF document
  const pdf = new CreatixPDF({
    title: t.channelAnalysis,
    subtitle: channelName,
    tier,
    locale,
    channelName,
  });

  // 1. Channel Overview Section
  pdf.addSection(t.overview, PDF_COLORS.primary);

  // Summary metrics table
  pdf.addTable(
    [
      { header: t.metric, dataKey: 'metric', width: 50, align: 'left' },
      { header: t.value, dataKey: 'value', width: 50, align: 'right' },
    ],
    [
      { metric: t.subscribers, value: formatNumber(data.channel.subscriberCount) },
      { metric: t.totalVideos, value: formatNumber(data.totalVideos) },
      { metric: t.totalViews, value: formatNumber(data.totalViews) },
      { metric: t.avgViewsPerVideo, value: formatNumber(Math.round(data.avgViews)) },
      { metric: t.totalDuration, value: formatDuration(data.totalDuration) },
      { metric: t.avgDuration, value: formatDuration(Math.round(data.avgDuration)) },
    ]
  );

  // 2. Monthly Stats Chart
  if (chartElements?.monthlyChart) {
    try {
      pdf.addSection(t.monthlyViews, PDF_COLORS.secondary);
      const monthlyChartImage = await captureChart(chartElements.monthlyChart);
      pdf.addChart(monthlyChartImage, {
        caption: t.last12Months,
      });
    } catch (error) {
      console.warn('Failed to capture monthly chart:', error);
    }
  }

  // 3. Monthly Stats Table (last 12 months)
  const monthlyEntries = Object.entries(data.monthlyStats)
    .sort(([a], [b]) => b.localeCompare(a))
    .slice(0, 12)
    .reverse();

  if (monthlyEntries.length > 0) {
    if (!chartElements?.monthlyChart) {
      pdf.addSection(t.monthlyStats, PDF_COLORS.secondary);
    }

    pdf.addTable(
      [
        { header: t.month, dataKey: 'month', width: 30, align: 'left' },
        { header: t.videoCount, dataKey: 'count', width: 20, align: 'center', format: 'number' },
        { header: t.totalViews, dataKey: 'views', width: 35, align: 'right', format: 'number' },
        { header: t.avgViews, dataKey: 'avgViews', width: 35, align: 'right', format: 'number' },
      ],
      monthlyEntries.map(([month, stats]) => ({
        month,
        count: stats.count,
        views: stats.totalViews,
        avgViews: Math.round(stats.avgViews),
      })),
      { compact: true }
    );
  }

  // 4. Yearly Stats Chart
  if (chartElements?.yearlyChart) {
    try {
      pdf.addSection(t.yearlyViews, PDF_COLORS.accent);
      const yearlyChartImage = await captureChart(chartElements.yearlyChart);
      pdf.addChart(yearlyChartImage, {
        caption: t.yearlyDistribution,
      });
    } catch (error) {
      console.warn('Failed to capture yearly chart:', error);
    }
  }

  // 5. Yearly Stats Table
  const yearlyEntries = Object.entries(data.yearlyStats)
    .sort(([a], [b]) => b.localeCompare(a));

  if (yearlyEntries.length > 0) {
    if (!chartElements?.yearlyChart) {
      pdf.addSection(t.yearlyStats, PDF_COLORS.accent);
    }

    pdf.addTable(
      [
        { header: t.year, dataKey: 'year', width: 20, align: 'center' },
        { header: t.videoCount, dataKey: 'count', width: 25, align: 'center', format: 'number' },
        { header: t.totalViews, dataKey: 'views', width: 35, align: 'right', format: 'number' },
        { header: t.avgViews, dataKey: 'avgViews', width: 35, align: 'right', format: 'number' },
      ],
      yearlyEntries.map(([year, stats]) => ({
        year,
        count: stats.count,
        views: stats.totalViews,
        avgViews: Math.round(stats.avgViews),
      })),
      { compact: true }
    );
  }

  // 6. Top 10 Videos Section
  const topVideos = [...data.videos]
    .sort((a, b) => b.viewCount - a.viewCount)
    .slice(0, 10);

  pdf.addSection(t.top10Videos, PDF_COLORS.success);

  // For VIP users, fetch thumbnails and add video rows with thumbnails
  if (tier === 'vip' && topVideos.length > 0) {
    // Fetch all thumbnails in parallel
    const thumbnailPromises = topVideos.map(async (video) => {
      try {
        const imageData = await fetchThumbnailBase64(video.thumbnailUrl);
        // Convert null to undefined
        return { ...video, imageData: imageData ?? undefined };
      } catch {
        return { ...video, imageData: undefined };
      }
    });

    const videosWithThumbs = await Promise.all(thumbnailPromises);

    // Add thumbnail grid
    pdf.addThumbnailGrid(
      videosWithThumbs.map((v) => ({
        imageData: v.imageData,
        title: v.title,
        url: `https://youtube.com/watch?v=${v.id}`,
        views: v.viewCount,
      })),
      {
        columns: 2,
        showTitle: true,
        showViews: true,
      }
    );
  } else {
    // For Pro users, show table without thumbnails
    pdf.addTable(
      [
        { header: '#', dataKey: 'rank', width: 10, align: 'center' },
        { header: t.title, dataKey: 'title', width: 80, align: 'left' },
        { header: t.views, dataKey: 'views', width: 30, align: 'right', format: 'number' },
        { header: t.date, dataKey: 'date', width: 30, align: 'center', format: 'date' },
      ],
      topVideos.map((v, i) => ({
        rank: i + 1,
        title: v.title.length > 50 ? v.title.substring(0, 50) + '...' : v.title,
        views: v.viewCount,
        date: v.publishedAt,
      })),
      { compact: true }
    );
  }

  // Save PDF
  const sanitizedName = channelName.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 50);
  const filename = `${sanitizedName}_channel_report_${new Date().toISOString().split('T')[0]}.pdf`;
  pdf.save(filename);
}

// Translations type
interface Translations {
  channelAnalysis: string;
  overview: string;
  metric: string;
  value: string;
  subscribers: string;
  totalVideos: string;
  totalViews: string;
  avgViewsPerVideo: string;
  totalDuration: string;
  avgDuration: string;
  monthlyViews: string;
  monthlyStats: string;
  last12Months: string;
  yearlyViews: string;
  yearlyStats: string;
  yearlyDistribution: string;
  month: string;
  year: string;
  videoCount: string;
  avgViews: string;
  top10Videos: string;
  title: string;
  views: string;
  date: string;
}

/**
 * Get translations for export
 */
function getTranslations(locale: 'es' | 'en'): Translations {
  if (locale === 'es') {
    return {
      channelAnalysis: 'Análisis de Canal',
      overview: 'Resumen General',
      metric: 'Métrica',
      value: 'Valor',
      subscribers: 'Suscriptores',
      totalVideos: 'Total de Videos',
      totalViews: 'Vistas Totales',
      avgViewsPerVideo: 'Vistas Promedio por Video',
      totalDuration: 'Duración Total del Contenido',
      avgDuration: 'Duración Promedio por Video',
      monthlyViews: 'Vistas Mensuales',
      monthlyStats: 'Estadísticas Mensuales',
      last12Months: 'Últimos 12 meses',
      yearlyViews: 'Vistas Anuales',
      yearlyStats: 'Estadísticas Anuales',
      yearlyDistribution: 'Distribución por año',
      month: 'Mes',
      year: 'Año',
      videoCount: 'Videos',
      avgViews: 'Vistas Promedio',
      top10Videos: 'Top 10 Videos por Vistas',
      title: 'Título',
      views: 'Vistas',
      date: 'Fecha',
    };
  }

  return {
    channelAnalysis: 'Channel Analysis',
    overview: 'Overview',
    metric: 'Metric',
    value: 'Value',
    subscribers: 'Subscribers',
    totalVideos: 'Total Videos',
    totalViews: 'Total Views',
    avgViewsPerVideo: 'Average Views per Video',
    totalDuration: 'Total Content Duration',
    avgDuration: 'Average Video Duration',
    monthlyViews: 'Monthly Views',
    monthlyStats: 'Monthly Statistics',
    last12Months: 'Last 12 months',
    yearlyViews: 'Yearly Views',
    yearlyStats: 'Yearly Statistics',
    yearlyDistribution: 'Distribution by year',
    month: 'Month',
    year: 'Year',
    videoCount: 'Videos',
    avgViews: 'Avg Views',
    top10Videos: 'Top 10 Videos by Views',
    title: 'Title',
    views: 'Views',
    date: 'Date',
  };
}

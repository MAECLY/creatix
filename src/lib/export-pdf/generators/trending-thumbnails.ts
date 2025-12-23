/**
 * Trending Thumbnails PDF Export
 * Generates branded PDF reports for trending YouTube videos
 */

import type { TrendingVideo } from '@/types/trending';
import { CreatixPDF, PDF_COLORS, formatNumber } from '../core/pdf-document';

interface ExportOptions {
  tier: 'pro' | 'vip';
  locale: 'es' | 'en';
  region: string;
  category: string;
}

/**
 * Export Trending Thumbnails to PDF
 */
export async function exportTrendingThumbnailsPdf(
  videos: TrendingVideo[],
  options: ExportOptions
): Promise<void> {
  const { tier, locale, region, category } = options;
  const t = getTranslations(locale);

  const pdf = new CreatixPDF({
    title: t.trendingThumbnails,
    tier,
    locale,
  });

  // Summary Section
  pdf.addSection(t.summary, PDF_COLORS.primary);

  pdf.addTable(
    [
      { header: t.parameter, dataKey: 'param', width: 50, align: 'left' },
      { header: t.value, dataKey: 'value', width: 50, align: 'right' },
    ],
    [
      { param: t.region, value: formatRegion(region, locale) },
      { param: t.category, value: formatCategory(category, locale) },
      { param: t.totalVideos, value: videos.length.toString() },
      { param: t.generatedOn, value: new Date().toLocaleDateString(locale) },
    ]
  );

  // Statistics
  if (videos.length > 0) {
    const totalViews = videos.reduce((sum, v) => sum + v.viewCount, 0);
    const avgViews = Math.round(totalViews / videos.length);

    pdf.addSection(t.statistics, PDF_COLORS.secondary);

    pdf.addTable(
      [
        { header: t.metric, dataKey: 'metric', width: 50, align: 'left' },
        { header: t.value, dataKey: 'value', width: 50, align: 'right' },
      ],
      [
        { metric: t.totalViewsAllVideos, value: formatNumber(totalViews) },
        { metric: t.avgViewsPerVideo, value: formatNumber(avgViews) },
        { metric: t.uniqueChannels, value: new Set(videos.map(v => v.channelId)).size.toString() },
      ]
    );
  }

  // Trending Videos List
  pdf.addSection(t.trendingVideosList, PDF_COLORS.success);

  pdf.addTable(
    [
      { header: '#', dataKey: 'rank', width: 8, align: 'center' },
      { header: t.title, dataKey: 'title', width: 50, align: 'left' },
      { header: t.channel, dataKey: 'channel', width: 22, align: 'left' },
      { header: t.views, dataKey: 'views', width: 15, align: 'right' },
      { header: t.duration, dataKey: 'duration', width: 10, align: 'center' },
    ],
    videos.slice(0, 50).map((v, i) => ({
      rank: i + 1,
      title: v.title.length > 45 ? v.title.substring(0, 45) + '...' : v.title,
      channel: v.channelName.length > 18 ? v.channelName.substring(0, 18) + '...' : v.channelName,
      views: formatNumber(v.viewCount),
      duration: formatDuration(v.duration),
    }))
  );

  // Top Channels
  const channelStats = getChannelStats(videos);
  if (channelStats.length > 0) {
    pdf.addSection(t.topChannels, PDF_COLORS.accent);

    pdf.addTable(
      [
        { header: '#', dataKey: 'rank', width: 10, align: 'center' },
        { header: t.channel, dataKey: 'channel', width: 45, align: 'left' },
        { header: t.videoCount, dataKey: 'videos', width: 20, align: 'center' },
        { header: t.totalViews, dataKey: 'views', width: 25, align: 'right' },
      ],
      channelStats.slice(0, 10).map((ch, i) => ({
        rank: i + 1,
        channel: ch.name.length > 35 ? ch.name.substring(0, 35) + '...' : ch.name,
        videos: ch.count,
        views: formatNumber(ch.totalViews),
      }))
    );
  }

  // Thumbnail URLs (VIP only)
  if (tier === 'vip') {
    pdf.addSection(t.thumbnailUrls, PDF_COLORS.warning);

    pdf.addTable(
      [
        { header: '#', dataKey: 'rank', width: 8, align: 'center' },
        { header: t.videoId, dataKey: 'videoId', width: 25, align: 'left' },
        { header: t.thumbnailUrl, dataKey: 'url', width: 67, align: 'left' },
      ],
      videos.slice(0, 30).map((v, i) => ({
        rank: i + 1,
        videoId: v.videoId,
        url: v.thumbnailUrl.length > 55 ? v.thumbnailUrl.substring(0, 55) + '...' : v.thumbnailUrl,
      })),
      { compact: true }
    );
  }

  const filename = `trending_${region}_${category}_${new Date().toISOString().split('T')[0]}.pdf`;
  pdf.save(filename);
}

// Helper functions
function getChannelStats(videos: TrendingVideo[]): Array<{ name: string; count: number; totalViews: number }> {
  const channelMap = new Map<string, { name: string; count: number; totalViews: number }>();

  for (const video of videos) {
    const existing = channelMap.get(video.channelId);
    if (existing) {
      existing.count++;
      existing.totalViews += video.viewCount;
    } else {
      channelMap.set(video.channelId, {
        name: video.channelName,
        count: 1,
        totalViews: video.viewCount,
      });
    }
  }

  return Array.from(channelMap.values()).sort((a, b) => b.count - a.count);
}

function formatDuration(duration: string): string {
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return '0:00';

  const hours = match[1] ? parseInt(match[1]) : 0;
  const minutes = match[2] ? parseInt(match[2]) : 0;
  const seconds = match[3] ? parseInt(match[3]) : 0;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function formatRegion(code: string, locale: string): string {
  const regions: Record<string, Record<string, string>> = {
    US: { es: 'Estados Unidos', en: 'United States' },
    GB: { es: 'Reino Unido', en: 'United Kingdom' },
    CA: { es: 'Canadá', en: 'Canada' },
    AU: { es: 'Australia', en: 'Australia' },
    DE: { es: 'Alemania', en: 'Germany' },
    FR: { es: 'Francia', en: 'France' },
    ES: { es: 'España', en: 'Spain' },
    MX: { es: 'México', en: 'Mexico' },
    BR: { es: 'Brasil', en: 'Brazil' },
    JP: { es: 'Japón', en: 'Japan' },
    KR: { es: 'Corea del Sur', en: 'South Korea' },
    IN: { es: 'India', en: 'India' },
  };
  return regions[code]?.[locale] || code;
}

function formatCategory(id: string, locale: string): string {
  const categories: Record<string, Record<string, string>> = {
    '0': { es: 'Todas', en: 'All' },
    '1': { es: 'Cine y Animación', en: 'Film & Animation' },
    '10': { es: 'Música', en: 'Music' },
    '15': { es: 'Mascotas y Animales', en: 'Pets & Animals' },
    '17': { es: 'Deportes', en: 'Sports' },
    '20': { es: 'Gaming', en: 'Gaming' },
    '22': { es: 'Personas y Blogs', en: 'People & Blogs' },
    '23': { es: 'Comedia', en: 'Comedy' },
    '24': { es: 'Entretenimiento', en: 'Entertainment' },
    '25': { es: 'Noticias y Política', en: 'News & Politics' },
    '26': { es: 'How-to y Estilo', en: 'How-to & Style' },
    '27': { es: 'Educación', en: 'Education' },
    '28': { es: 'Ciencia y Tecnología', en: 'Science & Tech' },
  };
  return categories[id]?.[locale] || id;
}

// Translations
interface Translations {
  trendingThumbnails: string;
  summary: string;
  parameter: string;
  value: string;
  region: string;
  category: string;
  totalVideos: string;
  generatedOn: string;
  statistics: string;
  metric: string;
  totalViewsAllVideos: string;
  avgViewsPerVideo: string;
  uniqueChannels: string;
  trendingVideosList: string;
  title: string;
  channel: string;
  views: string;
  duration: string;
  topChannels: string;
  videoCount: string;
  totalViews: string;
  thumbnailUrls: string;
  videoId: string;
  thumbnailUrl: string;
}

function getTranslations(locale: 'es' | 'en'): Translations {
  if (locale === 'es') {
    return {
      trendingThumbnails: 'Miniaturas en Tendencia',
      summary: 'Resumen',
      parameter: 'Parámetro',
      value: 'Valor',
      region: 'Región',
      category: 'Categoría',
      totalVideos: 'Total de Videos',
      generatedOn: 'Generado el',
      statistics: 'Estadísticas',
      metric: 'Métrica',
      totalViewsAllVideos: 'Vistas Totales',
      avgViewsPerVideo: 'Vistas Promedio por Video',
      uniqueChannels: 'Canales Únicos',
      trendingVideosList: 'Lista de Videos en Tendencia',
      title: 'Título',
      channel: 'Canal',
      views: 'Vistas',
      duration: 'Duración',
      topChannels: 'Canales Destacados',
      videoCount: 'Videos',
      totalViews: 'Vistas Totales',
      thumbnailUrls: 'URLs de Miniaturas',
      videoId: 'ID de Video',
      thumbnailUrl: 'URL de Miniatura',
    };
  }

  return {
    trendingThumbnails: 'Trending Thumbnails',
    summary: 'Summary',
    parameter: 'Parameter',
    value: 'Value',
    region: 'Region',
    category: 'Category',
    totalVideos: 'Total Videos',
    generatedOn: 'Generated on',
    statistics: 'Statistics',
    metric: 'Metric',
    totalViewsAllVideos: 'Total Views',
    avgViewsPerVideo: 'Avg Views per Video',
    uniqueChannels: 'Unique Channels',
    trendingVideosList: 'Trending Videos List',
    title: 'Title',
    channel: 'Channel',
    views: 'Views',
    duration: 'Duration',
    topChannels: 'Top Channels',
    videoCount: 'Videos',
    totalViews: 'Total Views',
    thumbnailUrls: 'Thumbnail URLs',
    videoId: 'Video ID',
    thumbnailUrl: 'Thumbnail URL',
  };
}

/**
 * Trending Thumbnails XLSX Export
 * Generates branded Excel workbooks for trending YouTube videos
 */

import type { TrendingVideo } from '@/types/trending';
import {
  createCreatixWorkbook,
  addBrandedSheet,
  addDataRows,
  addBrandedFooter,
  type ColumnDefinition,
} from '../core/workbook';
import { NUMBER_FORMATS, COLUMN_WIDTHS } from '../core/styles';
import { generateFilename } from '../core/utils';

interface ExportOptions {
  locale: 'es' | 'en';
  region: string;
  category: string;
}

/**
 * Export Trending Thumbnails to XLSX
 */
export async function exportTrendingThumbnailsXlsx(
  videos: TrendingVideo[],
  options: ExportOptions
): Promise<void> {
  const { locale, region, category } = options;
  const t = getTranslations(locale);

  const workbook = await createCreatixWorkbook({
    toolName: 'Trending Thumbnails',
    locale,
  });

  // 1. Summary Sheet
  const summaryColumns: ColumnDefinition[] = [
    { header: t.parameter, key: 'parameter', width: COLUMN_WIDTHS.large },
    { header: t.value, key: 'value', width: COLUMN_WIDTHS.large, alignment: 'right' },
  ];

  const summarySheet = addBrandedSheet(workbook, {
    name: t.summary,
    title: t.trendingThumbnails,
    subtitle: `${formatRegion(region, locale)} - ${formatCategory(category, locale)}`,
    columns: summaryColumns,
    freezeRow: 5,
  });

  const totalViews = videos.reduce((sum, v) => sum + v.viewCount, 0);
  const avgViews = videos.length > 0 ? Math.round(totalViews / videos.length) : 0;
  const uniqueChannels = new Set(videos.map(v => v.channelId)).size;

  const summaryData = [
    { parameter: t.region, value: formatRegion(region, locale) },
    { parameter: t.category, value: formatCategory(category, locale) },
    { parameter: t.totalVideos, value: videos.length.toLocaleString() },
    { parameter: t.generatedOn, value: new Date().toLocaleDateString(locale) },
    { parameter: '', value: '' },
    { parameter: t.totalViewsAllVideos, value: totalViews.toLocaleString() },
    { parameter: t.avgViewsPerVideo, value: avgViews.toLocaleString() },
    { parameter: t.uniqueChannels, value: uniqueChannels.toLocaleString() },
  ];

  let endRow = addDataRows(summarySheet, summaryData, summaryColumns, 5, { alternateColors: true });
  addBrandedFooter(summarySheet, endRow + 2, summaryColumns.length);

  // 2. Videos Sheet
  const videosColumns: ColumnDefinition[] = [
    { header: '#', key: 'rank', width: COLUMN_WIDTHS.tiny, alignment: 'center' },
    { header: t.title, key: 'title', width: COLUMN_WIDTHS.extraLarge },
    { header: t.channel, key: 'channel', width: COLUMN_WIDTHS.large },
    { header: t.views, key: 'views', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.number },
    { header: t.duration, key: 'duration', width: COLUMN_WIDTHS.small, alignment: 'center' },
    { header: t.publishedAt, key: 'published', width: COLUMN_WIDTHS.medium, alignment: 'center' },
    { header: t.videoId, key: 'videoId', width: COLUMN_WIDTHS.medium },
  ];

  const videosSheet = addBrandedSheet(workbook, {
    name: t.videos,
    title: t.trendingVideosList,
    columns: videosColumns,
    freezeRow: 5,
    autoFilter: true,
  });

  const videosData = videos.map((v, i) => ({
    rank: i + 1,
    title: v.title,
    channel: v.channelName,
    views: v.viewCount,
    duration: formatDuration(v.duration),
    published: new Date(v.publishedAt).toLocaleDateString(locale),
    videoId: v.videoId,
  }));

  endRow = addDataRows(videosSheet, videosData, videosColumns, 5, { alternateColors: true });
  addBrandedFooter(videosSheet, endRow + 2, videosColumns.length);

  // 3. Channels Sheet
  const channelStats = getChannelStats(videos);

  const channelsColumns: ColumnDefinition[] = [
    { header: '#', key: 'rank', width: COLUMN_WIDTHS.tiny, alignment: 'center' },
    { header: t.channel, key: 'channel', width: COLUMN_WIDTHS.extraLarge },
    { header: t.channelId, key: 'channelId', width: COLUMN_WIDTHS.large },
    { header: t.videoCount, key: 'videos', width: COLUMN_WIDTHS.small, alignment: 'center', format: NUMBER_FORMATS.number },
    { header: t.totalViews, key: 'totalViews', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.number },
    { header: t.avgViewsPerVideo, key: 'avgViews', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.number },
  ];

  const channelsSheet = addBrandedSheet(workbook, {
    name: t.channels,
    title: t.topChannels,
    columns: channelsColumns,
    freezeRow: 5,
    autoFilter: true,
  });

  const channelsData = channelStats.map((ch, i) => ({
    rank: i + 1,
    channel: ch.name,
    channelId: ch.id,
    videos: ch.count,
    totalViews: ch.totalViews,
    avgViews: Math.round(ch.totalViews / ch.count),
  }));

  endRow = addDataRows(channelsSheet, channelsData, channelsColumns, 5, { alternateColors: true });
  addBrandedFooter(channelsSheet, endRow + 2, channelsColumns.length);

  // 4. Thumbnails Sheet (URLs)
  const thumbnailsColumns: ColumnDefinition[] = [
    { header: '#', key: 'rank', width: COLUMN_WIDTHS.tiny, alignment: 'center' },
    { header: t.title, key: 'title', width: COLUMN_WIDTHS.extraLarge },
    { header: t.videoId, key: 'videoId', width: COLUMN_WIDTHS.medium },
    { header: t.thumbnailUrl, key: 'thumbnailUrl', width: 60 },
    { header: t.ytUrl, key: 'youtubeUrl', width: 40 },
  ];

  const thumbnailsSheet = addBrandedSheet(workbook, {
    name: t.thumbnails,
    title: t.thumbnailUrls,
    columns: thumbnailsColumns,
    freezeRow: 5,
    autoFilter: true,
  });

  const thumbnailsData = videos.map((v, i) => ({
    rank: i + 1,
    title: v.title,
    videoId: v.videoId,
    thumbnailUrl: v.thumbnailUrl,
    youtubeUrl: `https://www.youtube.com/watch?v=${v.videoId}`,
  }));

  endRow = addDataRows(thumbnailsSheet, thumbnailsData, thumbnailsColumns, 5, { alternateColors: true });
  addBrandedFooter(thumbnailsSheet, endRow + 2, thumbnailsColumns.length);

  const filename = generateFilename(`trending_${region}_${category}`);
  const { downloadWorkbook } = await import('../core/workbook');
  await downloadWorkbook(workbook, filename);
}

// Helper functions
function getChannelStats(videos: TrendingVideo[]): Array<{ id: string; name: string; count: number; totalViews: number }> {
  const channelMap = new Map<string, { id: string; name: string; count: number; totalViews: number }>();

  for (const video of videos) {
    const existing = channelMap.get(video.channelId);
    if (existing) {
      existing.count++;
      existing.totalViews += video.viewCount;
    } else {
      channelMap.set(video.channelId, {
        id: video.channelId,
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
  totalViewsAllVideos: string;
  avgViewsPerVideo: string;
  uniqueChannels: string;
  videos: string;
  trendingVideosList: string;
  title: string;
  channel: string;
  views: string;
  duration: string;
  publishedAt: string;
  videoId: string;
  channels: string;
  channelId: string;
  videoCount: string;
  topChannels: string;
  totalViews: string;
  thumbnails: string;
  thumbnailUrls: string;
  thumbnailUrl: string;
  ytUrl: string;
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
      totalViewsAllVideos: 'Vistas Totales',
      avgViewsPerVideo: 'Vistas Promedio por Video',
      uniqueChannels: 'Canales Únicos',
      videos: 'Videos',
      trendingVideosList: 'Lista de Videos en Tendencia',
      title: 'Título',
      channel: 'Canal',
      views: 'Vistas',
      duration: 'Duración',
      publishedAt: 'Publicado',
      videoId: 'ID de Video',
      channels: 'Canales',
      channelId: 'ID de Canal',
      videoCount: 'Videos',
      topChannels: 'Canales Destacados',
      totalViews: 'Vistas Totales',
      thumbnails: 'Miniaturas',
      thumbnailUrls: 'URLs de Miniaturas',
      thumbnailUrl: 'URL de Miniatura',
      ytUrl: 'URL de YouTube',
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
    totalViewsAllVideos: 'Total Views',
    avgViewsPerVideo: 'Avg Views per Video',
    uniqueChannels: 'Unique Channels',
    videos: 'Videos',
    trendingVideosList: 'Trending Videos List',
    title: 'Title',
    channel: 'Channel',
    views: 'Views',
    duration: 'Duration',
    publishedAt: 'Published',
    videoId: 'Video ID',
    channels: 'Channels',
    channelId: 'Channel ID',
    videoCount: 'Videos',
    topChannels: 'Top Channels',
    totalViews: 'Total Views',
    thumbnails: 'Thumbnails',
    thumbnailUrls: 'Thumbnail URLs',
    thumbnailUrl: 'Thumbnail URL',
    ytUrl: 'YouTube URL',
  };
}

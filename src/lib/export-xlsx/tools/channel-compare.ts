/**
 * Channel Compare XLSX Export
 * Generates branded Excel workbooks comparing multiple YouTube channels
 */

import type { EnhancedChannelData } from '@/types/compare';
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
 * Export Channel Comparison to XLSX
 */
export async function exportChannelCompareXlsx(
  channels: EnhancedChannelData[],
  locale: 'es' | 'en' = 'es'
): Promise<void> {
  const t = getTranslations(locale);

  const workbook = await createCreatixWorkbook({
    toolName: 'Channel Compare',
    locale,
  });

  // 1. Overview Sheet
  addOverviewSheet(workbook, channels, t);

  // 2. Detailed Metrics Sheet
  addMetricsSheet(workbook, channels, t);

  // 3. Shorts Breakdown Sheet
  addShortsSheet(workbook, channels, t);

  // 4. Top Videos Sheet
  addTopVideosSheet(workbook, channels, t);

  // 5. Monetization Sheet (if data available)
  if (channels.some(ch => ch.estimatedMonthlyRevenue)) {
    addMonetizationSheet(workbook, channels, t);
  }

  const channelNames = channels.map(ch => ch.title.replace(/[^a-zA-Z0-9]/g, '')).join('-vs-').substring(0, 30);
  const filename = generateFilename(`compare-${channelNames}`);
  const { downloadWorkbook } = await import('../core/workbook');
  await downloadWorkbook(workbook, filename);
}

function addOverviewSheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  channels: EnhancedChannelData[],
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: t.channel, key: 'channel', width: COLUMN_WIDTHS.large },
    { header: t.subscribers, key: 'subscribers', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.number },
    { header: t.totalViews, key: 'views', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.number },
    { header: t.videos, key: 'videos', width: COLUMN_WIDTHS.small, alignment: 'center', format: NUMBER_FORMATS.number },
    { header: t.avgViews, key: 'avgViews', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.number },
    { header: t.engagement, key: 'engagement', width: COLUMN_WIDTHS.small, alignment: 'center' },
    { header: t.frequency, key: 'frequency', width: COLUMN_WIDTHS.small, alignment: 'center' },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.overview,
    title: t.channelComparison,
    subtitle: `${t.generatedOn} ${new Date().toLocaleDateString()}`,
    columns,
    freezeRow: 5,
    autoFilter: true,
  });

  const data = channels.map(ch => ({
    channel: ch.title,
    subscribers: ch.subscriberCount,
    views: ch.viewCount,
    videos: ch.videoCount,
    avgViews: ch.avgViewsPerVideo,
    engagement: `${ch.engagementRate.toFixed(2)}%`,
    frequency: `${ch.uploadFrequency.toFixed(1)}/mo`,
  }));

  const endRow = addDataRows(worksheet, data, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, endRow + 2, columns.length);
}

function addMetricsSheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  channels: EnhancedChannelData[],
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: t.metric, key: 'metric', width: COLUMN_WIDTHS.large },
    ...channels.map((ch, i) => ({
      header: ch.title.substring(0, 20),
      key: `ch${i}`,
      width: COLUMN_WIDTHS.medium,
      alignment: 'right' as const,
    })),
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.detailedMetrics,
    title: t.detailedMetrics,
    columns,
    freezeRow: 5,
    autoFilter: false,
  });

  const data = [
    { metric: t.subscribers, ...Object.fromEntries(channels.map((ch, i) => [`ch${i}`, ch.subscriberCount.toLocaleString()])) },
    { metric: t.totalViews, ...Object.fromEntries(channels.map((ch, i) => [`ch${i}`, ch.viewCount.toLocaleString()])) },
    { metric: t.videos, ...Object.fromEntries(channels.map((ch, i) => [`ch${i}`, ch.videoCount.toLocaleString()])) },
    { metric: t.avgViews, ...Object.fromEntries(channels.map((ch, i) => [`ch${i}`, ch.avgViewsPerVideo.toLocaleString()])) },
    { metric: t.engagement, ...Object.fromEntries(channels.map((ch, i) => [`ch${i}`, `${ch.engagementRate.toFixed(2)}%`])) },
    { metric: t.frequency, ...Object.fromEntries(channels.map((ch, i) => [`ch${i}`, `${ch.uploadFrequency.toFixed(1)}/mo`])) },
    { metric: t.channelAge, ...Object.fromEntries(channels.map((ch, i) => [`ch${i}`, `${ch.channelAgeMonths} ${t.months}`])) },
    { metric: t.country, ...Object.fromEntries(channels.map((ch, i) => [`ch${i}`, ch.country || '-'])) },
    { metric: t.viralRatio, ...Object.fromEntries(channels.map((ch, i) => [`ch${i}`, `${ch.viralRatio.toFixed(1)}%`])) },
  ];

  const endRow = addDataRows(worksheet, data, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, endRow + 2, columns.length);
}

function addShortsSheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  channels: EnhancedChannelData[],
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: t.channel, key: 'channel', width: COLUMN_WIDTHS.large },
    { header: t.shortsCount, key: 'shorts', width: COLUMN_WIDTHS.small, alignment: 'center', format: NUMBER_FORMATS.number },
    { header: t.longsCount, key: 'longs', width: COLUMN_WIDTHS.small, alignment: 'center', format: NUMBER_FORMATS.number },
    { header: t.shortsPercentage, key: 'percentage', width: COLUMN_WIDTHS.small, alignment: 'center' },
    { header: t.shortsAvgViews, key: 'shortsViews', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.number },
    { header: t.longsAvgViews, key: 'longsViews', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.number },
    { header: t.shortsEngagement, key: 'shortsEng', width: COLUMN_WIDTHS.small, alignment: 'center' },
    { header: t.longsEngagement, key: 'longsEng', width: COLUMN_WIDTHS.small, alignment: 'center' },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.shortsBreakdown,
    title: t.shortsBreakdown,
    columns,
    freezeRow: 5,
    autoFilter: true,
  });

  const data = channels.map(ch => ({
    channel: ch.title,
    shorts: ch.shortsCount,
    longs: ch.longsCount,
    percentage: `${ch.shortsPercentage.toFixed(1)}%`,
    shortsViews: ch.shortsViewsAvg,
    longsViews: ch.longsViewsAvg,
    shortsEng: `${ch.shortsEngagementRate.toFixed(2)}%`,
    longsEng: `${ch.longsEngagementRate.toFixed(2)}%`,
  }));

  const endRow = addDataRows(worksheet, data, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, endRow + 2, columns.length);
}

function addTopVideosSheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  channels: EnhancedChannelData[],
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: t.channel, key: 'channel', width: COLUMN_WIDTHS.medium },
    { header: '#', key: 'rank', width: COLUMN_WIDTHS.tiny, alignment: 'center' },
    { header: t.title, key: 'title', width: COLUMN_WIDTHS.extraLarge },
    { header: t.views, key: 'views', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.number },
    { header: t.likes, key: 'likes', width: COLUMN_WIDTHS.small, alignment: 'right', format: NUMBER_FORMATS.number },
    { header: t.type, key: 'type', width: COLUMN_WIDTHS.small, alignment: 'center' },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.topVideos,
    title: t.topVideos,
    columns,
    freezeRow: 5,
    autoFilter: true,
  });

  const data: Record<string, unknown>[] = [];
  for (const channel of channels) {
    if (channel.topVideos && channel.topVideos.length > 0) {
      channel.topVideos.slice(0, 10).forEach((video, i) => {
        data.push({
          channel: channel.title,
          rank: i + 1,
          title: video.title,
          views: video.viewCount,
          likes: video.likeCount,
          type: video.isShort ? 'Short' : 'Long',
        });
      });
    }
  }

  const endRow = addDataRows(worksheet, data, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, endRow + 2, columns.length);
}

function addMonetizationSheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  channels: EnhancedChannelData[],
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: t.channel, key: 'channel', width: COLUMN_WIDTHS.large },
    { header: t.monthlyRevenue, key: 'revenue', width: COLUMN_WIDTHS.large, alignment: 'center' },
    { header: t.estimatedRpm, key: 'rpm', width: COLUMN_WIDTHS.small, alignment: 'right', format: NUMBER_FORMATS.currency },
    { header: t.sponsorPotential, key: 'sponsor', width: COLUMN_WIDTHS.medium, alignment: 'center' },
    { header: t.healthScore, key: 'health', width: COLUMN_WIDTHS.small, alignment: 'center' },
    { header: t.consistencyScore, key: 'consistency', width: COLUMN_WIDTHS.small, alignment: 'center' },
    { header: t.predictedGrowth, key: 'growth', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.number },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.monetization,
    title: t.monetization,
    columns,
    freezeRow: 5,
    autoFilter: true,
  });

  const data = channels.map(ch => ({
    channel: ch.title,
    revenue: ch.estimatedMonthlyRevenue
      ? `$${ch.estimatedMonthlyRevenue.min.toLocaleString()} - $${ch.estimatedMonthlyRevenue.max.toLocaleString()}`
      : '-',
    rpm: ch.estimatedRPM || 0,
    sponsor: ch.sponsorPotential?.toUpperCase() || '-',
    health: ch.healthScore ? `${ch.healthScore}/100` : '-',
    consistency: ch.consistencyScore ? `${ch.consistencyScore}/100` : '-',
    growth: ch.predictedSubsIn6Months || 0,
  }));

  const endRow = addDataRows(worksheet, data, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, endRow + 2, columns.length);
}

interface Translations {
  channelComparison: string;
  overview: string;
  generatedOn: string;
  channel: string;
  subscribers: string;
  totalViews: string;
  videos: string;
  avgViews: string;
  engagement: string;
  frequency: string;
  metric: string;
  channelAge: string;
  months: string;
  country: string;
  viralRatio: string;
  detailedMetrics: string;
  shortsBreakdown: string;
  shortsCount: string;
  longsCount: string;
  shortsPercentage: string;
  shortsAvgViews: string;
  longsAvgViews: string;
  shortsEngagement: string;
  longsEngagement: string;
  topVideos: string;
  title: string;
  views: string;
  likes: string;
  type: string;
  monetization: string;
  monthlyRevenue: string;
  estimatedRpm: string;
  sponsorPotential: string;
  healthScore: string;
  consistencyScore: string;
  predictedGrowth: string;
}

function getTranslations(locale: 'es' | 'en'): Translations {
  if (locale === 'es') {
    return {
      channelComparison: 'Comparación de Canales',
      overview: 'Resumen',
      generatedOn: 'Generado el',
      channel: 'Canal',
      subscribers: 'Suscriptores',
      totalViews: 'Vistas Totales',
      videos: 'Videos',
      avgViews: 'Vistas Prom.',
      engagement: 'Engagement',
      frequency: 'Frecuencia',
      metric: 'Métrica',
      channelAge: 'Edad del Canal',
      months: 'meses',
      country: 'País',
      viralRatio: '% Virales',
      detailedMetrics: 'Métricas Detalladas',
      shortsBreakdown: 'Shorts vs Long',
      shortsCount: 'Shorts',
      longsCount: 'Long-form',
      shortsPercentage: '% Shorts',
      shortsAvgViews: 'Vistas Shorts',
      longsAvgViews: 'Vistas Long',
      shortsEngagement: 'Eng. Shorts',
      longsEngagement: 'Eng. Long',
      topVideos: 'Top Videos',
      title: 'Título',
      views: 'Vistas',
      likes: 'Likes',
      type: 'Tipo',
      monetization: 'Monetización',
      monthlyRevenue: 'Ingresos Mensuales',
      estimatedRpm: 'RPM Est.',
      sponsorPotential: 'Potencial Sponsor',
      healthScore: 'Salud',
      consistencyScore: 'Consistencia',
      predictedGrowth: 'Subs en 6M',
    };
  }

  return {
    channelComparison: 'Channel Comparison',
    overview: 'Overview',
    generatedOn: 'Generated on',
    channel: 'Channel',
    subscribers: 'Subscribers',
    totalViews: 'Total Views',
    videos: 'Videos',
    avgViews: 'Avg Views',
    engagement: 'Engagement',
    frequency: 'Frequency',
    metric: 'Metric',
    channelAge: 'Channel Age',
    months: 'months',
    country: 'Country',
    viralRatio: '% Viral',
    detailedMetrics: 'Detailed Metrics',
    shortsBreakdown: 'Shorts vs Long',
    shortsCount: 'Shorts',
    longsCount: 'Long-form',
    shortsPercentage: '% Shorts',
    shortsAvgViews: 'Shorts Views',
    longsAvgViews: 'Long Views',
    shortsEngagement: 'Shorts Eng.',
    longsEngagement: 'Long Eng.',
    topVideos: 'Top Videos',
    title: 'Title',
    views: 'Views',
    likes: 'Likes',
    type: 'Type',
    monetization: 'Monetization',
    monthlyRevenue: 'Monthly Revenue',
    estimatedRpm: 'Est. RPM',
    sponsorPotential: 'Sponsor Potential',
    healthScore: 'Health',
    consistencyScore: 'Consistency',
    predictedGrowth: 'Subs in 6M',
  };
}

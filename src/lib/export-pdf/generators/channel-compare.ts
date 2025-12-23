/**
 * Channel Compare PDF Export
 * Generates branded PDF reports comparing multiple YouTube channels
 */

import type { EnhancedChannelData } from '@/types/compare';
import { CreatixPDF, PDF_COLORS, formatNumber, formatCurrency } from '../core/pdf-document';

interface ExportOptions {
  tier: 'pro' | 'vip';
  locale: 'es' | 'en';
}

/**
 * Export Channel Comparison to PDF
 */
export async function exportChannelComparePdf(
  channels: EnhancedChannelData[],
  options: ExportOptions
): Promise<void> {
  const { tier, locale } = options;
  const t = getTranslations(locale);

  const pdf = new CreatixPDF({
    title: t.channelComparison,
    tier,
    locale,
  });

  // 1. Overview Table
  pdf.addSection(t.overview, PDF_COLORS.primary);

  const overviewColumns = [
    { header: t.metric, dataKey: 'metric', width: 35, align: 'left' as const },
    ...channels.map((ch, i) => ({
      header: ch.title.length > 15 ? ch.title.substring(0, 15) + '...' : ch.title,
      dataKey: `ch${i}`,
      width: Math.floor(85 / channels.length),
      align: 'right' as const,
    })),
  ];

  const overviewRows = [
    { metric: t.subscribers, ...Object.fromEntries(channels.map((ch, i) => [`ch${i}`, formatNumber(ch.subscriberCount)])) },
    { metric: t.totalViews, ...Object.fromEntries(channels.map((ch, i) => [`ch${i}`, formatNumber(ch.viewCount)])) },
    { metric: t.videos, ...Object.fromEntries(channels.map((ch, i) => [`ch${i}`, formatNumber(ch.videoCount)])) },
    { metric: t.avgViews, ...Object.fromEntries(channels.map((ch, i) => [`ch${i}`, formatNumber(ch.avgViewsPerVideo)])) },
    { metric: t.uploadFrequency, ...Object.fromEntries(channels.map((ch, i) => [`ch${i}`, `${ch.uploadFrequency.toFixed(1)}/mo`])) },
    { metric: t.engagementRate, ...Object.fromEntries(channels.map((ch, i) => [`ch${i}`, `${ch.engagementRate.toFixed(2)}%`])) },
    { metric: t.channelAge, ...Object.fromEntries(channels.map((ch, i) => [`ch${i}`, `${ch.channelAgeMonths} ${t.months}`])) },
  ];

  pdf.addTable(overviewColumns, overviewRows);

  // 2. Shorts vs Long-form Breakdown
  pdf.addSection(t.shortsBreakdown, PDF_COLORS.secondary);

  const shortsColumns = [
    { header: t.metric, dataKey: 'metric', width: 35, align: 'left' as const },
    ...channels.map((ch, i) => ({
      header: ch.title.length > 15 ? ch.title.substring(0, 15) + '...' : ch.title,
      dataKey: `ch${i}`,
      width: Math.floor(85 / channels.length),
      align: 'right' as const,
    })),
  ];

  const shortsRows = [
    { metric: t.shortsCount, ...Object.fromEntries(channels.map((ch, i) => [`ch${i}`, formatNumber(ch.shortsCount)])) },
    { metric: t.longsCount, ...Object.fromEntries(channels.map((ch, i) => [`ch${i}`, formatNumber(ch.longsCount)])) },
    { metric: t.shortsPercentage, ...Object.fromEntries(channels.map((ch, i) => [`ch${i}`, `${ch.shortsPercentage.toFixed(1)}%`])) },
    { metric: t.shortsAvgViews, ...Object.fromEntries(channels.map((ch, i) => [`ch${i}`, formatNumber(ch.shortsViewsAvg)])) },
    { metric: t.longsAvgViews, ...Object.fromEntries(channels.map((ch, i) => [`ch${i}`, formatNumber(ch.longsViewsAvg)])) },
  ];

  pdf.addTable(shortsColumns, shortsRows);

  // 3. Title Patterns (if available)
  if (channels.some(ch => ch.titlePatterns)) {
    pdf.addSection(t.titlePatterns, PDF_COLORS.accent);

    const titleColumns = [
      { header: t.metric, dataKey: 'metric', width: 35, align: 'left' as const },
      ...channels.map((ch, i) => ({
        header: ch.title.length > 15 ? ch.title.substring(0, 15) + '...' : ch.title,
        dataKey: `ch${i}`,
        width: Math.floor(85 / channels.length),
        align: 'right' as const,
      })),
    ];

    const titleRows = [
      { metric: t.avgTitleLength, ...Object.fromEntries(channels.map((ch, i) => [`ch${i}`, ch.titlePatterns?.avgLength?.toFixed(0) || '-'])) },
      { metric: t.hasEmoji, ...Object.fromEntries(channels.map((ch, i) => [`ch${i}`, `${ch.titlePatterns?.hasEmoji?.toFixed(0) || 0}%`])) },
      { metric: t.hasNumbers, ...Object.fromEntries(channels.map((ch, i) => [`ch${i}`, `${ch.titlePatterns?.hasNumbers?.toFixed(0) || 0}%`])) },
      { metric: t.hasAllCaps, ...Object.fromEntries(channels.map((ch, i) => [`ch${i}`, `${ch.titlePatterns?.hasAllCaps?.toFixed(0) || 0}%`])) },
    ];

    pdf.addTable(titleColumns, titleRows);
  }

  // 4. Monetization (VIP)
  if (tier === 'vip' && channels.some(ch => ch.estimatedMonthlyRevenue)) {
    pdf.addSection(t.monetization, PDF_COLORS.warning);

    const monetColumns = [
      { header: t.metric, dataKey: 'metric', width: 35, align: 'left' as const },
      ...channels.map((ch, i) => ({
        header: ch.title.length > 15 ? ch.title.substring(0, 15) + '...' : ch.title,
        dataKey: `ch${i}`,
        width: Math.floor(85 / channels.length),
        align: 'right' as const,
      })),
    ];

    const monetRows = [
      {
        metric: t.monthlyRevenue,
        ...Object.fromEntries(channels.map((ch, i) => [
          `ch${i}`,
          ch.estimatedMonthlyRevenue
            ? `${formatCurrency(ch.estimatedMonthlyRevenue.min)} - ${formatCurrency(ch.estimatedMonthlyRevenue.max)}`
            : '-'
        ]))
      },
      { metric: t.estimatedRpm, ...Object.fromEntries(channels.map((ch, i) => [`ch${i}`, ch.estimatedRPM ? formatCurrency(ch.estimatedRPM) : '-'])) },
      { metric: t.sponsorPotential, ...Object.fromEntries(channels.map((ch, i) => [`ch${i}`, ch.sponsorPotential?.toUpperCase() || '-'])) },
      { metric: t.healthScore, ...Object.fromEntries(channels.map((ch, i) => [`ch${i}`, ch.healthScore ? `${ch.healthScore}/100` : '-'])) },
      { metric: t.predictedGrowth, ...Object.fromEntries(channels.map((ch, i) => [`ch${i}`, ch.predictedSubsIn6Months ? formatNumber(ch.predictedSubsIn6Months) : '-'])) },
    ];

    pdf.addTable(monetColumns, monetRows);
  }

  // 5. Top Videos per Channel
  pdf.addSection(t.topVideos, PDF_COLORS.success);

  for (const channel of channels) {
    if (channel.topVideos && channel.topVideos.length > 0) {
      pdf.addTable(
        [
          { header: '#', dataKey: 'rank', width: 8, align: 'center' as const },
          { header: t.title, dataKey: 'title', width: 70, align: 'left' as const },
          { header: t.views, dataKey: 'views', width: 22, align: 'right' as const },
        ],
        channel.topVideos.slice(0, 5).map((v, i) => ({
          rank: i + 1,
          title: v.title.length > 50 ? v.title.substring(0, 50) + '...' : v.title,
          views: formatNumber(v.viewCount),
        })),
        { compact: true }
      );
    }
  }

  const channelNames = channels.map(ch => ch.title.replace(/[^a-zA-Z0-9]/g, '')).join('_vs_').substring(0, 50);
  const filename = `compare_${channelNames}_${new Date().toISOString().split('T')[0]}.pdf`;
  pdf.save(filename);
}

interface Translations {
  channelComparison: string;
  overview: string;
  metric: string;
  subscribers: string;
  totalViews: string;
  videos: string;
  avgViews: string;
  uploadFrequency: string;
  engagementRate: string;
  channelAge: string;
  months: string;
  shortsBreakdown: string;
  shortsCount: string;
  longsCount: string;
  shortsPercentage: string;
  shortsAvgViews: string;
  longsAvgViews: string;
  titlePatterns: string;
  avgTitleLength: string;
  hasEmoji: string;
  hasNumbers: string;
  hasAllCaps: string;
  monetization: string;
  monthlyRevenue: string;
  estimatedRpm: string;
  sponsorPotential: string;
  healthScore: string;
  predictedGrowth: string;
  topVideos: string;
  title: string;
  views: string;
}

function getTranslations(locale: 'es' | 'en'): Translations {
  if (locale === 'es') {
    return {
      channelComparison: 'Comparación de Canales',
      overview: 'Resumen General',
      metric: 'Métrica',
      subscribers: 'Suscriptores',
      totalViews: 'Vistas Totales',
      videos: 'Videos',
      avgViews: 'Vistas Promedio',
      uploadFrequency: 'Frecuencia',
      engagementRate: 'Engagement',
      channelAge: 'Edad del Canal',
      months: 'meses',
      shortsBreakdown: 'Shorts vs Long-form',
      shortsCount: 'Shorts',
      longsCount: 'Long-form',
      shortsPercentage: '% Shorts',
      shortsAvgViews: 'Vistas Prom. Shorts',
      longsAvgViews: 'Vistas Prom. Long',
      titlePatterns: 'Patrones de Títulos',
      avgTitleLength: 'Longitud Promedio',
      hasEmoji: 'Con Emojis',
      hasNumbers: 'Con Números',
      hasAllCaps: 'Con Mayúsculas',
      monetization: 'Monetización',
      monthlyRevenue: 'Ingresos Mensuales',
      estimatedRpm: 'RPM Estimado',
      sponsorPotential: 'Potencial Sponsor',
      healthScore: 'Salud del Canal',
      predictedGrowth: 'Subs en 6 Meses',
      topVideos: 'Top Videos',
      title: 'Título',
      views: 'Vistas',
    };
  }

  return {
    channelComparison: 'Channel Comparison',
    overview: 'Overview',
    metric: 'Metric',
    subscribers: 'Subscribers',
    totalViews: 'Total Views',
    videos: 'Videos',
    avgViews: 'Avg Views',
    uploadFrequency: 'Frequency',
    engagementRate: 'Engagement',
    channelAge: 'Channel Age',
    months: 'months',
    shortsBreakdown: 'Shorts vs Long-form',
    shortsCount: 'Shorts',
    longsCount: 'Long-form',
    shortsPercentage: '% Shorts',
    shortsAvgViews: 'Shorts Avg Views',
    longsAvgViews: 'Long Avg Views',
    titlePatterns: 'Title Patterns',
    avgTitleLength: 'Avg Length',
    hasEmoji: 'Has Emoji',
    hasNumbers: 'Has Numbers',
    hasAllCaps: 'Has All Caps',
    monetization: 'Monetization',
    monthlyRevenue: 'Monthly Revenue',
    estimatedRpm: 'Estimated RPM',
    sponsorPotential: 'Sponsor Potential',
    healthScore: 'Health Score',
    predictedGrowth: 'Subs in 6 Months',
    topVideos: 'Top Videos',
    title: 'Title',
    views: 'Views',
  };
}

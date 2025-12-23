/**
 * Revenue Calculator XLSX Export
 * Generates branded Excel workbooks for calculator and channel analysis
 */

import type {
  RevenueCalculatorInput,
  RevenueEstimate,
  ChannelRevenueAnalysis,
} from '@/types/revenue';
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
 * Export Revenue Calculator to XLSX
 */
export async function exportRevenueCalculatorXlsx(
  input: RevenueCalculatorInput,
  result: RevenueEstimate,
  locale: 'es' | 'en' = 'es'
): Promise<void> {
  const t = getTranslations(locale);

  const workbook = await createCreatixWorkbook({
    toolName: 'Revenue Calculator',
    locale,
  });

  // 1. Summary Sheet
  addCalculatorSummarySheet(workbook, input, result, t);

  // 2. Breakdown Sheet
  addBreakdownSheet(workbook, result, t);

  const filename = generateFilename('revenue-calculator');
  const { downloadWorkbook } = await import('../core/workbook');
  await downloadWorkbook(workbook, filename);
}

/**
 * Export Channel Revenue Analysis to XLSX
 */
export async function exportRevenueAnalysisXlsx(
  analysis: ChannelRevenueAnalysis,
  locale: 'es' | 'en' = 'es'
): Promise<void> {
  const t = getTranslations(locale);

  const workbook = await createCreatixWorkbook({
    toolName: 'Revenue Calculator',
    locale,
  });

  // 1. Summary Sheet
  addAnalysisSummarySheet(workbook, analysis, t);

  // 2. Projections Sheet
  addProjectionsSheet(workbook, analysis, t);

  // 3. Sponsorship Rates Sheet
  addSponsorshipSheet(workbook, analysis, t);

  const filename = generateFilename(`revenue-${analysis.channelTitle.replace(/[^a-zA-Z0-9]/g, '-')}`);
  const { downloadWorkbook } = await import('../core/workbook');
  await downloadWorkbook(workbook, filename);
}

// Helper functions

function addCalculatorSummarySheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  input: RevenueCalculatorInput,
  result: RevenueEstimate,
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: t.metric, key: 'metric', width: COLUMN_WIDTHS.large },
    { header: t.value, key: 'value', width: COLUMN_WIDTHS.large, alignment: 'right' },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.summary,
    title: t.revenueCalculator,
    subtitle: `${t.generatedOn} ${new Date().toLocaleDateString()}`,
    columns,
    freezeRow: 5,
    autoFilter: false,
  });

  const summaryData = [
    // Input section
    { metric: `--- ${t.inputSummary} ---`, value: '' },
    { metric: t.monthlyViews, value: input.monthlyViews.toLocaleString() },
    { metric: t.country, value: input.countryCode.toUpperCase() },
    { metric: t.niche, value: input.niche },
    { metric: t.shortsPercentage, value: `${input.formatMix.shorts}%` },
    { metric: t.regularPercentage, value: `${input.formatMix.regular}%` },
    { metric: t.longPercentage, value: `${input.formatMix.long}%` },
    { metric: t.seasonality, value: input.includeSeasonality ? t.yes : t.no },
    // CPM section
    { metric: `--- ${t.cpmAnalysis} ---`, value: '' },
    { metric: t.baseCpm, value: `$${result.baseCPM.toFixed(2)}` },
    { metric: t.adjustedCpm, value: `$${result.adjustedCPM.toFixed(2)}` },
    // Revenue section
    { metric: `--- ${t.revenueEstimates} ---`, value: '' },
    { metric: `${t.monthly} (${t.low})`, value: `$${result.monthlyRevenue.low.toFixed(2)}` },
    { metric: `${t.monthly} (${t.mid})`, value: `$${result.monthlyRevenue.mid.toFixed(2)}` },
    { metric: `${t.monthly} (${t.high})`, value: `$${result.monthlyRevenue.high.toFixed(2)}` },
    { metric: `${t.yearly} (${t.low})`, value: `$${result.yearlyRevenue.low.toFixed(2)}` },
    { metric: `${t.yearly} (${t.mid})`, value: `$${result.yearlyRevenue.mid.toFixed(2)}` },
    { metric: `${t.yearly} (${t.high})`, value: `$${result.yearlyRevenue.high.toFixed(2)}` },
  ];

  addDataRows(worksheet, summaryData, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, 26, 2);
}

function addBreakdownSheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  result: RevenueEstimate,
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: t.multiplierType, key: 'type', width: COLUMN_WIDTHS.large },
    { header: t.value, key: 'value', width: COLUMN_WIDTHS.medium, alignment: 'center' },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.breakdown,
    title: t.breakdown,
    columns,
    freezeRow: 5,
    autoFilter: false,
  });

  const breakdownData = [
    { type: t.countryMultiplier, value: `x${result.breakdown.countryMultiplier.toFixed(2)}` },
    { type: t.nicheMultiplier, value: `x${result.breakdown.nicheMultiplier.toFixed(2)}` },
    { type: t.formatMultiplier, value: `x${result.breakdown.formatMultiplier.toFixed(2)}` },
    ...(result.breakdown.seasonalMultiplier
      ? [{ type: t.seasonalMultiplier, value: `x${result.breakdown.seasonalMultiplier.toFixed(2)}` }]
      : []),
  ];

  const endRow = addDataRows(worksheet, breakdownData, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, endRow + 2, columns.length);
}

function addAnalysisSummarySheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  analysis: ChannelRevenueAnalysis,
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: t.metric, key: 'metric', width: COLUMN_WIDTHS.large },
    { header: t.value, key: 'value', width: COLUMN_WIDTHS.large, alignment: 'right' },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.summary,
    title: t.revenueAnalysis,
    subtitle: `${analysis.channelTitle} - ${t.generatedOn} ${new Date().toLocaleDateString()}`,
    columns,
    freezeRow: 5,
    autoFilter: false,
  });

  const summaryData = [
    // Channel info
    { metric: `--- ${t.channelOverview} ---`, value: '' },
    { metric: t.channel, value: analysis.channelTitle },
    { metric: t.subscribers, value: analysis.subscriberCount.toLocaleString() },
    { metric: t.totalViews, value: analysis.totalViews.toLocaleString() },
    { metric: t.totalVideos, value: analysis.totalVideos.toLocaleString() },
    { metric: t.avgViewsPerVideo, value: analysis.avgViewsPerVideo.toLocaleString() },
    { metric: t.avgViewsPerMonth, value: analysis.avgViewsPerMonth.toLocaleString() },
    { metric: t.viewGrowthRate, value: `${analysis.viewGrowthRate >= 0 ? '+' : ''}${analysis.viewGrowthRate.toFixed(1)}%` },
    // Format distribution
    { metric: `--- ${t.formatDistribution} ---`, value: '' },
    { metric: 'Shorts', value: `${analysis.formatDistribution.shorts}%` },
    { metric: t.regular, value: `${analysis.formatDistribution.regular}%` },
    { metric: t.long, value: `${analysis.formatDistribution.long}%` },
    // Revenue estimates
    { metric: `--- ${t.estimatedMonthlyRevenue} ---`, value: '' },
    { metric: t.low, value: `$${analysis.estimatedMonthlyRevenue.low.toFixed(2)}` },
    { metric: t.mid, value: `$${analysis.estimatedMonthlyRevenue.mid.toFixed(2)}` },
    { metric: t.high, value: `$${analysis.estimatedMonthlyRevenue.high.toFixed(2)}` },
  ];

  addDataRows(worksheet, summaryData, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, 24, 2);
}

function addProjectionsSheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  analysis: ChannelRevenueAnalysis,
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: t.period, key: 'period', width: COLUMN_WIDTHS.medium },
    { header: t.estimatedViews, key: 'views', width: COLUMN_WIDTHS.large, alignment: 'right', format: NUMBER_FORMATS.number },
    { header: t.low, key: 'low', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.currency },
    { header: t.mid, key: 'mid', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.currency },
    { header: t.high, key: 'high', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.currency },
    { header: t.growthApplied, key: 'growth', width: COLUMN_WIDTHS.small, alignment: 'center' },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.projections,
    title: t.projections,
    columns,
    freezeRow: 5,
    autoFilter: false,
  });

  const projectionsData = [
    {
      period: `3 ${t.months}`,
      views: analysis.projections.threeMonth.estimatedViews,
      low: analysis.projections.threeMonth.estimatedRevenue.low,
      mid: analysis.projections.threeMonth.estimatedRevenue.mid,
      high: analysis.projections.threeMonth.estimatedRevenue.high,
      growth: `+${analysis.projections.threeMonth.growthApplied.toFixed(1)}%`,
    },
    {
      period: `6 ${t.months}`,
      views: analysis.projections.sixMonth.estimatedViews,
      low: analysis.projections.sixMonth.estimatedRevenue.low,
      mid: analysis.projections.sixMonth.estimatedRevenue.mid,
      high: analysis.projections.sixMonth.estimatedRevenue.high,
      growth: `+${analysis.projections.sixMonth.growthApplied.toFixed(1)}%`,
    },
    {
      period: `12 ${t.months}`,
      views: analysis.projections.twelveMonth.estimatedViews,
      low: analysis.projections.twelveMonth.estimatedRevenue.low,
      mid: analysis.projections.twelveMonth.estimatedRevenue.mid,
      high: analysis.projections.twelveMonth.estimatedRevenue.high,
      growth: `+${analysis.projections.twelveMonth.growthApplied.toFixed(1)}%`,
    },
  ];

  const endRow = addDataRows(worksheet, projectionsData, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, endRow + 2, columns.length);
}

function addSponsorshipSheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  analysis: ChannelRevenueAnalysis,
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: t.sponsorshipType, key: 'type', width: COLUMN_WIDTHS.large },
    { header: t.lowRange, key: 'low', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.currency },
    { header: t.highRange, key: 'high', width: COLUMN_WIDTHS.medium, alignment: 'right', format: NUMBER_FORMATS.currency },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.sponsorshipRates,
    title: t.sponsorshipRates,
    subtitle: analysis.sponsorshipRates.basis,
    columns,
    freezeRow: 5,
    autoFilter: false,
  });

  const sponsorshipData = [
    { type: t.integration, low: analysis.sponsorshipRates.integration.low, high: analysis.sponsorshipRates.integration.high },
    { type: t.dedicated, low: analysis.sponsorshipRates.dedicated.low, high: analysis.sponsorshipRates.dedicated.high },
    { type: t.shortMention, low: analysis.sponsorshipRates.shortMention.low, high: analysis.sponsorshipRates.shortMention.high },
  ];

  const endRow = addDataRows(worksheet, sponsorshipData, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, endRow + 2, columns.length);
}

interface Translations {
  summary: string;
  revenueCalculator: string;
  revenueAnalysis: string;
  generatedOn: string;
  metric: string;
  value: string;
  inputSummary: string;
  monthlyViews: string;
  country: string;
  niche: string;
  shortsPercentage: string;
  regularPercentage: string;
  longPercentage: string;
  seasonality: string;
  yes: string;
  no: string;
  cpmAnalysis: string;
  baseCpm: string;
  adjustedCpm: string;
  revenueEstimates: string;
  monthly: string;
  yearly: string;
  low: string;
  mid: string;
  high: string;
  breakdown: string;
  multiplierType: string;
  countryMultiplier: string;
  nicheMultiplier: string;
  formatMultiplier: string;
  seasonalMultiplier: string;
  channelOverview: string;
  channel: string;
  subscribers: string;
  totalViews: string;
  totalVideos: string;
  avgViewsPerVideo: string;
  avgViewsPerMonth: string;
  viewGrowthRate: string;
  formatDistribution: string;
  regular: string;
  long: string;
  estimatedMonthlyRevenue: string;
  projections: string;
  period: string;
  estimatedViews: string;
  months: string;
  growthApplied: string;
  sponsorshipRates: string;
  sponsorshipType: string;
  lowRange: string;
  highRange: string;
  integration: string;
  dedicated: string;
  shortMention: string;
}

function getTranslations(locale: 'es' | 'en'): Translations {
  if (locale === 'es') {
    return {
      summary: 'Resumen',
      revenueCalculator: 'Calculadora de Ingresos',
      revenueAnalysis: 'Análisis de Ingresos',
      generatedOn: 'Generado el',
      metric: 'Métrica',
      value: 'Valor',
      inputSummary: 'Resumen de Entrada',
      monthlyViews: 'Vistas Mensuales',
      country: 'País',
      niche: 'Nicho',
      shortsPercentage: '% Shorts',
      regularPercentage: '% Regular',
      longPercentage: '% Largo',
      seasonality: 'Estacionalidad',
      yes: 'Sí',
      no: 'No',
      cpmAnalysis: 'Análisis de CPM',
      baseCpm: 'CPM Base',
      adjustedCpm: 'CPM Ajustado',
      revenueEstimates: 'Estimaciones de Ingresos',
      monthly: 'Mensual',
      yearly: 'Anual',
      low: 'Bajo',
      mid: 'Medio',
      high: 'Alto',
      breakdown: 'Desglose',
      multiplierType: 'Tipo de Multiplicador',
      countryMultiplier: 'Multiplicador País',
      nicheMultiplier: 'Multiplicador Nicho',
      formatMultiplier: 'Multiplicador Formato',
      seasonalMultiplier: 'Multiplicador Estacional',
      channelOverview: 'Resumen del Canal',
      channel: 'Canal',
      subscribers: 'Suscriptores',
      totalViews: 'Vistas Totales',
      totalVideos: 'Total Videos',
      avgViewsPerVideo: 'Vistas Promedio/Video',
      avgViewsPerMonth: 'Vistas Promedio/Mes',
      viewGrowthRate: 'Tasa de Crecimiento',
      formatDistribution: 'Distribución de Formato',
      regular: 'Regular',
      long: 'Largo',
      estimatedMonthlyRevenue: 'Ingresos Mensuales Estimados',
      projections: 'Proyecciones',
      period: 'Período',
      estimatedViews: 'Vistas Estimadas',
      months: 'meses',
      growthApplied: 'Crecimiento',
      sponsorshipRates: 'Tarifas Patrocinio',
      sponsorshipType: 'Tipo',
      lowRange: 'Rango Bajo',
      highRange: 'Rango Alto',
      integration: 'Integración',
      dedicated: 'Dedicado',
      shortMention: 'Mención Corta',
    };
  }

  return {
    summary: 'Summary',
    revenueCalculator: 'Revenue Calculator',
    revenueAnalysis: 'Revenue Analysis',
    generatedOn: 'Generated on',
    metric: 'Metric',
    value: 'Value',
    inputSummary: 'Input Summary',
    monthlyViews: 'Monthly Views',
    country: 'Country',
    niche: 'Niche',
    shortsPercentage: '% Shorts',
    regularPercentage: '% Regular',
    longPercentage: '% Long',
    seasonality: 'Seasonality',
    yes: 'Yes',
    no: 'No',
    cpmAnalysis: 'CPM Analysis',
    baseCpm: 'Base CPM',
    adjustedCpm: 'Adjusted CPM',
    revenueEstimates: 'Revenue Estimates',
    monthly: 'Monthly',
    yearly: 'Yearly',
    low: 'Low',
    mid: 'Mid',
    high: 'High',
    breakdown: 'Breakdown',
    multiplierType: 'Multiplier Type',
    countryMultiplier: 'Country Multiplier',
    nicheMultiplier: 'Niche Multiplier',
    formatMultiplier: 'Format Multiplier',
    seasonalMultiplier: 'Seasonal Multiplier',
    channelOverview: 'Channel Overview',
    channel: 'Channel',
    subscribers: 'Subscribers',
    totalViews: 'Total Views',
    totalVideos: 'Total Videos',
    avgViewsPerVideo: 'Avg Views/Video',
    avgViewsPerMonth: 'Avg Views/Month',
    viewGrowthRate: 'View Growth Rate',
    formatDistribution: 'Format Distribution',
    regular: 'Regular',
    long: 'Long',
    estimatedMonthlyRevenue: 'Estimated Monthly Revenue',
    projections: 'Projections',
    period: 'Period',
    estimatedViews: 'Estimated Views',
    months: 'months',
    growthApplied: 'Growth',
    sponsorshipRates: 'Sponsorship Rates',
    sponsorshipType: 'Type',
    lowRange: 'Low Range',
    highRange: 'High Range',
    integration: 'Integration',
    dedicated: 'Dedicated',
    shortMention: 'Short Mention',
  };
}

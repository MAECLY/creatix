/**
 * Revenue Calculator PDF Export
 * Generates branded PDF reports for calculator and channel analysis
 */

import type {
  RevenueCalculatorInput,
  RevenueEstimate,
  ChannelRevenueAnalysis,
} from '@/types/revenue';
import { CreatixPDF, PDF_COLORS, formatNumber, formatCurrency } from '../core/pdf-document';

interface ExportOptions {
  tier: 'pro' | 'vip';
  locale: 'es' | 'en';
}

/**
 * Export Revenue Calculator to PDF
 */
export async function exportRevenueCalculatorPdf(
  input: RevenueCalculatorInput,
  result: RevenueEstimate,
  options: ExportOptions
): Promise<void> {
  const { tier, locale } = options;
  const t = getTranslations(locale);

  const pdf = new CreatixPDF({
    title: t.revenueCalculator,
    tier,
    locale,
  });

  // 1. Input Summary
  pdf.addSection(t.inputSummary, PDF_COLORS.primary);

  pdf.addTable(
    [
      { header: t.parameter, dataKey: 'parameter', width: 60, align: 'left' },
      { header: t.value, dataKey: 'value', width: 50, align: 'right' },
    ],
    [
      { parameter: t.monthlyViews, value: formatNumber(input.monthlyViews) },
      { parameter: t.country, value: input.countryCode.toUpperCase() },
      { parameter: t.niche, value: input.niche },
      { parameter: t.shortsPercentage, value: `${input.formatMix.shorts}%` },
      { parameter: t.regularPercentage, value: `${input.formatMix.regular}%` },
      { parameter: t.longPercentage, value: `${input.formatMix.long}%` },
      { parameter: t.seasonality, value: input.includeSeasonality ? t.yes : t.no },
    ]
  );

  // 2. CPM Analysis
  pdf.addSection(t.cpmAnalysis, PDF_COLORS.secondary);

  pdf.addTable(
    [
      { header: t.metric, dataKey: 'metric', width: 60, align: 'left' },
      { header: t.value, dataKey: 'value', width: 40, align: 'right' },
    ],
    [
      { metric: t.baseCpm, value: formatCurrency(result.baseCPM) },
      { metric: t.adjustedCpm, value: formatCurrency(result.adjustedCPM) },
      { metric: t.countryMultiplier, value: `x${result.breakdown.countryMultiplier.toFixed(2)}` },
      { metric: t.nicheMultiplier, value: `x${result.breakdown.nicheMultiplier.toFixed(2)}` },
      { metric: t.formatMultiplier, value: `x${result.breakdown.formatMultiplier.toFixed(2)}` },
      ...(result.breakdown.seasonalMultiplier ? [{ metric: t.seasonalMultiplier, value: `x${result.breakdown.seasonalMultiplier.toFixed(2)}` }] : []),
    ]
  );

  // 3. Revenue Estimates
  pdf.addSection(t.revenueEstimates, PDF_COLORS.success);

  pdf.addTable(
    [
      { header: t.period, dataKey: 'period', width: 35, align: 'left' },
      { header: t.low, dataKey: 'low', width: 30, align: 'right' },
      { header: t.mid, dataKey: 'mid', width: 30, align: 'right' },
      { header: t.high, dataKey: 'high', width: 30, align: 'right' },
    ],
    [
      {
        period: t.monthly,
        low: formatCurrency(result.monthlyRevenue.low),
        mid: formatCurrency(result.monthlyRevenue.mid),
        high: formatCurrency(result.monthlyRevenue.high),
      },
      {
        period: t.yearly,
        low: formatCurrency(result.yearlyRevenue.low),
        mid: formatCurrency(result.yearlyRevenue.mid),
        high: formatCurrency(result.yearlyRevenue.high),
      },
    ]
  );

  const filename = `revenue_calculator_${new Date().toISOString().split('T')[0]}.pdf`;
  pdf.save(filename);
}

/**
 * Export Channel Revenue Analysis to PDF
 */
export async function exportRevenueAnalysisPdf(
  analysis: ChannelRevenueAnalysis,
  options: ExportOptions
): Promise<void> {
  const { tier, locale } = options;
  const t = getTranslations(locale);

  const pdf = new CreatixPDF({
    title: `${t.revenueAnalysis}: ${analysis.channelTitle}`,
    tier,
    locale,
  });

  // 1. Channel Overview
  pdf.addSection(t.channelOverview, PDF_COLORS.primary);

  pdf.addTable(
    [
      { header: t.metric, dataKey: 'metric', width: 60, align: 'left' },
      { header: t.value, dataKey: 'value', width: 50, align: 'right' },
    ],
    [
      { metric: t.channel, value: analysis.channelTitle },
      { metric: t.subscribers, value: formatNumber(analysis.subscriberCount) },
      { metric: t.totalViews, value: formatNumber(analysis.totalViews) },
      { metric: t.totalVideos, value: formatNumber(analysis.totalVideos) },
      { metric: t.avgViewsPerVideo, value: formatNumber(analysis.avgViewsPerVideo) },
      { metric: t.avgViewsPerMonth, value: formatNumber(analysis.avgViewsPerMonth) },
      { metric: t.viewGrowthRate, value: `${analysis.viewGrowthRate >= 0 ? '+' : ''}${analysis.viewGrowthRate.toFixed(1)}%` },
    ]
  );

  // 2. Format Distribution
  pdf.addSection(t.formatDistribution, PDF_COLORS.secondary);

  pdf.addTable(
    [
      { header: t.format, dataKey: 'format', width: 50, align: 'left' },
      { header: t.percentage, dataKey: 'percentage', width: 40, align: 'center', format: 'percentage' },
    ],
    [
      { format: t.shorts, percentage: analysis.formatDistribution.shorts },
      { format: t.regular, percentage: analysis.formatDistribution.regular },
      { format: t.long, percentage: analysis.formatDistribution.long },
    ]
  );

  // 3. Monthly Revenue Estimate
  pdf.addSection(t.estimatedMonthlyRevenue, PDF_COLORS.success);

  pdf.addTable(
    [
      { header: t.estimate, dataKey: 'estimate', width: 50, align: 'left' },
      { header: t.amount, dataKey: 'amount', width: 50, align: 'right' },
    ],
    [
      { estimate: t.low, amount: formatCurrency(analysis.estimatedMonthlyRevenue.low) },
      { estimate: t.mid, amount: formatCurrency(analysis.estimatedMonthlyRevenue.mid) },
      { estimate: t.high, amount: formatCurrency(analysis.estimatedMonthlyRevenue.high) },
    ]
  );

  // 4. Projections
  pdf.addSection(t.projections, PDF_COLORS.accent);

  pdf.addTable(
    [
      { header: t.period, dataKey: 'period', width: 25, align: 'left' },
      { header: t.estimatedViews, dataKey: 'views', width: 25, align: 'right' },
      { header: t.low, dataKey: 'low', width: 22, align: 'right' },
      { header: t.mid, dataKey: 'mid', width: 22, align: 'right' },
      { header: t.high, dataKey: 'high', width: 22, align: 'right' },
    ],
    [
      {
        period: '3 ' + t.months,
        views: formatNumber(analysis.projections.threeMonth.estimatedViews),
        low: formatCurrency(analysis.projections.threeMonth.estimatedRevenue.low),
        mid: formatCurrency(analysis.projections.threeMonth.estimatedRevenue.mid),
        high: formatCurrency(analysis.projections.threeMonth.estimatedRevenue.high),
      },
      {
        period: '6 ' + t.months,
        views: formatNumber(analysis.projections.sixMonth.estimatedViews),
        low: formatCurrency(analysis.projections.sixMonth.estimatedRevenue.low),
        mid: formatCurrency(analysis.projections.sixMonth.estimatedRevenue.mid),
        high: formatCurrency(analysis.projections.sixMonth.estimatedRevenue.high),
      },
      {
        period: '12 ' + t.months,
        views: formatNumber(analysis.projections.twelveMonth.estimatedViews),
        low: formatCurrency(analysis.projections.twelveMonth.estimatedRevenue.low),
        mid: formatCurrency(analysis.projections.twelveMonth.estimatedRevenue.mid),
        high: formatCurrency(analysis.projections.twelveMonth.estimatedRevenue.high),
      },
    ]
  );

  // 5. Sponsorship Rates
  pdf.addSection(t.sponsorshipRates, PDF_COLORS.warning);

  pdf.addTable(
    [
      { header: t.sponsorshipType, dataKey: 'type', width: 40, align: 'left' },
      { header: t.lowRange, dataKey: 'low', width: 30, align: 'right' },
      { header: t.highRange, dataKey: 'high', width: 30, align: 'right' },
    ],
    [
      {
        type: t.integration,
        low: formatCurrency(analysis.sponsorshipRates.integration.low),
        high: formatCurrency(analysis.sponsorshipRates.integration.high),
      },
      {
        type: t.dedicated,
        low: formatCurrency(analysis.sponsorshipRates.dedicated.low),
        high: formatCurrency(analysis.sponsorshipRates.dedicated.high),
      },
      {
        type: t.shortMention,
        low: formatCurrency(analysis.sponsorshipRates.shortMention.low),
        high: formatCurrency(analysis.sponsorshipRates.shortMention.high),
      },
    ]
  );

  const filename = `revenue_analysis_${analysis.channelTitle.replace(/[^a-zA-Z0-9]/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
  pdf.save(filename);
}

interface Translations {
  revenueCalculator: string;
  revenueAnalysis: string;
  inputSummary: string;
  parameter: string;
  value: string;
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
  metric: string;
  baseCpm: string;
  adjustedCpm: string;
  countryMultiplier: string;
  nicheMultiplier: string;
  formatMultiplier: string;
  seasonalMultiplier: string;
  revenueEstimates: string;
  period: string;
  low: string;
  mid: string;
  high: string;
  monthly: string;
  yearly: string;
  channelOverview: string;
  channel: string;
  subscribers: string;
  totalViews: string;
  totalVideos: string;
  avgViewsPerVideo: string;
  avgViewsPerMonth: string;
  viewGrowthRate: string;
  formatDistribution: string;
  format: string;
  percentage: string;
  shorts: string;
  regular: string;
  long: string;
  estimatedMonthlyRevenue: string;
  estimate: string;
  amount: string;
  projections: string;
  estimatedViews: string;
  months: string;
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
      revenueCalculator: 'Calculadora de Ingresos',
      revenueAnalysis: 'Análisis de Ingresos',
      inputSummary: 'Resumen de Entrada',
      parameter: 'Parámetro',
      value: 'Valor',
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
      metric: 'Métrica',
      baseCpm: 'CPM Base',
      adjustedCpm: 'CPM Ajustado',
      countryMultiplier: 'Multiplicador País',
      nicheMultiplier: 'Multiplicador Nicho',
      formatMultiplier: 'Multiplicador Formato',
      seasonalMultiplier: 'Multiplicador Estacional',
      revenueEstimates: 'Estimaciones de Ingresos',
      period: 'Período',
      low: 'Bajo',
      mid: 'Medio',
      high: 'Alto',
      monthly: 'Mensual',
      yearly: 'Anual',
      channelOverview: 'Resumen del Canal',
      channel: 'Canal',
      subscribers: 'Suscriptores',
      totalViews: 'Vistas Totales',
      totalVideos: 'Total Videos',
      avgViewsPerVideo: 'Vistas Promedio/Video',
      avgViewsPerMonth: 'Vistas Promedio/Mes',
      viewGrowthRate: 'Tasa de Crecimiento',
      formatDistribution: 'Distribución de Formato',
      format: 'Formato',
      percentage: 'Porcentaje',
      shorts: 'Shorts',
      regular: 'Regular',
      long: 'Largo',
      estimatedMonthlyRevenue: 'Ingresos Mensuales Estimados',
      estimate: 'Estimación',
      amount: 'Monto',
      projections: 'Proyecciones',
      estimatedViews: 'Vistas Est.',
      months: 'meses',
      sponsorshipRates: 'Tarifas de Patrocinio',
      sponsorshipType: 'Tipo',
      lowRange: 'Rango Bajo',
      highRange: 'Rango Alto',
      integration: 'Integración',
      dedicated: 'Dedicado',
      shortMention: 'Mención Corta',
    };
  }

  return {
    revenueCalculator: 'Revenue Calculator',
    revenueAnalysis: 'Revenue Analysis',
    inputSummary: 'Input Summary',
    parameter: 'Parameter',
    value: 'Value',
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
    metric: 'Metric',
    baseCpm: 'Base CPM',
    adjustedCpm: 'Adjusted CPM',
    countryMultiplier: 'Country Multiplier',
    nicheMultiplier: 'Niche Multiplier',
    formatMultiplier: 'Format Multiplier',
    seasonalMultiplier: 'Seasonal Multiplier',
    revenueEstimates: 'Revenue Estimates',
    period: 'Period',
    low: 'Low',
    mid: 'Mid',
    high: 'High',
    monthly: 'Monthly',
    yearly: 'Yearly',
    channelOverview: 'Channel Overview',
    channel: 'Channel',
    subscribers: 'Subscribers',
    totalViews: 'Total Views',
    totalVideos: 'Total Videos',
    avgViewsPerVideo: 'Avg Views/Video',
    avgViewsPerMonth: 'Avg Views/Month',
    viewGrowthRate: 'View Growth Rate',
    formatDistribution: 'Format Distribution',
    format: 'Format',
    percentage: 'Percentage',
    shorts: 'Shorts',
    regular: 'Regular',
    long: 'Long',
    estimatedMonthlyRevenue: 'Estimated Monthly Revenue',
    estimate: 'Estimate',
    amount: 'Amount',
    projections: 'Projections',
    estimatedViews: 'Est. Views',
    months: 'months',
    sponsorshipRates: 'Sponsorship Rates',
    sponsorshipType: 'Type',
    lowRange: 'Low Range',
    highRange: 'High Range',
    integration: 'Integration',
    dedicated: 'Dedicated',
    shortMention: 'Short Mention',
  };
}

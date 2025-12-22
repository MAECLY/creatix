/**
 * CSV Export Module for Creatix YT
 * Extended CSV exports for all tools
 */

import Papa from 'papaparse';
import type { AnalyticsData } from './youtube';
import type { ExtendedTitleAnalysis, TitleTemplate, PowerWordPattern } from '@/types/titleGenerator';
import type { SingleDescriptionResult, ChannelDescriptionAnalysis } from '@/types/descriptionAnalyzer';
import type { BasicChannelData, EnhancedChannelData } from '@/types/compare';
import type { SingleVideoTagsResult, ExtendedTagAnalysis } from '@/types/tags';
import type { EnhancedAnalysisResult, TopFan } from './comments-enhanced';
import type {
  ROIEstimatorResult,
  VideoSelectorResult,
  AdsDetectorResult,
  BudgetPlannerResult,
} from '@/types/ads-analyzer';
import type {
  RevenueEstimate,
  RevenueCalculatorInput,
  ChannelRevenueAnalysis,
} from '@/types/revenue';

// ============================================
// UTILITIES
// ============================================

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9-_]/g, '_').substring(0, 50);
}

function downloadCsvFile(csvContent: string, filename: string): void {
  // Add BOM for Excel UTF-8 compatibility
  const csvWithBom = '\ufeff' + csvContent;
  const blob = new Blob([csvWithBom], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.round(seconds % 60);
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// ============================================
// CHANNEL ANALYZER EXPORT (Enhanced)
// ============================================

export function exportChannelVideosCSV(data: AnalyticsData): void {
  const csvData = data.videos.map((v) => {
    const isShort = v.durationSeconds < 60;
    const engagementRate = v.viewCount > 0
      ? ((v.likeCount + v.commentCount) / v.viewCount * 100).toFixed(2)
      : '0.00';

    return {
      'Video ID': v.id,
      'Título': v.title,
      'Fecha Publicación': new Date(v.publishedAt).toISOString().split('T')[0],
      'Vistas': v.viewCount,
      'Likes': v.likeCount,
      'Comentarios': v.commentCount,
      'Duración': formatDuration(v.durationSeconds),
      'Duración (seg)': v.durationSeconds,
      'Tasa Engagement (%)': engagementRate,
      'Es Short': isShort ? 'Sí' : 'No',
      'URL': `https://youtube.com/watch?v=${v.id}`,
    };
  });

  const csv = Papa.unparse(csvData);
  const filename = `${sanitizeFilename(data.channel.title)}_videos_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportChannelMonthlyCSV(data: AnalyticsData): void {
  // Calculate additional metrics per month
  const videosByMonth: Record<string, typeof data.videos> = {};
  data.videos.forEach(v => {
    const date = new Date(v.publishedAt);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    if (!videosByMonth[monthKey]) videosByMonth[monthKey] = [];
    videosByMonth[monthKey].push(v);
  });

  const csvData = Object.entries(data.monthlyStats)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, stats]) => {
      const monthVideos = videosByMonth[month] || [];
      const totalLikes = monthVideos.reduce((sum, v) => sum + v.likeCount, 0);
      const totalComments = monthVideos.reduce((sum, v) => sum + v.commentCount, 0);
      const engagementRate = stats.totalViews > 0
        ? ((totalLikes + totalComments) / stats.totalViews * 100).toFixed(2)
        : '0.00';

      return {
        'Mes': month,
        'Videos': stats.count,
        'Vistas Totales': stats.totalViews,
        'Vistas Promedio': Math.round(stats.avgViews),
        'Duración Total': formatDuration(stats.totalDuration),
        'Duración Promedio': formatDuration(Math.round(stats.avgDuration)),
        'Likes Totales': totalLikes,
        'Comentarios Totales': totalComments,
        'Engagement Rate (%)': engagementRate,
      };
    });

  const csv = Papa.unparse(csvData);
  const filename = `${sanitizeFilename(data.channel.title)}_mensual_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportChannelYearlyCSV(data: AnalyticsData): void {
  // Find best/worst months per year
  const monthlyByYear: Record<string, { month: string; views: number }[]> = {};
  Object.entries(data.monthlyStats).forEach(([month, stats]) => {
    const year = month.split('-')[0];
    if (!monthlyByYear[year]) monthlyByYear[year] = [];
    monthlyByYear[year].push({ month, views: stats.totalViews });
  });

  const csvData = Object.entries(data.yearlyStats)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([year, stats]) => {
      const months = monthlyByYear[year] || [];
      const bestMonth = months.length > 0
        ? months.reduce((best, curr) => curr.views > best.views ? curr : best).month
        : 'N/A';
      const worstMonth = months.length > 0
        ? months.reduce((worst, curr) => curr.views < worst.views ? curr : worst).month
        : 'N/A';

      return {
        'Año': year,
        'Videos': stats.count,
        'Vistas Totales': stats.totalViews,
        'Vistas Promedio': Math.round(stats.avgViews),
        'Duración Total': formatDuration(stats.totalDuration),
        'Mejor Mes': bestMonth,
        'Peor Mes': worstMonth,
      };
    });

  const csv = Papa.unparse(csvData);
  const filename = `${sanitizeFilename(data.channel.title)}_anual_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

// ============================================
// TITLE GENERATOR EXPORT
// ============================================

export function exportTitleAnalysisCSV(analysis: ExtendedTitleAnalysis): void {
  const csvData = analysis.topPerformingTitles.map((title) => {
    // Detect patterns
    const hasNumbers = /\d/.test(title.title);
    const hasQuestion = /\?/.test(title.title);
    const hasEmojis = /[\u{1F300}-\u{1F9FF}]/u.test(title.title);
    const hasColon = /:/.test(title.title);
    const hasBrackets = /[\[\](){}]/.test(title.title);

    // Find power words used
    const powerWordsUsed = analysis.powerWords
      .filter(pw => title.title.toLowerCase().includes(pw.word.toLowerCase()))
      .map(pw => pw.word);

    return {
      'Título': title.title,
      'Video ID': title.videoId,
      'Vistas': title.viewCount,
      'Longitud': title.title.length,
      'Tiene Números': hasNumbers ? 'Sí' : 'No',
      'Tiene Pregunta': hasQuestion ? 'Sí' : 'No',
      'Tiene Emojis': hasEmojis ? 'Sí' : 'No',
      'Tiene Dos Puntos': hasColon ? 'Sí' : 'No',
      'Tiene Corchetes': hasBrackets ? 'Sí' : 'No',
      'Power Words': powerWordsUsed.join('; '),
      'Fecha': new Date(title.publishedAt).toISOString().split('T')[0],
    };
  });

  const csv = Papa.unparse(csvData);
  const filename = `${sanitizeFilename(analysis.channelTitle)}_titulos_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportPowerWordsCSV(analysis: ExtendedTitleAnalysis): void {
  const csvData = analysis.powerWords.map((pw: PowerWordPattern) => ({
    'Palabra': pw.word,
    'Frecuencia': pw.count,
    'Vistas Promedio': pw.avgViews,
    'Multiplicador': pw.performanceMultiplier.toFixed(2),
    'Categoría': pw.category,
  }));

  const csv = Papa.unparse(csvData);
  const filename = `${sanitizeFilename(analysis.channelTitle)}_power_words_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportTitleTemplatesCSV(templates: TitleTemplate[], channelName: string): void {
  const csvData = templates.map((template) => ({
    'Plantilla': template.template,
    'Ejemplos': template.examples.join('; '),
    'Vistas Promedio': template.avgViews,
    'Uso': template.count,
    'Confianza': template.confidence,
  }));

  const csv = Papa.unparse(csvData);
  const filename = `${sanitizeFilename(channelName)}_plantillas_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

// ============================================
// DESCRIPTION ANALYZER EXPORT
// ============================================

export function exportDescriptionSingleCSV(result: SingleDescriptionResult): void {
  const breakdown = result.seoScore.breakdown;

  const csvData = [{
    'Video ID': result.videoId,
    'Título': result.title,
    'Canal': result.channelTitle,
    'Fecha': new Date(result.publishedAt).toISOString().split('T')[0],
    'Vistas': result.viewCount,
    'Likes': result.likeCount,
    'Comentarios': result.commentCount,
    'SEO Score': result.seoScore.overall,
    'Score Longitud': breakdown.length.score,
    'Score Keywords': breakdown.keywords.score,
    'Score Links': breakdown.links.score,
    'Score Hashtags': breakdown.hashtags.score,
    'Score Timestamps': breakdown.timestamps.score,
    'Score CTA': breakdown.cta.score,
    'Palabras': result.wordCount,
    'Caracteres': result.descriptionLength,
    'Flesch Score': result.readability.fleschKincaid.toFixed(1),
    'Nivel Lectura': result.readability.gradeLevel,
    'Dificultad': result.readability.difficulty,
  }];

  const csv = Papa.unparse(csvData);
  const filename = `descripcion_${result.videoId}_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportDescriptionChannelCSV(result: ChannelDescriptionAnalysis): void {
  // Export all videos with their SEO scores
  const allVideos = [...result.topPerformingDescriptions, ...result.worstPerformingDescriptions];

  const csvData = allVideos.map((desc) => ({
    'Video ID': desc.videoId,
    'Título': desc.title,
    'Vistas': desc.viewCount,
    'SEO Score': desc.seoScore,
    'Palabras': desc.wordCount,
  }));

  const csv = Papa.unparse(csvData);
  const filename = `${sanitizeFilename(result.channelTitle)}_descripciones_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportDescriptionKeywordsCSV(result: ChannelDescriptionAnalysis): void {
  const csvData = result.commonKeywords.map((kw) => ({
    'Keyword': kw.keyword,
    'Frecuencia': kw.count,
    'Vistas Promedio': kw.avgViews,
    '% Videos': kw.percentage.toFixed(1),
  }));

  const csv = Papa.unparse(csvData);
  const filename = `${sanitizeFilename(result.channelTitle)}_keywords_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportDescriptionCTAsCSV(result: ChannelDescriptionAnalysis): void {
  const csvData = result.ctaPatterns.map((cta) => ({
    'Tipo CTA': cta.type,
    'Frase': cta.phrase,
    'Frecuencia': cta.count,
    'Vistas Promedio': cta.avgViews,
  }));

  const csv = Papa.unparse(csvData);
  const filename = `${sanitizeFilename(result.channelTitle)}_ctas_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

// ============================================
// CHANNEL COMPARE EXPORT
// ============================================

export function exportChannelCompareCSV(channels: (BasicChannelData | EnhancedChannelData)[]): void {
  const metrics = [
    'Suscriptores',
    'Videos',
    'Vistas Totales',
  ];

  const enhanced = channels.filter((ch): ch is EnhancedChannelData => 'avgViewsPerVideo' in ch);
  if (enhanced.length === channels.length) {
    metrics.push('Vistas Promedio', 'Engagement Rate', 'Videos/Mes', 'Edad (meses)');
  }

  // Create comparison rows
  const csvData = metrics.map(metric => {
    const row: Record<string, string | number> = { 'Métrica': metric };

    channels.forEach((ch, index) => {
      const label = `Canal ${String.fromCharCode(65 + index)} (${ch.title.substring(0, 20)})`;
      switch (metric) {
        case 'Suscriptores':
          row[label] = ch.subscriberCount;
          break;
        case 'Videos':
          row[label] = ch.videoCount;
          break;
        case 'Vistas Totales':
          row[label] = ch.viewCount;
          break;
        case 'Vistas Promedio':
          row[label] = (ch as EnhancedChannelData).avgViewsPerVideo || 0;
          break;
        case 'Engagement Rate':
          row[label] = ((ch as EnhancedChannelData).engagementRate || 0).toFixed(2) + '%';
          break;
        case 'Videos/Mes':
          row[label] = ((ch as EnhancedChannelData).uploadFrequency || 0).toFixed(1);
          break;
        case 'Edad (meses)':
          row[label] = (ch as EnhancedChannelData).channelAgeMonths || 0;
          break;
      }
    });

    return row;
  });

  const csv = Papa.unparse(csvData);
  const filename = `comparacion_canales_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportChannelCompareDetailCSV(channels: (BasicChannelData | EnhancedChannelData)[]): void {
  const csvData = channels.map((ch, index) => {
    const enhanced = ch as EnhancedChannelData;
    const hasEnhanced = 'avgViewsPerVideo' in ch;

    return {
      'Canal': `${String.fromCharCode(65 + index)} - ${ch.title}`,
      'ID': ch.id,
      'Suscriptores': ch.subscriberCount,
      'Videos': ch.videoCount,
      'Vistas Totales': ch.viewCount,
      'Vistas Promedio': hasEnhanced ? enhanced.avgViewsPerVideo : 'N/A',
      'Engagement Rate (%)': hasEnhanced ? enhanced.engagementRate.toFixed(2) : 'N/A',
      'Videos/Mes': hasEnhanced ? enhanced.uploadFrequency.toFixed(1) : 'N/A',
      'Shorts (%)': hasEnhanced ? enhanced.shortsPercentage.toFixed(1) : 'N/A',
      'Edad (meses)': hasEnhanced ? enhanced.channelAgeMonths : 'N/A',
    };
  });

  const csv = Papa.unparse(csvData);
  const filename = `comparacion_detalle_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

// ============================================
// TAGS EXTRACTOR EXPORT
// ============================================

export function exportTagsSingleCSV(result: SingleVideoTagsResult): void {
  const csvData = result.tags.map((tag, index) => ({
    '#': index + 1,
    'Tag': tag,
    'Video ID': result.videoId,
    'Título Video': result.title,
    'Canal': result.channelTitle,
    'Vistas': result.viewCount,
  }));

  const csv = Papa.unparse(csvData);
  const filename = `tags_${result.videoId}_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportTagsChannelCSV(result: ExtendedTagAnalysis): void {
  const csvData = result.topTags.map((tag) => ({
    'Tag': tag.tag,
    'Frecuencia': tag.count,
    '% Videos': tag.percentage.toFixed(1),
    'Vistas Promedio': tag.avgViews,
  }));

  const csv = Papa.unparse(csvData);
  const filename = `${sanitizeFilename(result.channelTitle)}_tags_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportTagEffectivenessCSV(result: ExtendedTagAnalysis): void {
  const csvData = result.tagEffectiveness.map((tag) => ({
    'Tag': tag.tag,
    'Uso': tag.usageCount,
    'Vistas Totales': tag.totalViews,
    'Vistas por Uso': tag.viewsPerUse,
  }));

  const csv = Papa.unparse(csvData);
  const filename = `${sanitizeFilename(result.channelTitle)}_tags_efectividad_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

// ============================================
// COMMENTS ANALYZER EXPORT
// ============================================

export function exportCommentsCSV(result: EnhancedAnalysisResult): void {
  const allComments = [
    ...result.topPositiveComments,
    ...result.topNegativeComments,
    ...result.mostEngagedComments,
  ];

  // Remove duplicates
  const seen = new Set<string>();
  const uniqueComments = allComments.filter(c => {
    if (seen.has(c.comment.id)) return false;
    seen.add(c.comment.id);
    return true;
  });

  const csvData = uniqueComments.map((c) => ({
    'ID': c.comment.id,
    'Autor': c.comment.authorDisplayName,
    'Texto': c.comment.text.substring(0, 500),
    'Fecha': new Date(c.comment.publishedAt).toISOString().split('T')[0],
    'Likes': c.comment.likeCount,
    'Respuestas': c.comment.replyCount,
    'Sentimiento': c.sentiment,
    'Score': c.comparative.toFixed(3),
    'Intensidad': c.intensity,
    'Video ID': c.comment.videoId || '',
    'Video Título': c.comment.videoTitle || '',
  }));

  const csv = Papa.unparse(csvData);
  const filename = `comentarios_${result.mode}_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportCommentsKeywordsCSV(result: EnhancedAnalysisResult): void {
  const csvData = result.topKeywords.map((kw) => ({
    'Palabra': kw.word,
    'Frecuencia': kw.count,
    'Sentimiento': kw.sentiment,
  }));

  const csv = Papa.unparse(csvData);
  const filename = `comentarios_keywords_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportTopFansCSV(result: EnhancedAnalysisResult): void {
  const csvData = result.topFans.map((fan: TopFan) => ({
    'Usuario': fan.authorDisplayName,
    'Comentarios': fan.commentCount,
    'Likes Totales': fan.totalLikes,
    'Sentimiento Promedio': fan.avgSentiment.toFixed(3),
    'Canal ID': fan.authorChannelId || '',
  }));

  const csv = Papa.unparse(csvData);
  const filename = `top_fans_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

// ============================================
// ADS ANALYZER EXPORT
// ============================================

export function exportROIEstimateCSV(result: ROIEstimatorResult): void {
  const csvData = [{
    'Presupuesto': result.budget,
    'Objetivo': result.objective,
    'Nicho': result.niche,
    'Región': result.region,
    'Vistas Est. Min': result.estimatedViews.min,
    'Vistas Est. Media': result.estimatedViews.mid,
    'Vistas Est. Max': result.estimatedViews.max,
    'Subs Est. Min': result.estimatedSubscribers?.min || 'N/A',
    'Subs Est. Media': result.estimatedSubscribers?.mid || 'N/A',
    'Subs Est. Max': result.estimatedSubscribers?.max || 'N/A',
    'Clicks Est. Min': result.estimatedClicks?.min || 'N/A',
    'Clicks Est. Media': result.estimatedClicks?.mid || 'N/A',
    'Clicks Est. Max': result.estimatedClicks?.max || 'N/A',
    'Costo/Resultado Min': result.costPerResult.min.toFixed(4),
    'Costo/Resultado Mid': result.costPerResult.mid.toFixed(4),
    'Costo/Resultado Max': result.costPerResult.max.toFixed(4),
    'ROI Estimado (%)': result.estimatedROIPercentage,
  }];

  const csv = Papa.unparse(csvData);
  const filename = `roi_estimacion_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportVideoSelectorCSV(result: VideoSelectorResult): void {
  const csvData = result.rankedVideos.map((v) => ({
    'Video ID': v.video.id,
    'Título': v.video.title,
    'Score Total': v.overallScore,
    'Tier': v.promotionTier,
    'Score Engagement': v.scores.engagementRate,
    'Score Velocidad': v.scores.viewVelocity,
    'Score Relevancia': v.scores.topicRelevance,
    'Score Thumbnail': v.scores.thumbnailQuality,
    'Score Duración': v.scores.contentLength,
    'Score Recencia': v.scores.recency,
    'Vistas': v.video.viewCount,
    'Likes': v.video.likeCount,
    'Comentarios': v.video.commentCount,
    'Razones': v.recommendationReasons.join('; '),
    'Advertencias': v.warnings.join('; '),
  }));

  const csv = Papa.unparse(csvData);
  const filename = `${sanitizeFilename(result.channelTitle)}_videos_promocion_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportAdsDetectorCSV(result: AdsDetectorResult): void {
  const csvData = result.flaggedVideos.map((v) => ({
    'Video ID': v.video.id,
    'Título': v.video.title,
    'Probabilidad Paid (%)': v.paidPromotionProbability,
    'Confianza': v.confidenceLevel,
    'Indicadores': v.indicators.map(i => `${i.type}(${i.severity})`).join('; '),
    'Análisis': v.analysis,
    'Vistas': v.video.viewCount,
    'Likes': v.video.likeCount,
    'Fecha': new Date(v.video.publishedAt).toISOString().split('T')[0],
  }));

  const csv = Papa.unparse(csvData);
  const filename = `${sanitizeFilename(result.channelTitle)}_ads_detector_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportBudgetPlannerCSV(result: BudgetPlannerResult): void {
  const csvData = [{
    'Objetivo': result.goalType,
    'Meta': result.targetAmount,
    'Presupuesto Min': result.estimatedBudget.min.toFixed(2),
    'Presupuesto Media': result.estimatedBudget.mid.toFixed(2),
    'Presupuesto Max': result.estimatedBudget.max.toFixed(2),
    'Duración Min (días)': result.estimatedDurationDays.min,
    'Duración Media (días)': result.estimatedDurationDays.mid,
    'Duración Max (días)': result.estimatedDurationDays.max,
    'Presupuesto Diario': result.recommendedDailyBudget.toFixed(2),
    'Tipo Campaña': result.recommendedCampaignType,
    'Razón': result.campaignTypeReason,
  }];

  const csv = Papa.unparse(csvData);
  const filename = `budget_planner_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

// ============================================
// REVENUE CALCULATOR EXPORT
// ============================================

export function exportRevenueCalculatorCSV(
  input: RevenueCalculatorInput,
  result: RevenueEstimate
): void {
  const csvData = [{
    'Vistas Mensuales': input.monthlyViews,
    'País': input.countryCode,
    'Nicho': input.niche,
    '% Shorts': input.formatMix.shorts,
    '% Regular': input.formatMix.regular,
    '% Long': input.formatMix.long,
    'CPM Base': result.baseCPM.toFixed(2),
    'CPM Ajustado': result.adjustedCPM.toFixed(2),
    'Mult. País': result.breakdown.countryMultiplier.toFixed(2),
    'Mult. Nicho': result.breakdown.nicheMultiplier.toFixed(2),
    'Mult. Formato': result.breakdown.formatMultiplier.toFixed(2),
    'Mult. Temporal': result.breakdown.seasonalMultiplier?.toFixed(2) || 'N/A',
    'Revenue Mensual Min': result.monthlyRevenue.low.toFixed(2),
    'Revenue Mensual Media': result.monthlyRevenue.mid.toFixed(2),
    'Revenue Mensual Max': result.monthlyRevenue.high.toFixed(2),
    'Revenue Anual Min': result.yearlyRevenue.low.toFixed(2),
    'Revenue Anual Media': result.yearlyRevenue.mid.toFixed(2),
    'Revenue Anual Max': result.yearlyRevenue.high.toFixed(2),
  }];

  const csv = Papa.unparse(csvData);
  const filename = `revenue_calculator_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportRevenueAnalysisCSV(result: ChannelRevenueAnalysis): void {
  const csvData = [{
    'Canal': result.channelTitle,
    'Suscriptores': result.subscriberCount,
    'Vistas Totales': result.totalViews,
    'Videos': result.totalVideos,
    'Vistas Promedio': result.avgViewsPerVideo,
    'Vistas Mensuales': result.avgViewsPerMonth,
    'Crecimiento (%)': result.viewGrowthRate.toFixed(2),
    '% Shorts': result.formatDistribution.shorts.toFixed(1),
    '% Regular': result.formatDistribution.regular.toFixed(1),
    '% Long': result.formatDistribution.long.toFixed(1),
    'Revenue Mensual Min': result.estimatedMonthlyRevenue.low.toFixed(2),
    'Revenue Mensual Media': result.estimatedMonthlyRevenue.mid.toFixed(2),
    'Revenue Mensual Max': result.estimatedMonthlyRevenue.high.toFixed(2),
    'Sponsor Integración Min': result.sponsorshipRates.integration.low.toFixed(2),
    'Sponsor Integración Max': result.sponsorshipRates.integration.high.toFixed(2),
    'Sponsor Dedicado Min': result.sponsorshipRates.dedicated.low.toFixed(2),
    'Sponsor Dedicado Max': result.sponsorshipRates.dedicated.high.toFixed(2),
  }];

  const csv = Papa.unparse(csvData);
  const filename = `${sanitizeFilename(result.channelTitle)}_revenue_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

export function exportRevenueProjectionsCSV(result: ChannelRevenueAnalysis): void {
  const projections = [
    result.projections.threeMonth,
    result.projections.sixMonth,
    result.projections.twelveMonth,
  ];

  const csvData = projections.map((p) => ({
    'Período': p.period,
    'Vistas Estimadas': p.estimatedViews,
    'Revenue Min': p.estimatedRevenue.low.toFixed(2),
    'Revenue Media': p.estimatedRevenue.mid.toFixed(2),
    'Revenue Max': p.estimatedRevenue.high.toFixed(2),
    'Crecimiento Aplicado (%)': p.growthApplied.toFixed(2),
  }));

  const csv = Papa.unparse(csvData);
  const filename = `${sanitizeFilename(result.channelTitle)}_proyecciones_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

// ============================================
// TRENDING THUMBNAILS EXPORT
// ============================================

interface TrendingVideo {
  videoId: string;
  title: string;
  channelName: string;
  channelId: string;
  viewCount: number;
  publishedAt: string;
  thumbnailUrl: string;
  categoryId: string;
  duration: string;
}

export function exportTrendingThumbnailsCSV(
  videos: TrendingVideo[],
  region: string,
  category: string
): void {
  const csvData = videos.map((v, index) => ({
    'Posición': index + 1,
    'Video ID': v.videoId,
    'Título': v.title,
    'Canal': v.channelName,
    'Canal ID': v.channelId,
    'Vistas': v.viewCount,
    'Publicado': new Date(v.publishedAt).toISOString().split('T')[0],
    'Duración': v.duration,
    'Categoría': v.categoryId,
    'Región': region,
    'Categoría Filtro': category,
    'Thumbnail URL': v.thumbnailUrl,
  }));

  const csv = Papa.unparse(csvData);
  const filename = `trending_${region}_${category}_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

// ============================================
// THUMBNAIL PREVIEWER EXPORT
// ============================================

interface ThumbnailAnalysis {
  videoId?: string;
  dominantColor: string;
  paletteColors: string[];
  textColorRecommendation: 'light' | 'dark';
  contrastRatio?: number;
}

export function exportThumbnailAnalysisCSV(analysis: ThumbnailAnalysis): void {
  const csvData = [{
    'Video ID': analysis.videoId || 'Custom',
    'Color Dominante': analysis.dominantColor,
    'Paleta': analysis.paletteColors.join('; '),
    'Texto Recomendado': analysis.textColorRecommendation,
    'Ratio Contraste': analysis.contrastRatio?.toFixed(2) || 'N/A',
  }];

  const csv = Papa.unparse(csvData);
  const filename = `thumbnail_analisis_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCsvFile(csv, filename);
}

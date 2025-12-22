/**
 * TXT Export Module for Creatix YT
 * Generates formatted text reports with branding
 */

import type { AnalyticsData } from './youtube';
import type { ExtendedTitleAnalysis, TitleTemplate } from '@/types/titleGenerator';
import type { SingleDescriptionResult, ChannelDescriptionAnalysis } from '@/types/descriptionAnalyzer';
import type { BasicChannelData, EnhancedChannelData } from '@/types/compare';
import type { SingleVideoTagsResult, ExtendedTagAnalysis } from '@/types/tags';
import type { EnhancedAnalysisResult } from './comments-enhanced';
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
// BRANDING & UTILITIES
// ============================================

const CREATIX_HEADER = `
╔══════════════════════════════════════════════════════════════════╗
║                                                                  ║
║     ██████╗██████╗ ███████╗ █████╗ ████████╗██╗██╗  ██╗         ║
║    ██╔════╝██╔══██╗██╔════╝██╔══██╗╚══██╔══╝██║╚██╗██╔╝         ║
║    ██║     ██████╔╝█████╗  ███████║   ██║   ██║ ╚███╔╝          ║
║    ██║     ██╔══██╗██╔══╝  ██╔══██║   ██║   ██║ ██╔██╗          ║
║    ╚██████╗██║  ██║███████╗██║  ██║   ██║   ██║██╔╝ ██╗         ║
║     ╚═════╝╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝   ╚═╝   ╚═╝╚═╝  ╚═╝         ║
║                     YouTube Creator Tools                        ║
║                                                                  ║
╚══════════════════════════════════════════════════════════════════╝
`.trim();

const CREATIX_FOOTER = `
────────────────────────────────────────────────────────────────────
🌐 https://creatix-yt.vercel.app
💜 ¿Te fue útil? Apóyanos en Ko-fi: https://ko-fi.com/creatixyt
────────────────────────────────────────────────────────────────────
`.trim();

function createReportHeader(title: string, date: Date = new Date()): string {
  const formattedDate = date.toLocaleString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return `${CREATIX_HEADER}

${title.toUpperCase()}
Generado: ${formattedDate}
────────────────────────────────────────────────────────────────────
`;
}

function _createSection(title: string): string {
  return `
══════════════════════════════════════════════════════════════════
                    ${title.toUpperCase()}
══════════════════════════════════════════════════════════════════
`;
}

function createSubsection(title: string): string {
  return `
${title}
────────────────────────────────────────────────────────────────────`;
}

function formatNumber(num: number): string {
  if (num >= 1_000_000_000) {
    return (num / 1_000_000_000).toFixed(2) + 'B';
  }
  if (num >= 1_000_000) {
    return (num / 1_000_000).toFixed(2) + 'M';
  }
  if (num >= 1_000) {
    return (num / 1_000).toFixed(1) + 'K';
  }
  return num.toLocaleString('es-ES');
}

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.round(seconds % 60);

  if (hours > 0) {
    return `${hours}h ${minutes}m ${secs}s`;
  } else if (minutes > 0) {
    return `${minutes}m ${secs}s`;
  }
  return `${secs}s`;
}

function formatPercentage(num: number): string {
  return num.toFixed(1) + '%';
}

function formatCurrency(num: number): string {
  return '$' + num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function padRight(str: string, length: number): string {
  return str.substring(0, length).padEnd(length);
}

function padLeft(str: string, length: number): string {
  return str.substring(0, length).padStart(length);
}

function createProgressBar(value: number, max: number = 100, width: number = 20): string {
  const percentage = Math.min(value / max, 1);
  const filled = Math.round(percentage * width);
  const empty = width - filled;
  return '█'.repeat(filled) + '░'.repeat(empty);
}

function getTrendArrow(value: number): string {
  if (value > 0) return '▲';
  if (value < 0) return '▼';
  return '─';
}

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9-_]/g, '_').substring(0, 50);
}

function downloadTxtFile(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ============================================
// CHANNEL ANALYZER EXPORT
// ============================================

export function exportChannelAnalyzerTxt(data: AnalyticsData): void {
  const channel = data.channel;
  let report = createReportHeader('ANÁLISIS DE CANAL');

  // Channel Info
  report += createSubsection('📺 INFORMACIÓN DEL CANAL');
  report += `
   Canal:        ${channel.title}
   URL:          youtube.com/${channel.customUrl || `channel/${channel.id}`}
   Suscriptores: ${formatNumber(channel.subscriberCount)}
   Videos:       ${formatNumber(data.totalVideos)}
   Vistas Tot.:  ${formatNumber(data.totalViews)}
`;

  // Key Metrics
  report += createSubsection('📊 MÉTRICAS CLAVE');
  report += `
   ┌──────────────────┬──────────────────┐
   │ Vistas Promedio  │ ${padLeft(formatNumber(Math.round(data.avgViews)), 16)} │
   │ Duración Prom.   │ ${padLeft(formatDuration(Math.round(data.avgDuration)), 16)} │
   │ Duración Total   │ ${padLeft(formatDuration(data.totalDuration), 16)} │
   └──────────────────┴──────────────────┘
`;

  // Top 10 Videos
  const topVideos = [...data.videos]
    .sort((a, b) => b.viewCount - a.viewCount)
    .slice(0, 10);

  report += createSubsection('🏆 TOP 10 VIDEOS POR VISTAS');
  topVideos.forEach((video, index) => {
    const title = video.title.length > 55 ? video.title.substring(0, 52) + '...' : video.title;
    report += `
   ${index + 1}. ${title}
      • Vistas: ${formatNumber(video.viewCount)} | Likes: ${formatNumber(video.likeCount)} | Fecha: ${new Date(video.publishedAt).toLocaleDateString('es-ES')}
      • URL: https://youtu.be/${video.id}
`;
  });

  // Monthly Performance
  const monthlyEntries = Object.entries(data.monthlyStats)
    .sort(([a], [b]) => b.localeCompare(a))
    .slice(0, 12);

  if (monthlyEntries.length > 0) {
    report += createSubsection('📅 RENDIMIENTO MENSUAL (Últimos 12 meses)');
    report += `
   Mes          │ Videos │ Vistas    │ Promedio
   ─────────────┼────────┼───────────┼───────────`;

    monthlyEntries.forEach(([month, stats]) => {
      report += `
   ${padRight(month, 12)} │ ${padLeft(stats.count.toString(), 6)} │ ${padLeft(formatNumber(stats.totalViews), 9)} │ ${padLeft(formatNumber(Math.round(stats.avgViews)), 9)}`;
    });
    report += '\n';
  }

  // Yearly Performance
  const yearlyEntries = Object.entries(data.yearlyStats)
    .sort(([a], [b]) => b.localeCompare(a));

  if (yearlyEntries.length > 0) {
    report += createSubsection('📈 RENDIMIENTO ANUAL');
    report += `
   Año   │ Videos │ Vistas     │ Promedio
   ──────┼────────┼────────────┼────────────`;

    yearlyEntries.forEach(([year, stats]) => {
      report += `
   ${year}  │ ${padLeft(stats.count.toString(), 6)} │ ${padLeft(formatNumber(stats.totalViews), 10)} │ ${padLeft(formatNumber(Math.round(stats.avgViews)), 10)}`;
    });
    report += '\n';
  }

  // Calculate additional insights
  const totalLikes = data.videos.reduce((sum, v) => sum + v.likeCount, 0);
  const totalComments = data.videos.reduce((sum, v) => sum + v.commentCount, 0);
  const engagementRate = data.totalViews > 0 ? ((totalLikes + totalComments) / data.totalViews) * 100 : 0;

  const shorts = data.videos.filter(v => v.durationSeconds < 60);
  const regular = data.videos.filter(v => v.durationSeconds >= 60 && v.durationSeconds < 1200);
  const longForm = data.videos.filter(v => v.durationSeconds >= 1200);

  report += createSubsection('💡 INSIGHTS');
  report += `
   • Engagement Rate: ${formatPercentage(engagementRate)}
   • Total Likes: ${formatNumber(totalLikes)}
   • Total Comentarios: ${formatNumber(totalComments)}

   Distribución de Formato:
   • Shorts (<1 min):     ${shorts.length} videos (${formatPercentage((shorts.length / data.videos.length) * 100)})
   • Regular (1-20 min):  ${regular.length} videos (${formatPercentage((regular.length / data.videos.length) * 100)})
   • Long-form (>20 min): ${longForm.length} videos (${formatPercentage((longForm.length / data.videos.length) * 100)})
`;

  report += '\n' + CREATIX_FOOTER;

  const filename = `${sanitizeFilename(channel.title)}_informe_${new Date().toISOString().split('T')[0]}.txt`;
  downloadTxtFile(report, filename);
}

// ============================================
// TITLE GENERATOR EXPORT
// ============================================

export function exportTitleGeneratorTxt(
  analysis: ExtendedTitleAnalysis,
  templates: TitleTemplate[]
): void {
  let report = createReportHeader('ANÁLISIS DE TÍTULOS');

  report += createSubsection('📺 CANAL');
  report += `
   Canal: ${analysis.channelTitle}
   Videos analizados: ${analysis.totalVideosAnalyzed}
`;

  report += createSubsection('📏 LONGITUD DE TÍTULOS');
  report += `
   Promedio actual:    ${analysis.avgTitleLength} caracteres
   Rango óptimo:       ${analysis.optimalTitleLength.min}-${analysis.optimalTitleLength.max} caracteres

   Distribución:`;

  analysis.lengthDistribution.forEach(bucket => {
    const bar = createProgressBar(bucket.percentage, 100, 10);
    const optimal = bucket.min >= 31 && bucket.max <= 60 ? ' ⭐ ÓPTIMO' : '';
    report += `
   ${padRight(bucket.range + ' chars', 12)} ${bar} ${padLeft(formatPercentage(bucket.percentage), 5)} │ Vistas prom: ${formatNumber(bucket.avgViews)}${optimal}`;
  });

  report += createSubsection('\n🎯 PATRONES DE ÉXITO');
  report += `
   Patrón          │ Uso    │ Vistas Prom │ Multiplicador
   ────────────────┼────────┼─────────────┼──────────────
   Números         │ ${padLeft(formatPercentage(analysis.titlesWithNumbers.percentage), 6)} │ ${padLeft(formatNumber(analysis.titlesWithNumbers.avgViews), 11)} │ ${analysis.titlesWithNumbers.performanceMultiplier.toFixed(2)}x ${getTrendArrow(analysis.titlesWithNumbers.performanceMultiplier - 1)}
   Preguntas       │ ${padLeft(formatPercentage(analysis.titlesWithQuestions.percentage), 6)} │ ${padLeft(formatNumber(analysis.titlesWithQuestions.avgViews), 11)} │ ${analysis.titlesWithQuestions.performanceMultiplier.toFixed(2)}x ${getTrendArrow(analysis.titlesWithQuestions.performanceMultiplier - 1)}
   Emojis          │ ${padLeft(formatPercentage(analysis.titlesWithEmojis.percentage), 6)} │ ${padLeft(formatNumber(analysis.titlesWithEmojis.avgViews), 11)} │ ${analysis.titlesWithEmojis.performanceMultiplier.toFixed(2)}x ${getTrendArrow(analysis.titlesWithEmojis.performanceMultiplier - 1)}
   Dos puntos      │ ${padLeft(formatPercentage(analysis.titlesWithColons.percentage), 6)} │ ${padLeft(formatNumber(analysis.titlesWithColons.avgViews), 11)} │ ${analysis.titlesWithColons.performanceMultiplier.toFixed(2)}x ${getTrendArrow(analysis.titlesWithColons.performanceMultiplier - 1)}
   Corchetes       │ ${padLeft(formatPercentage(analysis.titlesWithBrackets.percentage), 6)} │ ${padLeft(formatNumber(analysis.titlesWithBrackets.avgViews), 11)} │ ${analysis.titlesWithBrackets.performanceMultiplier.toFixed(2)}x ${getTrendArrow(analysis.titlesWithBrackets.performanceMultiplier - 1)}
`;

  if (analysis.powerWords.length > 0) {
    report += createSubsection('💪 POWER WORDS MÁS EFECTIVAS');
    analysis.powerWords.slice(0, 10).forEach((pw, index) => {
      report += `
   ${index + 1}. "${pw.word}" (${pw.category})
      Uso: ${pw.count} videos │ Vistas prom: ${formatNumber(pw.avgViews)} │ Mult: ${pw.performanceMultiplier.toFixed(2)}x`;
    });
  }

  if (analysis.topPerformingTitles.length > 0) {
    report += createSubsection('\n🏆 TÍTULOS MÁS EXITOSOS');
    analysis.topPerformingTitles.slice(0, 5).forEach((title, index) => {
      report += `
   ${index + 1}. "${title.title}"
      Vistas: ${formatNumber(title.viewCount)} │ Fecha: ${new Date(title.publishedAt).toLocaleDateString('es-ES')}`;
    });
  }

  if (templates.length > 0) {
    report += createSubsection('\n📝 PLANTILLAS RECOMENDADAS');
    templates.slice(0, 5).forEach((template) => {
      const confidenceEmoji = template.confidence === 'high' ? '🟢' : template.confidence === 'medium' ? '🟡' : '🔴';
      report += `
   ┌─────────────────────────────────────────────────────────┐
   │ "${template.template}"
   │ Ejemplo: "${template.examples[0] || 'N/A'}"
   │ Confianza: ${confidenceEmoji} ${template.confidence.toUpperCase()} │ Vistas prom: ${formatNumber(template.avgViews)}
   └─────────────────────────────────────────────────────────┘`;
    });
  }

  report += '\n\n' + CREATIX_FOOTER;

  const filename = `${sanitizeFilename(analysis.channelTitle)}_titulos_${new Date().toISOString().split('T')[0]}.txt`;
  downloadTxtFile(report, filename);
}

// ============================================
// DESCRIPTION ANALYZER EXPORT
// ============================================

export function exportDescriptionAnalyzerSingleTxt(result: SingleDescriptionResult): void {
  let report = createReportHeader('ANÁLISIS SEO DE DESCRIPCIÓN');

  report += createSubsection('📺 INFORMACIÓN DEL VIDEO');
  report += `
   Título:  ${result.title}
   Canal:   ${result.channelTitle}
   Fecha:   ${new Date(result.publishedAt).toLocaleDateString('es-ES')}
   Vistas:  ${formatNumber(result.viewCount)}
`;

  report += createSubsection('📊 PUNTUACIÓN SEO');
  const scoreBar = createProgressBar(result.seoScore.overall, 100, 30);
  report += `
   Score General: ${result.seoScore.overall}/100
   ${scoreBar}
`;

  report += createSubsection('📈 DESGLOSE DE COMPONENTES');
  const breakdown = result.seoScore.breakdown;
  report += `
   Componente      │ Score │ Máx │ Estado
   ────────────────┼───────┼─────┼────────
   Longitud        │ ${padLeft(breakdown.length.score.toString(), 5)} │ ${padLeft(breakdown.length.maxScore.toString(), 3)} │ ${breakdown.length.score >= breakdown.length.maxScore * 0.7 ? '✓ Bien' : '⚠ Mejorar'}
   Keywords        │ ${padLeft(breakdown.keywords.score.toString(), 5)} │ ${padLeft(breakdown.keywords.maxScore.toString(), 3)} │ ${breakdown.keywords.score >= breakdown.keywords.maxScore * 0.7 ? '✓ Bien' : '⚠ Mejorar'}
   Links           │ ${padLeft(breakdown.links.score.toString(), 5)} │ ${padLeft(breakdown.links.maxScore.toString(), 3)} │ ${breakdown.links.score >= breakdown.links.maxScore * 0.7 ? '✓ Bien' : '⚠ Mejorar'}
   Hashtags        │ ${padLeft(breakdown.hashtags.score.toString(), 5)} │ ${padLeft(breakdown.hashtags.maxScore.toString(), 3)} │ ${breakdown.hashtags.score >= breakdown.hashtags.maxScore * 0.7 ? '✓ Bien' : '⚠ Mejorar'}
   Timestamps      │ ${padLeft(breakdown.timestamps.score.toString(), 5)} │ ${padLeft(breakdown.timestamps.maxScore.toString(), 3)} │ ${breakdown.timestamps.score >= breakdown.timestamps.maxScore * 0.7 ? '✓ Bien' : '⚠ Mejorar'}
   Call to Action  │ ${padLeft(breakdown.cta.score.toString(), 5)} │ ${padLeft(breakdown.cta.maxScore.toString(), 3)} │ ${breakdown.cta.score >= breakdown.cta.maxScore * 0.7 ? '✓ Bien' : '⚠ Mejorar'}
`;

  if (result.keywords.length > 0) {
    report += createSubsection('🔑 KEYWORDS DETECTADAS');
    result.keywords.slice(0, 15).forEach((kw, index) => {
      report += `
   ${padLeft((index + 1).toString(), 2)}. ${padRight(kw.word, 20)} │ ${kw.count} usos │ Relevancia: ${formatPercentage(kw.relevance * 100)}`;
    });
  }

  report += createSubsection('\n📖 LEGIBILIDAD');
  report += `
   Flesch-Kincaid Score: ${result.readability.fleschKincaid.toFixed(1)}
   Nivel de grado:       ${result.readability.gradeLevel}
   Tiempo de lectura:    ${result.readability.readingTime}
   Dificultad:           ${result.readability.difficulty === 'easy' ? '🟢 Fácil' : result.readability.difficulty === 'medium' ? '🟡 Media' : '🔴 Difícil'}
   Palabras:             ${result.wordCount}
`;

  report += '\n' + CREATIX_FOOTER;

  const filename = `descripcion_${result.videoId}_${new Date().toISOString().split('T')[0]}.txt`;
  downloadTxtFile(report, filename);
}

export function exportDescriptionAnalyzerChannelTxt(result: ChannelDescriptionAnalysis): void {
  let report = createReportHeader('ANÁLISIS SEO DE DESCRIPCIONES');

  report += createSubsection('📺 CANAL');
  report += `
   Canal: ${result.channelTitle}
   Videos analizados: ${result.totalVideosAnalyzed}
`;

  report += createSubsection('📊 RESUMEN GENERAL');
  const scoreBar = createProgressBar(result.avgSEOScore, 100, 30);
  report += `
   Score SEO Promedio:     ${result.avgSEOScore.toFixed(1)}/100
   ${scoreBar}

   Longitud Promedio:      ${formatNumber(result.avgDescriptionLength)} caracteres
   Palabras Promedio:      ${result.avgWordCount.toFixed(0)}
`;

  report += createSubsection('📈 PATRONES DE OPTIMIZACIÓN');
  report += `
   Patrón          │ Uso    │ Vistas Prom │ Multiplicador
   ────────────────┼────────┼─────────────┼──────────────
   Con Links       │ ${padLeft(formatPercentage(result.descriptionsWithLinks.percentage), 6)} │ ${padLeft(formatNumber(result.descriptionsWithLinks.avgViews), 11)} │ ${result.descriptionsWithLinks.performanceMultiplier.toFixed(2)}x
   Con Timestamps  │ ${padLeft(formatPercentage(result.descriptionsWithTimestamps.percentage), 6)} │ ${padLeft(formatNumber(result.descriptionsWithTimestamps.avgViews), 11)} │ ${result.descriptionsWithTimestamps.performanceMultiplier.toFixed(2)}x
   Con Hashtags    │ ${padLeft(formatPercentage(result.descriptionsWithHashtags.percentage), 6)} │ ${padLeft(formatNumber(result.descriptionsWithHashtags.avgViews), 11)} │ ${result.descriptionsWithHashtags.performanceMultiplier.toFixed(2)}x
   Con CTA         │ ${padLeft(formatPercentage(result.descriptionsWithCTA.percentage), 6)} │ ${padLeft(formatNumber(result.descriptionsWithCTA.avgViews), 11)} │ ${result.descriptionsWithCTA.performanceMultiplier.toFixed(2)}x
`;

  if (result.commonKeywords.length > 0) {
    report += createSubsection('🔑 KEYWORDS MÁS USADAS');
    result.commonKeywords.slice(0, 10).forEach((kw, index) => {
      report += `
   ${padLeft((index + 1).toString(), 2)}. ${padRight(kw.keyword, 18)} │ ${padLeft(kw.count.toString(), 4)} usos │ ${formatNumber(kw.avgViews)} vistas prom`;
    });
  }

  if (result.ctaPatterns.length > 0) {
    report += createSubsection('\n📢 PATRONES DE CTA');
    report += `
   Tipo         │ Frase                        │ Uso  │ Vistas Prom
   ─────────────┼──────────────────────────────┼──────┼────────────`;
    result.ctaPatterns.slice(0, 8).forEach(cta => {
      const phrase = cta.phrase.length > 28 ? cta.phrase.substring(0, 25) + '...' : cta.phrase;
      report += `
   ${padRight(cta.type, 12)} │ ${padRight(phrase, 28)} │ ${padLeft(cta.count.toString(), 4)} │ ${formatNumber(cta.avgViews)}`;
    });
  }

  if (result.linkPatterns.length > 0) {
    report += createSubsection('\n🔗 USO DE ENLACES');
    result.linkPatterns.forEach(lp => {
      const bar = createProgressBar(lp.percentage, 100, 10);
      report += `
   ${padRight(lp.type, 12)} ${bar} ${formatPercentage(lp.percentage)}`;
    });
  }

  if (result.topPerformingDescriptions.length > 0) {
    report += createSubsection('\n🏆 MEJORES DESCRIPCIONES');
    result.topPerformingDescriptions.slice(0, 3).forEach((desc, index) => {
      report += `
   ${index + 1}. "${desc.title}"
      Score: ${desc.seoScore}/100 │ Vistas: ${formatNumber(desc.viewCount)}
      ✓ Buenas prácticas aplicadas`;
    });
  }

  if (result.worstPerformingDescriptions.length > 0) {
    report += createSubsection('\n⚠️ DESCRIPCIONES A MEJORAR');
    result.worstPerformingDescriptions.slice(0, 3).forEach((desc, index) => {
      report += `
   ${index + 1}. "${desc.title}"
      Score: ${desc.seoScore}/100 │ Vistas: ${formatNumber(desc.viewCount)}
      ✗ Necesita optimización`;
    });
  }

  report += '\n\n' + CREATIX_FOOTER;

  const filename = `${sanitizeFilename(result.channelTitle)}_descripciones_${new Date().toISOString().split('T')[0]}.txt`;
  downloadTxtFile(report, filename);
}

// ============================================
// CHANNEL COMPARE EXPORT
// ============================================

export function exportChannelCompareTxt(
  channels: (BasicChannelData | EnhancedChannelData)[]
): void {
  let report = createReportHeader('COMPARACIÓN DE CANALES');

  report += createSubsection('📊 CANALES COMPARADOS');
  channels.forEach((ch, index) => {
    report += `
   Canal ${String.fromCharCode(65 + index)}: ${ch.title}`;
  });
  report += '\n';

  report += createSubsection('📈 TABLA COMPARATIVA');

  // Header
  let header = '   Métrica            ';
  channels.forEach((ch, index) => {
    header += `│ ${padRight(`[${String.fromCharCode(65 + index)}] ${ch.title}`.substring(0, 15), 15)} `;
  });
  header += '│ 🏆';

  report += `
${header}
   ──────────────────────${channels.map(() => '┼─────────────────').join('')}┼────`;

  // Subscribers
  const maxSubs = Math.max(...channels.map(c => c.subscriberCount));
  let subsRow = '   Suscriptores       ';
  channels.forEach(ch => {
    subsRow += `│ ${padLeft(formatNumber(ch.subscriberCount), 15)} `;
  });
  const subsWinner = channels.findIndex(c => c.subscriberCount === maxSubs);
  subsRow += `│ ${String.fromCharCode(65 + subsWinner)}`;
  report += `\n${subsRow}`;

  // Videos
  const maxVideos = Math.max(...channels.map(c => c.videoCount));
  let videosRow = '   Videos totales     ';
  channels.forEach(ch => {
    videosRow += `│ ${padLeft(formatNumber(ch.videoCount), 15)} `;
  });
  const videosWinner = channels.findIndex(c => c.videoCount === maxVideos);
  videosRow += `│ ${String.fromCharCode(65 + videosWinner)}`;
  report += `\n${videosRow}`;

  // Views
  const maxViews = Math.max(...channels.map(c => c.viewCount));
  let viewsRow = '   Vistas totales     ';
  channels.forEach(ch => {
    viewsRow += `│ ${padLeft(formatNumber(ch.viewCount), 15)} `;
  });
  const viewsWinner = channels.findIndex(c => c.viewCount === maxViews);
  viewsRow += `│ ${String.fromCharCode(65 + viewsWinner)}`;
  report += `\n${viewsRow}`;

  // Enhanced metrics if available
  const enhanced = channels.filter((ch): ch is EnhancedChannelData => 'avgViewsPerVideo' in ch);
  if (enhanced.length === channels.length) {
    // Avg views per video
    const maxAvgViews = Math.max(...enhanced.map(c => c.avgViewsPerVideo));
    let avgViewsRow = '   Vistas promedio    ';
    enhanced.forEach(ch => {
      avgViewsRow += `│ ${padLeft(formatNumber(ch.avgViewsPerVideo), 15)} `;
    });
    const avgViewsWinner = enhanced.findIndex(c => c.avgViewsPerVideo === maxAvgViews);
    avgViewsRow += `│ ${String.fromCharCode(65 + avgViewsWinner)}`;
    report += `\n${avgViewsRow}`;

    // Engagement Rate
    const maxEngagement = Math.max(...enhanced.map(c => c.engagementRate));
    let engagementRow = '   Engagement Rate    ';
    enhanced.forEach(ch => {
      engagementRow += `│ ${padLeft(formatPercentage(ch.engagementRate), 15)} `;
    });
    const engagementWinner = enhanced.findIndex(c => c.engagementRate === maxEngagement);
    engagementRow += `│ ${String.fromCharCode(65 + engagementWinner)}`;
    report += `\n${engagementRow}`;

    // Upload Frequency
    const maxFreq = Math.max(...enhanced.map(c => c.uploadFrequency));
    let freqRow = '   Videos/mes         ';
    enhanced.forEach(ch => {
      freqRow += `│ ${padLeft(ch.uploadFrequency.toFixed(1), 15)} `;
    });
    const freqWinner = enhanced.findIndex(c => c.uploadFrequency === maxFreq);
    freqRow += `│ ${String.fromCharCode(65 + freqWinner)}`;
    report += `\n${freqRow}`;
  }

  report += '\n';

  // Summary
  report += createSubsection('🏆 RESUMEN');
  const metrics = ['Suscriptores', 'Videos', 'Vistas'];
  const winners = [subsWinner, videosWinner, viewsWinner];

  const winCount: Record<number, string[]> = {};
  winners.forEach((w, i) => {
    if (!winCount[w]) winCount[w] = [];
    winCount[w].push(metrics[i]);
  });

  Object.entries(winCount).forEach(([index, wins]) => {
    const ch = channels[parseInt(index)];
    report += `
   ${ch.title} gana en: ${wins.join(', ')}`;
  });

  report += '\n\n' + CREATIX_FOOTER;

  const filename = `comparacion_canales_${new Date().toISOString().split('T')[0]}.txt`;
  downloadTxtFile(report, filename);
}

// ============================================
// TAGS EXTRACTOR EXPORT
// ============================================

export function exportTagsSingleTxt(result: SingleVideoTagsResult): void {
  let report = createReportHeader('ANÁLISIS DE TAGS');

  report += createSubsection('📺 INFORMACIÓN DEL VIDEO');
  report += `
   Título:  ${result.title}
   Canal:   ${result.channelTitle}
   Fecha:   ${new Date(result.publishedAt).toLocaleDateString('es-ES')}
   Vistas:  ${formatNumber(result.viewCount)}

   Total de Tags: ${result.tagCount}
`;

  if (result.tags.length > 0) {
    report += createSubsection('🏷️ LISTA DE TAGS');
    result.tags.forEach((tag, index) => {
      report += `
   ${padLeft((index + 1).toString(), 3)}. ${tag}`;
    });
  } else {
    report += `
   ⚠️ Este video no tiene tags configurados.
`;
  }

  report += '\n\n' + CREATIX_FOOTER;

  const filename = `tags_${result.videoId}_${new Date().toISOString().split('T')[0]}.txt`;
  downloadTxtFile(report, filename);
}

export function exportTagsChannelTxt(result: ExtendedTagAnalysis): void {
  let report = createReportHeader('ANÁLISIS DE TAGS');

  report += createSubsection('📺 CANAL');
  report += `
   Canal: ${result.channelTitle}
   Videos analizados: ${result.totalVideosAnalyzed}
`;

  report += createSubsection('📊 RESUMEN');
  report += `
   Tags únicos encontrados:    ${formatNumber(result.totalUniqueTags)}
   Promedio tags por video:    ${result.avgTagsPerVideo.toFixed(1)}
   Videos con tags:            ${result.videosWithTags} (${formatPercentage((result.videosWithTags / result.totalVideosAnalyzed) * 100)})
   Videos sin tags:            ${result.videosWithoutTags} (${formatPercentage((result.videosWithoutTags / result.totalVideosAnalyzed) * 100)})
`;

  if (result.topTags.length > 0) {
    report += createSubsection('🏆 TOP 20 TAGS MÁS USADOS');
    report += `
   #  │ Tag                  │ Uso  │ Vistas Prom │ % Videos
   ───┼──────────────────────┼──────┼─────────────┼──────────`;
    result.topTags.slice(0, 20).forEach((tag, index) => {
      report += `
   ${padLeft((index + 1).toString(), 2)} │ ${padRight(tag.tag.substring(0, 20), 20)} │ ${padLeft(tag.count.toString(), 4)} │ ${padLeft(formatNumber(tag.avgViews), 11)} │ ${formatPercentage(tag.percentage)}`;
    });
  }

  if (result.tagEffectiveness.length > 0) {
    report += createSubsection('\n💎 TAGS MÁS EFECTIVOS (por vistas/uso)');
    result.tagEffectiveness.slice(0, 10).forEach((tag, index) => {
      report += `
   ${index + 1}. "${tag.tag}" → ${formatNumber(tag.viewsPerUse)} vistas promedio por uso`;
    });
  }

  // Distribution insight
  const avgTags = result.avgTagsPerVideo;
  let recommendation = '';
  if (avgTags < 5) {
    recommendation = '⚠️ Recomendación: Agrega más tags (6-15 es el rango óptimo)';
  } else if (avgTags > 20) {
    recommendation = '⚠️ Recomendación: Reduce la cantidad de tags, enfócate en los más relevantes';
  } else {
    recommendation = '✓ Tu promedio de tags está en un buen rango';
  }

  report += createSubsection('\n💡 RECOMENDACIONES');
  report += `
   ${recommendation}

   Tips:
   • Mantén entre 6-15 tags por video
   • Incluye tags de marca y de tema
   • Usa variaciones: singular y plural
   • Evita tags irrelevantes (penalización)
`;

  report += '\n' + CREATIX_FOOTER;

  const filename = `${sanitizeFilename(result.channelTitle)}_tags_${new Date().toISOString().split('T')[0]}.txt`;
  downloadTxtFile(report, filename);
}

// ============================================
// COMMENTS ANALYZER EXPORT
// ============================================

export function exportCommentsAnalyzerTxt(
  result: EnhancedAnalysisResult,
  videoTitle?: string
): void {
  let report = createReportHeader('ANÁLISIS DE COMENTARIOS');

  const modeLabel = result.mode === 'video' ? 'VIDEO' : 'CANAL';
  report += createSubsection(`📺 ${modeLabel}`);
  if (videoTitle) {
    report += `
   Título: ${videoTitle}`;
  }
  report += `
   Comentarios analizados: ${formatNumber(result.totalComments)}
   Fecha de análisis: ${new Date(result.analyzedAt).toLocaleDateString('es-ES')}
`;

  report += createSubsection('💭 ANÁLISIS DE SENTIMIENTO');
  const sentimentEmoji = result.overallSentiment === 'positive' ? '🟢' : result.overallSentiment === 'negative' ? '🔴' : '🟡';
  report += `
   Sentimiento General: ${sentimentEmoji} ${result.overallSentiment.toUpperCase()}
   Score Promedio: ${result.averageSentimentScore.toFixed(2)} (-1 a +1)

   Distribución:
   Positivo   ${createProgressBar(result.sentimentPercentages.positive, 100, 20)} ${formatPercentage(result.sentimentPercentages.positive)} (${result.sentimentBreakdown.positive})
   Neutral    ${createProgressBar(result.sentimentPercentages.neutral, 100, 20)} ${formatPercentage(result.sentimentPercentages.neutral)} (${result.sentimentBreakdown.neutral})
   Negativo   ${createProgressBar(result.sentimentPercentages.negative, 100, 20)} ${formatPercentage(result.sentimentPercentages.negative)} (${result.sentimentBreakdown.negative})
`;

  if (result.topPositiveComments.length > 0) {
    report += createSubsection('🟢 COMENTARIOS MÁS POSITIVOS');
    result.topPositiveComments.slice(0, 3).forEach((c) => {
      const text = c.comment.text.length > 100 ? c.comment.text.substring(0, 97) + '...' : c.comment.text;
      report += `
   "${text}"
   — @${c.comment.authorDisplayName} │ ❤️ ${c.comment.likeCount} likes │ Score: +${c.comparative.toFixed(2)}
`;
    });
  }

  if (result.topNegativeComments.length > 0) {
    report += createSubsection('🔴 COMENTARIOS MÁS NEGATIVOS');
    result.topNegativeComments.slice(0, 3).forEach((c) => {
      const text = c.comment.text.length > 100 ? c.comment.text.substring(0, 97) + '...' : c.comment.text;
      report += `
   "${text}"
   — @${c.comment.authorDisplayName} │ ❤️ ${c.comment.likeCount} likes │ Score: ${c.comparative.toFixed(2)}
`;
    });
  }

  report += createSubsection('📊 MÉTRICAS DE ENGAGEMENT');
  report += `
   Likes promedio por comentario:      ${result.engagementMetrics.avgLikesPerComment.toFixed(1)}
   Respuestas promedio por comentario: ${result.engagementMetrics.avgRepliesPerComment.toFixed(1)}
   Total de likes:                     ${formatNumber(result.engagementMetrics.totalLikes)}
   Total de respuestas:                ${formatNumber(result.engagementMetrics.totalReplies)}
`;

  if (result.topFans.length > 0) {
    report += createSubsection('⭐ TOP FANS');
    result.topFans.slice(0, 5).forEach((fan, index) => {
      const sentimentEmoji = fan.avgSentiment > 0.1 ? '🟢' : fan.avgSentiment < -0.1 ? '🔴' : '🟡';
      report += `
   ${index + 1}. @${fan.authorDisplayName}
      ${fan.commentCount} comentarios │ ${fan.totalLikes} likes recibidos │ ${sentimentEmoji} Sent: ${fan.avgSentiment > 0 ? '+' : ''}${fan.avgSentiment.toFixed(2)}`;
    });
  }

  if (result.topKeywords.length > 0) {
    report += createSubsection('\n🔑 PALABRAS CLAVE');
    const positive = result.topKeywords.filter(k => k.sentiment === 'positive').slice(0, 5);
    const negative = result.topKeywords.filter(k => k.sentiment === 'negative').slice(0, 5);
    const neutral = result.topKeywords.filter(k => k.sentiment === 'neutral').slice(0, 5);

    if (positive.length > 0) {
      report += `
   Positivas: ${positive.map(k => k.word).join(', ')}`;
    }
    if (negative.length > 0) {
      report += `
   Negativas: ${negative.map(k => k.word).join(', ')}`;
    }
    if (neutral.length > 0) {
      report += `
   Neutras: ${neutral.map(k => k.word).join(', ')}`;
    }
  }

  // VIP Features
  if (result.emojiAnalysis) {
    report += createSubsection('\n😀 ANÁLISIS DE EMOJIS');
    report += `
   Total emojis: ${result.emojiAnalysis.totalEmojis}
   Emojis únicos: ${result.emojiAnalysis.uniqueEmojis}

   Top emojis:`;
    result.emojiAnalysis.topEmojis.slice(0, 10).forEach(e => {
      const sentLabel = e.sentiment === 'positive' ? '🟢' : e.sentiment === 'negative' ? '🔴' : '🟡';
      report += ` ${e.emoji}(${e.count})${sentLabel}`;
    });
  }

  if (result.questions && result.questions.length > 0) {
    report += createSubsection('\n❓ PREGUNTAS DETECTADAS');
    result.questions.slice(0, 5).forEach((q) => {
      const replyStatus = q.hasCreatorReply ? '✅ Respondida' : '❗ Sin respuesta';
      const text = q.questionText.length > 80 ? q.questionText.substring(0, 77) + '...' : q.questionText;
      report += `
   "${text}"
   — @${q.comment.authorDisplayName} │ ${replyStatus}`;
    });
  }

  if (result.actionItems) {
    report += createSubsection('\n🎯 CENTRO DE ACCIÓN');
    if (result.actionItems.unansweredQuestions.length > 0) {
      report += `
   ⚠ ${result.actionItems.unansweredQuestions.length} preguntas sin responder de fans activos`;
    }
    if (result.actionItems.negativeFeedback.length > 0) {
      report += `
   ⚠ ${result.actionItems.negativeFeedback.length} comentarios negativos requieren atención`;
    }
    if (result.actionItems.topFansToEngage.length > 0) {
      report += `
   ✓ ${result.actionItems.topFansToEngage.length} top fans para agradecer`;
    }
  }

  report += '\n\n' + CREATIX_FOOTER;

  const filename = `comentarios_${result.mode}_${new Date().toISOString().split('T')[0]}.txt`;
  downloadTxtFile(report, filename);
}

// ============================================
// ADS ANALYZER EXPORT
// ============================================

export function exportAdsROITxt(result: ROIEstimatorResult): void {
  let report = createReportHeader('ESTIMADOR DE ROI - YOUTUBE ADS');

  report += createSubsection('💰 CONFIGURACIÓN');
  report += `
   Presupuesto:    ${formatCurrency(result.budget)}
   Objetivo:       ${result.objective === 'audience_growth' ? 'Crecimiento de audiencia' : result.objective === 'video_views' ? 'Vistas de video' : 'Tráfico web'}
   Nicho:          ${result.niche}
   Región:         ${result.region}
`;

  report += createSubsection('📊 RESULTADOS ESTIMADOS');
  report += `
   ┌─────────────────┬──────────┬──────────┬──────────┐
   │ Métrica         │ Mínimo   │ Medio    │ Máximo   │
   ├─────────────────┼──────────┼──────────┼──────────┤
   │ Vistas          │ ${padLeft(formatNumber(result.estimatedViews.min), 8)} │ ${padLeft(formatNumber(result.estimatedViews.mid), 8)} │ ${padLeft(formatNumber(result.estimatedViews.max), 8)} │`;

  if (result.estimatedSubscribers) {
    report += `
   │ Suscriptores    │ ${padLeft(formatNumber(result.estimatedSubscribers.min), 8)} │ ${padLeft(formatNumber(result.estimatedSubscribers.mid), 8)} │ ${padLeft(formatNumber(result.estimatedSubscribers.max), 8)} │`;
  }

  if (result.estimatedClicks) {
    report += `
   │ Clicks          │ ${padLeft(formatNumber(result.estimatedClicks.min), 8)} │ ${padLeft(formatNumber(result.estimatedClicks.mid), 8)} │ ${padLeft(formatNumber(result.estimatedClicks.max), 8)} │`;
  }

  report += `
   │ Costo/${result.resultType.substring(0, 4)}     │ ${padLeft(formatCurrency(result.costPerResult.min), 8)} │ ${padLeft(formatCurrency(result.costPerResult.mid), 8)} │ ${padLeft(formatCurrency(result.costPerResult.max), 8)} │
   └─────────────────┴──────────┴──────────┴──────────┘

   ROI Estimado: ${result.estimatedROIPercentage}%
`;

  if (result.recommendations.length > 0) {
    report += createSubsection('📌 RECOMENDACIONES');
    result.recommendations.forEach((rec, index) => {
      report += `
   ${index + 1}. ${rec}`;
    });
  }

  report += '\n\n' + CREATIX_FOOTER;

  const filename = `roi_estimacion_${new Date().toISOString().split('T')[0]}.txt`;
  downloadTxtFile(report, filename);
}

export function exportVideoSelectorTxt(result: VideoSelectorResult): void {
  let report = createReportHeader('SELECTOR DE VIDEOS PARA PROMOCIÓN');

  report += createSubsection('📺 CANAL');
  report += `
   Canal: ${result.channelTitle}
   Videos analizados: ${result.totalVideosAnalyzed}
`;

  report += createSubsection('🏆 TOP 5 VIDEOS PARA PROMOCIONAR');
  result.rankedVideos.slice(0, 5).forEach((v, index) => {
    const tierEmoji = v.promotionTier === 'excellent' ? '⭐' : v.promotionTier === 'good' ? '🟢' : v.promotionTier === 'moderate' ? '🟡' : '🔴';
    report += `
   #${index + 1} │ Score: ${v.overallScore}/100 │ ${tierEmoji} ${v.promotionTier.toUpperCase()}
   ────────────────────────────────────────────────────────────
   "${v.video.title}"

   Desglose:
   Engagement    ${createProgressBar(v.scores.engagementRate, 100, 20)} ${v.scores.engagementRate}
   Velocidad     ${createProgressBar(v.scores.viewVelocity, 100, 20)} ${v.scores.viewVelocity}
   Relevancia    ${createProgressBar(v.scores.topicRelevance, 100, 20)} ${v.scores.topicRelevance}
   Thumbnail     ${createProgressBar(v.scores.thumbnailQuality, 100, 20)} ${v.scores.thumbnailQuality}
   Duración      ${createProgressBar(v.scores.contentLength, 100, 20)} ${v.scores.contentLength}
   Recencia      ${createProgressBar(v.scores.recency, 100, 20)} ${v.scores.recency}
`;
    if (v.recommendationReasons.length > 0) {
      report += `
   ✓ ${v.recommendationReasons.join('\n   ✓ ')}`;
    }
    if (v.warnings.length > 0) {
      report += `
   ⚠ ${v.warnings.join('\n   ⚠ ')}`;
    }
    report += '\n';
  });

  report += createSubsection('💡 INSIGHTS');
  report += `
   Mejor formato: ${result.insights.bestFormat}
   Engagement promedio: ${formatPercentage(result.insights.avgEngagementRate)}`;
  if (result.insights.optimalPublishDay) {
    report += `
   Mejor día: ${result.insights.optimalPublishDay}`;
  }
  if (result.insights.optimalPublishHour !== null) {
    report += `
   Mejor hora: ${result.insights.optimalPublishHour}:00`;
  }

  report += '\n\n' + CREATIX_FOOTER;

  const filename = `${sanitizeFilename(result.channelTitle)}_videos_promocion_${new Date().toISOString().split('T')[0]}.txt`;
  downloadTxtFile(report, filename);
}

export function exportAdsDetectorTxt(result: AdsDetectorResult): void {
  let report = createReportHeader('DETECTOR DE PROMOCIÓN PAGADA');

  report += createSubsection('📺 CANAL');
  report += `
   Canal: ${result.channelTitle}
   Suscriptores: ${formatNumber(result.subscriberCount)}
   Videos analizados: ${result.totalVideosAnalyzed}
`;

  const assessmentEmoji = result.overallAssessment === 'likely_organic' ? '🟢' : result.overallAssessment === 'likely_promoted' ? '🔴' : '🟡';
  report += createSubsection('📊 EVALUACIÓN GENERAL');
  report += `
   ${assessmentEmoji} ${result.overallAssessment.replace(/_/g, ' ').toUpperCase()}

   ${result.summary}
`;

  report += createSubsection('📈 MÉTRICAS DEL CANAL');
  report += `
   Engagement promedio:       ${formatPercentage(result.channelMetrics.avgEngagementRate)}
   Ratio likes/vistas:        ${formatPercentage(result.channelMetrics.avgLikeToViewRatio)}
   Ratio comments/vistas:     ${formatPercentage(result.channelMetrics.avgCommentToViewRatio)}
   Ratio vistas/subs:         ${result.channelMetrics.viewsToSubsRatio.toFixed(2)}
   Vistas promedio por video: ${formatNumber(result.channelMetrics.avgViewsPerVideo)}
`;

  if (result.flaggedVideos.length > 0) {
    report += createSubsection('⚠️ VIDEOS FLAGUEADOS');
    result.flaggedVideos.forEach((v) => {
      const confEmoji = v.confidenceLevel === 'high' ? '🔴' : v.confidenceLevel === 'medium' ? '🟡' : '🟢';
      report += `
   "${v.video.title}"
   Probabilidad de pago: ${v.paidPromotionProbability}% │ Confianza: ${confEmoji} ${v.confidenceLevel.toUpperCase()}

   Indicadores detectados:`;
      v.indicators.forEach(ind => {
        const sevEmoji = ind.severity === 'high' ? '🔴' : ind.severity === 'medium' ? '🟡' : '🟢';
        report += `
   ${sevEmoji} ${ind.description}`;
      });
      report += '\n';
    });
  } else {
    report += `
   ✓ No se detectaron videos con señales de promoción pagada.
`;
  }

  report += '\n' + CREATIX_FOOTER;

  const filename = `${sanitizeFilename(result.channelTitle)}_ads_detector_${new Date().toISOString().split('T')[0]}.txt`;
  downloadTxtFile(report, filename);
}

export function exportBudgetPlannerTxt(result: BudgetPlannerResult): void {
  let report = createReportHeader('PLANIFICADOR DE PRESUPUESTO');

  report += createSubsection('🎯 OBJETIVO');
  report += `
   Meta: ${formatNumber(result.targetAmount)} ${result.goalType === 'subscribers' ? 'suscriptores' : result.goalType === 'views' ? 'vistas' : 'clicks'}
`;

  report += createSubsection('💰 PRESUPUESTO ESTIMADO');
  report += `
   ┌─────────────┬────────────┬────────────┬────────────┐
   │             │ Mínimo     │ Medio      │ Máximo     │
   ├─────────────┼────────────┼────────────┼────────────┤
   │ Presupuesto │ ${padLeft(formatCurrency(result.estimatedBudget.min), 10)} │ ${padLeft(formatCurrency(result.estimatedBudget.mid), 10)} │ ${padLeft(formatCurrency(result.estimatedBudget.max), 10)} │
   │ Duración    │ ${padLeft(result.estimatedDurationDays.min + ' días', 10)} │ ${padLeft(result.estimatedDurationDays.mid + ' días', 10)} │ ${padLeft(result.estimatedDurationDays.max + ' días', 10)} │
   └─────────────┴────────────┴────────────┴────────────┘

   Presupuesto diario recomendado: ${formatCurrency(result.recommendedDailyBudget)}
`;

  report += createSubsection('📋 TIPO DE CAMPAÑA RECOMENDADA');
  report += `
   ${result.recommendedCampaignType.toUpperCase()}
   ${result.campaignTypeReason}
`;

  if (result.strategyRecommendations.length > 0) {
    report += createSubsection('💡 ESTRATEGIAS RECOMENDADAS');
    result.strategyRecommendations.forEach((rec, index) => {
      report += `
   ${index + 1}. ${rec}`;
    });
  }

  report += '\n\n' + CREATIX_FOOTER;

  const filename = `budget_planner_${new Date().toISOString().split('T')[0]}.txt`;
  downloadTxtFile(report, filename);
}

// ============================================
// REVENUE CALCULATOR EXPORT
// ============================================

export function exportRevenueCalculatorTxt(
  input: RevenueCalculatorInput,
  result: RevenueEstimate
): void {
  let report = createReportHeader('CALCULADORA DE INGRESOS');

  report += createSubsection('📊 PARÁMETROS');
  report += `
   Vistas mensuales:    ${formatNumber(input.monthlyViews)}
   País objetivo:       ${input.countryCode}
   Nicho:               ${input.niche}

   Distribución de formato:
   Shorts   ${createProgressBar(input.formatMix.shorts, 100, 20)} ${formatPercentage(input.formatMix.shorts)}
   Regular  ${createProgressBar(input.formatMix.regular, 100, 20)} ${formatPercentage(input.formatMix.regular)}
   Long     ${createProgressBar(input.formatMix.long, 100, 20)} ${formatPercentage(input.formatMix.long)}
`;

  report += createSubsection('💰 ESTIMACIÓN DE CPM');
  report += `
   CPM Base:              ${formatCurrency(result.baseCPM)}

   Multiplicadores aplicados:
   • País:                ×${result.breakdown.countryMultiplier.toFixed(2)}
   • Nicho:               ×${result.breakdown.nicheMultiplier.toFixed(2)}
   • Formato:             ×${result.breakdown.formatMultiplier.toFixed(2)}`;
  if (result.breakdown.seasonalMultiplier) {
    report += `
   • Temporada:           ×${result.breakdown.seasonalMultiplier.toFixed(2)}`;
  }
  report += `

   CPM Ajustado:          ${formatCurrency(result.adjustedCPM)}
`;

  report += createSubsection('💵 INGRESOS ESTIMADOS');
  report += `
   ┌─────────────┬────────────┬────────────┬────────────┐
   │ Período     │ Mínimo     │ Medio      │ Máximo     │
   ├─────────────┼────────────┼────────────┼────────────┤
   │ Mensual     │ ${padLeft(formatCurrency(result.monthlyRevenue.low), 10)} │ ${padLeft(formatCurrency(result.monthlyRevenue.mid), 10)} │ ${padLeft(formatCurrency(result.monthlyRevenue.high), 10)} │
   │ Anual       │ ${padLeft(formatCurrency(result.yearlyRevenue.low), 10)} │ ${padLeft(formatCurrency(result.yearlyRevenue.mid), 10)} │ ${padLeft(formatCurrency(result.yearlyRevenue.high), 10)} │
   └─────────────┴────────────┴────────────┴────────────┘
`;

  report += '\n' + CREATIX_FOOTER;

  const filename = `revenue_calculator_${new Date().toISOString().split('T')[0]}.txt`;
  downloadTxtFile(report, filename);
}

export function exportRevenueAnalysisTxt(result: ChannelRevenueAnalysis): void {
  let report = createReportHeader('ANÁLISIS DE INGRESOS DEL CANAL');

  report += createSubsection('📺 CANAL');
  report += `
   Canal: ${result.channelTitle}
   Suscriptores:         ${formatNumber(result.subscriberCount)}
   Vistas totales:       ${formatNumber(result.totalViews)}
   Videos totales:       ${formatNumber(result.totalVideos)}
   Vistas promedio:      ${formatNumber(result.avgViewsPerVideo)}
   Vistas mensuales:     ${formatNumber(result.avgViewsPerMonth)}
   Crecimiento:          ${result.viewGrowthRate > 0 ? '+' : ''}${formatPercentage(result.viewGrowthRate)}
`;

  report += createSubsection('📊 DISTRIBUCIÓN DE FORMATO');
  report += `
   Shorts    ${createProgressBar(result.formatDistribution.shorts, 100, 20)} ${formatPercentage(result.formatDistribution.shorts)}
   Regular   ${createProgressBar(result.formatDistribution.regular, 100, 20)} ${formatPercentage(result.formatDistribution.regular)}
   Long      ${createProgressBar(result.formatDistribution.long, 100, 20)} ${formatPercentage(result.formatDistribution.long)}
`;

  report += createSubsection('💰 INGRESOS ESTIMADOS ACTUALES');
  report += `
   Mensual:  ${formatCurrency(result.estimatedMonthlyRevenue.low)} - ${formatCurrency(result.estimatedMonthlyRevenue.mid)} - ${formatCurrency(result.estimatedMonthlyRevenue.high)}
             (mínimo)            (medio)             (máximo)
`;

  report += createSubsection('📈 PROYECCIONES');
  report += `
   ┌──────────┬──────────────┬─────────────────────────────────┐
   │ Período  │ Vistas Est.  │ Revenue (min - med - max)       │
   ├──────────┼──────────────┼─────────────────────────────────┤
   │ 3 meses  │ ${padLeft(formatNumber(result.projections.threeMonth.estimatedViews), 12)} │ ${formatCurrency(result.projections.threeMonth.estimatedRevenue.low)} - ${formatCurrency(result.projections.threeMonth.estimatedRevenue.mid)} - ${formatCurrency(result.projections.threeMonth.estimatedRevenue.high)} │
   │ 6 meses  │ ${padLeft(formatNumber(result.projections.sixMonth.estimatedViews), 12)} │ ${formatCurrency(result.projections.sixMonth.estimatedRevenue.low)} - ${formatCurrency(result.projections.sixMonth.estimatedRevenue.mid)} - ${formatCurrency(result.projections.sixMonth.estimatedRevenue.high)} │
   │ 12 meses │ ${padLeft(formatNumber(result.projections.twelveMonth.estimatedViews), 12)} │ ${formatCurrency(result.projections.twelveMonth.estimatedRevenue.low)} - ${formatCurrency(result.projections.twelveMonth.estimatedRevenue.mid)} - ${formatCurrency(result.projections.twelveMonth.estimatedRevenue.high)} │
   └──────────┴──────────────┴─────────────────────────────────┘
   * Crecimiento mensual aplicado: ${formatPercentage(result.viewGrowthRate)}
`;

  report += createSubsection('🤝 TARIFAS DE SPONSORSHIP');
  report += `
   Tipo              │ Rango
   ──────────────────┼─────────────────
   Integración       │ ${formatCurrency(result.sponsorshipRates.integration.low)} - ${formatCurrency(result.sponsorshipRates.integration.high)}
   Video dedicado    │ ${formatCurrency(result.sponsorshipRates.dedicated.low)} - ${formatCurrency(result.sponsorshipRates.dedicated.high)}
   Mención corta     │ ${formatCurrency(result.sponsorshipRates.shortMention.low)} - ${formatCurrency(result.sponsorshipRates.shortMention.high)}

   Base de cálculo: ${result.sponsorshipRates.basis}
`;

  if (result.insights.length > 0) {
    report += createSubsection('💡 INSIGHTS');
    result.insights.forEach(insight => {
      const emoji = insight.type === 'positive' ? '✅' : insight.type === 'warning' ? '⚠️' : '💡';
      report += `
   ${emoji} ${insight.titleKey}${insight.value ? `: ${insight.value}` : ''}`;
    });
  }

  report += '\n\n' + CREATIX_FOOTER;

  const filename = `${sanitizeFilename(result.channelTitle)}_revenue_${new Date().toISOString().split('T')[0]}.txt`;
  downloadTxtFile(report, filename);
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

export function exportTrendingThumbnailsTxt(
  videos: TrendingVideo[],
  region: string,
  category: string
): void {
  let report = createReportHeader('THUMBNAILS EN TENDENCIA');

  report += createSubsection('🔍 FILTROS');
  report += `
   🌍 Región: ${region}
   📁 Categoría: ${category}
   📅 Fecha: ${new Date().toLocaleDateString('es-ES')}
`;

  report += createSubsection('🔥 TOP VIDEOS EN TENDENCIA');

  videos.slice(0, 20).forEach((video, index) => {
    const title = video.title.length > 60 ? video.title.substring(0, 57) + '...' : video.title;
    report += `
   #${index + 1} ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   📺 ${title}
   👤 Canal: ${video.channelName}
   👁️  Vistas: ${formatNumber(video.viewCount)} │ ⏱️  Duración: ${video.duration}
   📅 Publicado: ${new Date(video.publishedAt).toLocaleDateString('es-ES')}
   🔗 https://youtu.be/${video.videoId}
   🖼️  Thumbnail: ${video.thumbnailUrl}
`;
  });

  // Quick stats
  const avgViews = videos.reduce((sum, v) => sum + v.viewCount, 0) / videos.length;
  const uniqueChannels = new Set(videos.map(v => v.channelId)).size;

  report += createSubsection('📊 ESTADÍSTICAS RÁPIDAS');
  report += `
   Vistas promedio:     ${formatNumber(avgViews)}
   Canales únicos:      ${uniqueChannels}
   Videos analizados:   ${videos.length}
`;

  report += '\n' + CREATIX_FOOTER;

  const filename = `trending_${region}_${category}_${new Date().toISOString().split('T')[0]}.txt`;
  downloadTxtFile(report, filename);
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

export function exportThumbnailPreviewerTxt(analysis: ThumbnailAnalysis): void {
  let report = createReportHeader('ANÁLISIS DE THUMBNAIL');

  report += createSubsection('🖼️ INFORMACIÓN DE IMAGEN');
  report += `
   Fuente: ${analysis.videoId ? `Video ID: ${analysis.videoId}` : 'Imagen personalizada'}
`;

  report += createSubsection('🎨 PALETA DE COLORES');
  report += `
   Color Dominante:  ${analysis.dominantColor}

   Paleta completa:`;
  analysis.paletteColors.forEach((color, index) => {
    report += `
   ${index + 1}. ${color}`;
  });

  report += createSubsection('\n📝 RECOMENDACIONES DE TEXTO');
  report += `
   Color de texto recomendado: ${analysis.textColorRecommendation === 'light' ? 'CLARO (blanco)' : 'OSCURO (negro)'}`;
  if (analysis.contrastRatio) {
    report += `
   Ratio de contraste: ${analysis.contrastRatio.toFixed(1)}:1 ${analysis.contrastRatio >= 4.5 ? '✓ Accesible' : '⚠ Mejorar contraste'}`;
  }

  report += createSubsection('\n💡 TIPS DE OPTIMIZACIÓN');
  report += `
   • Los colores vibrantes captan más atención
   • Usa máximo 3-4 palabras en el thumbnail
   • El rostro humano aumenta CTR en 30%
   • Evita elementos en las esquinas (se recortan)
   • Mantén alta resolución (1280x720 mínimo)
   • Usa contraste alto entre texto y fondo
`;

  report += '\n' + CREATIX_FOOTER;

  const filename = `thumbnail_analisis_${new Date().toISOString().split('T')[0]}.txt`;
  downloadTxtFile(report, filename);
}

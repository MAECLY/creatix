/**
 * Title Generator PDF Export
 * Generates a branded PDF report with pattern analysis and templates
 */

import type { ExtendedTitleAnalysis, TitleTemplate } from '@/types/titleGenerator';
import { CreatixPDF, PDF_COLORS, formatNumber } from '../core/pdf-document';
import { captureChart } from '../core/chart-capture';
import { fetchThumbnailBase64 } from '../core/thumbnail-embed';

interface ExportOptions {
  tier: 'pro' | 'vip';
  locale: 'es' | 'en';
  chartElement?: HTMLElement | null;
}

/**
 * Export Title Generator data to PDF
 */
export async function exportTitleGeneratorPdf(
  analysis: ExtendedTitleAnalysis,
  templates: TitleTemplate[],
  options: ExportOptions
): Promise<void> {
  const { tier, locale, chartElement } = options;
  const t = getTranslations(locale);
  const channelName = analysis.channelTitle;

  // Create PDF document
  const pdf = new CreatixPDF({
    title: t.titleAnalysis,
    subtitle: channelName,
    tier,
    locale,
    channelName,
  });

  // 1. Overview Section
  pdf.addSection(t.overview, PDF_COLORS.primary);

  // Summary metrics table
  pdf.addTable(
    [
      { header: t.metric, dataKey: 'metric', width: 60, align: 'left' },
      { header: t.value, dataKey: 'value', width: 50, align: 'right' },
    ],
    [
      { metric: t.videosAnalyzed, value: analysis.totalVideosAnalyzed.toLocaleString() },
      { metric: t.avgTitleLength, value: `${Math.round(analysis.avgTitleLength)} ${t.characters}` },
      { metric: t.optimalLength, value: `${analysis.optimalTitleLength.min}-${analysis.optimalTitleLength.max} ${t.characters}` },
      { metric: t.channelAvgViews, value: formatNumber(Math.round(analysis.channelAverageViews)) },
    ]
  );

  // 2. Pattern Analysis Section
  pdf.addSection(t.patternAnalysis, PDF_COLORS.secondary);

  // Chart capture if available
  if (chartElement) {
    try {
      const chartImage = await captureChart(chartElement);
      pdf.addChart(chartImage, { caption: t.patternPerformance });
    } catch (error) {
      console.warn('Failed to capture pattern chart:', error);
    }
  }

  // Pattern stats table
  const patterns = [
    { name: t.titlesWithNumbers, stats: analysis.titlesWithNumbers },
    { name: t.titlesWithQuestions, stats: analysis.titlesWithQuestions },
    { name: t.titlesWithEmojis, stats: analysis.titlesWithEmojis },
    { name: t.titlesWithColons, stats: analysis.titlesWithColons },
    { name: t.titlesWithBrackets, stats: analysis.titlesWithBrackets },
  ].sort((a, b) => b.stats.performanceMultiplier - a.stats.performanceMultiplier);

  pdf.addTable(
    [
      { header: t.pattern, dataKey: 'pattern', width: 45, align: 'left' },
      { header: t.count, dataKey: 'count', width: 20, align: 'center', format: 'number' },
      { header: '%', dataKey: 'percentage', width: 20, align: 'center', format: 'percentage' },
      { header: t.avgViews, dataKey: 'avgViews', width: 30, align: 'right', format: 'number' },
      { header: t.multiplier, dataKey: 'multiplier', width: 25, align: 'center' },
    ],
    patterns.map(p => ({
      pattern: p.name,
      count: p.stats.count,
      percentage: p.stats.percentage,
      avgViews: Math.round(p.stats.avgViews),
      multiplier: `${p.stats.performanceMultiplier.toFixed(2)}x`,
    })),
    { compact: true }
  );

  // 3. Power Words Section
  pdf.addSection(t.powerWords, PDF_COLORS.accent);

  // Top 15 power words
  const topPowerWords = analysis.powerWords
    .slice()
    .sort((a, b) => b.performanceMultiplier - a.performanceMultiplier)
    .slice(0, 15);

  pdf.addTable(
    [
      { header: '#', dataKey: 'rank', width: 10, align: 'center' },
      { header: t.word, dataKey: 'word', width: 35, align: 'left' },
      { header: t.category, dataKey: 'category', width: 30, align: 'center' },
      { header: t.avgViews, dataKey: 'avgViews', width: 30, align: 'right', format: 'number' },
      { header: t.multiplier, dataKey: 'multiplier', width: 25, align: 'center' },
    ],
    topPowerWords.map((pw, i) => ({
      rank: i + 1,
      word: pw.word,
      category: translateCategory(pw.category, t),
      avgViews: Math.round(pw.avgViews),
      multiplier: `${pw.performanceMultiplier.toFixed(2)}x`,
    })),
    { compact: true }
  );

  // 4. Top Performing Titles - Start on new page
  pdf.newPage();
  pdf.addSection(t.topPerformingTitles, PDF_COLORS.success);

  // For VIP users, fetch thumbnails
  if (tier === 'vip' && analysis.topPerformingTitles.length > 0) {
    const topTitles = analysis.topPerformingTitles.slice(0, 5);

    // Fetch thumbnails in parallel
    const titlesWithThumbs = await Promise.all(
      topTitles.map(async (title) => {
        try {
          const imageData = await fetchThumbnailBase64(title.thumbnailUrl);
          return { ...title, imageData: imageData ?? undefined };
        } catch {
          return { ...title, imageData: undefined };
        }
      })
    );

    // Add thumbnail grid
    pdf.addThumbnailGrid(
      titlesWithThumbs.map((t) => ({
        imageData: t.imageData,
        title: t.title,
        url: `https://youtube.com/watch?v=${t.videoId}`,
        views: t.viewCount,
      })),
      {
        columns: 2,
        showTitle: true,
        showViews: true,
      }
    );
  } else {
    // For Pro users, show table
    pdf.addTable(
      [
        { header: '#', dataKey: 'rank', width: 10, align: 'center' },
        { header: t.title, dataKey: 'title', width: 90, align: 'left' },
        { header: t.views, dataKey: 'views', width: 30, align: 'right', format: 'number' },
      ],
      analysis.topPerformingTitles.slice(0, 10).map((tt, i) => ({
        rank: i + 1,
        title: tt.title.length > 55 ? tt.title.substring(0, 55) + '...' : tt.title,
        views: tt.viewCount,
      })),
      { compact: true }
    );
  }

  // 5. Templates Section
  if (templates.length > 0) {
    pdf.addSection(t.generatedTemplates, PDF_COLORS.warning);

    // Top 10 templates
    const topTemplates = templates
      .slice()
      .sort((a, b) => b.avgViews - a.avgViews)
      .slice(0, 10);

    pdf.addTable(
      [
        { header: t.template, dataKey: 'template', width: 70, align: 'left' },
        { header: t.avgViews, dataKey: 'avgViews', width: 25, align: 'right', format: 'number' },
        { header: t.confidence, dataKey: 'confidence', width: 20, align: 'center' },
      ],
      topTemplates.map((tpl) => ({
        template: tpl.template,
        avgViews: Math.round(tpl.avgViews),
        confidence: translateConfidence(tpl.confidence, t),
      })),
      { compact: true }
    );

    // Add some examples for top templates
    pdf.addSpace(5);
    pdf.addText(t.templateExamples, { bold: true });
    pdf.addSpace(3);

    topTemplates.slice(0, 3).forEach((tpl) => {
      if (tpl.examples.length > 0) {
        pdf.addText(`• ${tpl.template}`, { fontSize: 9 });
        tpl.examples.slice(0, 2).forEach((example) => {
          pdf.addText(`  → ${example.length > 60 ? example.substring(0, 60) + '...' : example}`, {
            fontSize: 8,
            color: PDF_COLORS.textMuted,
          });
        });
        pdf.addSpace(2);
      }
    });
  }

  // Save PDF
  const sanitizedName = channelName.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 50);
  const filename = `${sanitizedName}_title_analysis_${new Date().toISOString().split('T')[0]}.pdf`;
  pdf.save(filename);
}

/**
 * Translate category
 */
function translateCategory(
  category: 'urgency' | 'curiosity' | 'value' | 'emotion' | 'specificity',
  t: Translations
): string {
  const translations: Record<typeof category, string> = {
    urgency: t.categoryUrgency,
    curiosity: t.categoryCuriosity,
    value: t.categoryValue,
    emotion: t.categoryEmotion,
    specificity: t.categorySpecificity,
  };
  return translations[category] || category;
}

/**
 * Translate confidence
 */
function translateConfidence(
  confidence: 'high' | 'medium' | 'low',
  t: Translations
): string {
  const translations: Record<typeof confidence, string> = {
    high: t.confidenceHigh,
    medium: t.confidenceMedium,
    low: t.confidenceLow,
  };
  return translations[confidence] || confidence;
}

// Translations type
interface Translations {
  titleAnalysis: string;
  overview: string;
  metric: string;
  value: string;
  videosAnalyzed: string;
  avgTitleLength: string;
  optimalLength: string;
  channelAvgViews: string;
  characters: string;
  patternAnalysis: string;
  patternPerformance: string;
  pattern: string;
  count: string;
  avgViews: string;
  multiplier: string;
  titlesWithNumbers: string;
  titlesWithQuestions: string;
  titlesWithEmojis: string;
  titlesWithColons: string;
  titlesWithBrackets: string;
  powerWords: string;
  word: string;
  category: string;
  categoryUrgency: string;
  categoryCuriosity: string;
  categoryValue: string;
  categoryEmotion: string;
  categorySpecificity: string;
  topPerformingTitles: string;
  title: string;
  views: string;
  generatedTemplates: string;
  template: string;
  confidence: string;
  confidenceHigh: string;
  confidenceMedium: string;
  confidenceLow: string;
  templateExamples: string;
}

/**
 * Get translations
 */
function getTranslations(locale: 'es' | 'en'): Translations {
  if (locale === 'es') {
    return {
      titleAnalysis: 'Análisis de Títulos',
      overview: 'Resumen General',
      metric: 'Métrica',
      value: 'Valor',
      videosAnalyzed: 'Videos Analizados',
      avgTitleLength: 'Longitud Promedio',
      optimalLength: 'Longitud Óptima',
      channelAvgViews: 'Vistas Promedio del Canal',
      characters: 'caracteres',
      patternAnalysis: 'Análisis de Patrones',
      patternPerformance: 'Rendimiento por patrón de título',
      pattern: 'Patrón',
      count: 'Cantidad',
      avgViews: 'Vistas Prom.',
      multiplier: 'Multiplicador',
      titlesWithNumbers: 'Con Números',
      titlesWithQuestions: 'Con Preguntas',
      titlesWithEmojis: 'Con Emojis',
      titlesWithColons: 'Con Dos Puntos',
      titlesWithBrackets: 'Con Corchetes',
      powerWords: 'Power Words',
      word: 'Palabra',
      category: 'Categoría',
      categoryUrgency: 'Urgencia',
      categoryCuriosity: 'Curiosidad',
      categoryValue: 'Valor',
      categoryEmotion: 'Emoción',
      categorySpecificity: 'Especificidad',
      topPerformingTitles: 'Títulos con Mejor Rendimiento',
      title: 'Título',
      views: 'Vistas',
      generatedTemplates: 'Templates Generados',
      template: 'Template',
      confidence: 'Confianza',
      confidenceHigh: 'Alta',
      confidenceMedium: 'Media',
      confidenceLow: 'Baja',
      templateExamples: 'Ejemplos de Templates:',
    };
  }

  return {
    titleAnalysis: 'Title Analysis',
    overview: 'Overview',
    metric: 'Metric',
    value: 'Value',
    videosAnalyzed: 'Videos Analyzed',
    avgTitleLength: 'Average Length',
    optimalLength: 'Optimal Length',
    channelAvgViews: 'Channel Avg Views',
    characters: 'characters',
    patternAnalysis: 'Pattern Analysis',
    patternPerformance: 'Performance by title pattern',
    pattern: 'Pattern',
    count: 'Count',
    avgViews: 'Avg Views',
    multiplier: 'Multiplier',
    titlesWithNumbers: 'With Numbers',
    titlesWithQuestions: 'With Questions',
    titlesWithEmojis: 'With Emojis',
    titlesWithColons: 'With Colons',
    titlesWithBrackets: 'With Brackets',
    powerWords: 'Power Words',
    word: 'Word',
    category: 'Category',
    categoryUrgency: 'Urgency',
    categoryCuriosity: 'Curiosity',
    categoryValue: 'Value',
    categoryEmotion: 'Emotion',
    categorySpecificity: 'Specificity',
    topPerformingTitles: 'Top Performing Titles',
    title: 'Title',
    views: 'Views',
    generatedTemplates: 'Generated Templates',
    template: 'Template',
    confidence: 'Confidence',
    confidenceHigh: 'High',
    confidenceMedium: 'Medium',
    confidenceLow: 'Low',
    templateExamples: 'Template Examples:',
  };
}

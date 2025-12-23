/**
 * Description Analyzer PDF Export
 * Generates branded PDF reports for single video and channel analysis
 */

import type {
  SingleDescriptionResult,
  ChannelDescriptionAnalysis,
} from '@/types/descriptionAnalyzer';
import { CreatixPDF, PDF_COLORS, formatNumber } from '../core/pdf-document';

interface ExportOptions {
  tier: 'pro' | 'vip';
  locale: 'es' | 'en';
}

/**
 * Export Single Video Description Analysis to PDF
 */
export async function exportDescriptionSinglePdf(
  result: SingleDescriptionResult,
  options: ExportOptions
): Promise<void> {
  const { tier, locale } = options;
  const t = getTranslations(locale);

  const pdf = new CreatixPDF({
    title: t.descriptionAnalysis,
    tier,
    locale,
  });

  // 1. Video Overview
  pdf.addSection(t.videoInfo, PDF_COLORS.primary);

  pdf.addTable(
    [
      { header: t.property, dataKey: 'property', width: 50, align: 'left' },
      { header: t.value, dataKey: 'value', width: 70, align: 'left' },
    ],
    [
      { property: t.title, value: result.title.substring(0, 60) + (result.title.length > 60 ? '...' : '') },
      { property: t.channel, value: result.channelTitle },
      { property: t.views, value: formatNumber(result.viewCount) },
      { property: t.likes, value: formatNumber(result.likeCount) },
      { property: t.wordCount, value: result.wordCount.toString() },
      { property: t.descriptionLength, value: `${result.descriptionLength} ${t.characters}` },
    ]
  );

  // 2. SEO Score
  pdf.addSection(`${t.seoScore}: ${result.seoScore.overall}/100`, PDF_COLORS.secondary);

  pdf.addTable(
    [
      { header: t.category, dataKey: 'category', width: 40, align: 'left' },
      { header: t.score, dataKey: 'score', width: 25, align: 'center' },
      { header: t.maxScore, dataKey: 'maxScore', width: 25, align: 'center' },
      { header: t.percentage, dataKey: 'percentage', width: 25, align: 'center', format: 'percentage' },
    ],
    [
      {
        category: t.length,
        score: result.seoScore.breakdown.length.score,
        maxScore: result.seoScore.breakdown.length.maxScore,
        percentage: (result.seoScore.breakdown.length.score / result.seoScore.breakdown.length.maxScore) * 100
      },
      {
        category: t.keywords,
        score: result.seoScore.breakdown.keywords.score,
        maxScore: result.seoScore.breakdown.keywords.maxScore,
        percentage: (result.seoScore.breakdown.keywords.score / result.seoScore.breakdown.keywords.maxScore) * 100
      },
      {
        category: t.links,
        score: result.seoScore.breakdown.links.score,
        maxScore: result.seoScore.breakdown.links.maxScore,
        percentage: (result.seoScore.breakdown.links.score / result.seoScore.breakdown.links.maxScore) * 100
      },
      {
        category: t.hashtags,
        score: result.seoScore.breakdown.hashtags.score,
        maxScore: result.seoScore.breakdown.hashtags.maxScore,
        percentage: (result.seoScore.breakdown.hashtags.score / result.seoScore.breakdown.hashtags.maxScore) * 100
      },
      {
        category: t.timestamps,
        score: result.seoScore.breakdown.timestamps.score,
        maxScore: result.seoScore.breakdown.timestamps.maxScore,
        percentage: (result.seoScore.breakdown.timestamps.score / result.seoScore.breakdown.timestamps.maxScore) * 100
      },
      {
        category: t.cta,
        score: result.seoScore.breakdown.cta.score,
        maxScore: result.seoScore.breakdown.cta.maxScore,
        percentage: (result.seoScore.breakdown.cta.score / result.seoScore.breakdown.cta.maxScore) * 100
      },
    ]
  );

  // 3. Keywords
  if (result.keywords.length > 0) {
    pdf.addSection(t.extractedKeywords, PDF_COLORS.accent);

    pdf.addTable(
      [
        { header: '#', dataKey: 'rank', width: 10, align: 'center' },
        { header: t.keyword, dataKey: 'word', width: 50, align: 'left' },
        { header: t.count, dataKey: 'count', width: 20, align: 'center', format: 'number' },
        { header: t.relevance, dataKey: 'relevance', width: 25, align: 'center', format: 'percentage' },
      ],
      result.keywords.slice(0, 15).map((kw, i) => ({
        rank: i + 1,
        word: kw.word,
        count: kw.count,
        relevance: kw.relevance * 100,
      })),
      { compact: true }
    );
  }

  // 4. Readability
  pdf.addSection(t.readability, PDF_COLORS.success);

  pdf.addTable(
    [
      { header: t.metric, dataKey: 'metric', width: 60, align: 'left' },
      { header: t.value, dataKey: 'value', width: 40, align: 'right' },
    ],
    [
      { metric: t.fleschKincaid, value: result.readability.fleschKincaid.toFixed(1) },
      { metric: t.gradeLevel, value: result.readability.gradeLevel },
      { metric: t.readingTime, value: result.readability.readingTime },
      { metric: t.sentences, value: result.readability.sentenceCount.toString() },
      { metric: t.avgWords, value: result.readability.avgWordsPerSentence.toFixed(1) },
      { metric: t.difficulty, value: translateDifficulty(result.readability.difficulty, t) },
    ]
  );

  const filename = `description_analysis_${result.videoId}_${new Date().toISOString().split('T')[0]}.pdf`;
  pdf.save(filename);
}

/**
 * Export Channel Description Analysis to PDF
 */
export async function exportDescriptionChannelPdf(
  result: ChannelDescriptionAnalysis,
  options: ExportOptions
): Promise<void> {
  const { tier, locale } = options;
  const t = getTranslations(locale);

  const pdf = new CreatixPDF({
    title: `${t.channelDescriptionAnalysis}: ${result.channelTitle}`,
    tier,
    locale,
  });

  // 1. Channel Overview
  pdf.addSection(t.channelOverview, PDF_COLORS.primary);

  pdf.addTable(
    [
      { header: t.metric, dataKey: 'metric', width: 60, align: 'left' },
      { header: t.value, dataKey: 'value', width: 40, align: 'right' },
    ],
    [
      { metric: t.channelName, value: result.channelTitle },
      { metric: t.videosAnalyzed, value: result.totalVideosAnalyzed.toString() },
      { metric: t.avgSeoScore, value: `${result.avgSEOScore}/100` },
      { metric: t.avgDescLength, value: result.avgDescriptionLength.toFixed(0) },
      { metric: t.avgWordCount, value: result.avgWordCount.toFixed(0) },
    ]
  );

  // 2. Pattern Statistics
  pdf.addSection(t.patternStatistics, PDF_COLORS.secondary);

  pdf.addTable(
    [
      { header: t.pattern, dataKey: 'pattern', width: 40, align: 'left' },
      { header: t.count, dataKey: 'count', width: 20, align: 'center', format: 'number' },
      { header: t.percentage, dataKey: 'percentage', width: 20, align: 'center', format: 'percentage' },
      { header: t.performanceMultiplier, dataKey: 'multiplier', width: 25, align: 'center' },
    ],
    [
      {
        pattern: t.withLinks,
        count: result.descriptionsWithLinks.count,
        percentage: result.descriptionsWithLinks.percentage,
        multiplier: `${result.descriptionsWithLinks.performanceMultiplier >= 1 ? '+' : ''}${Math.round((result.descriptionsWithLinks.performanceMultiplier - 1) * 100)}%`
      },
      {
        pattern: t.withTimestamps,
        count: result.descriptionsWithTimestamps.count,
        percentage: result.descriptionsWithTimestamps.percentage,
        multiplier: `${result.descriptionsWithTimestamps.performanceMultiplier >= 1 ? '+' : ''}${Math.round((result.descriptionsWithTimestamps.performanceMultiplier - 1) * 100)}%`
      },
      {
        pattern: t.withHashtags,
        count: result.descriptionsWithHashtags.count,
        percentage: result.descriptionsWithHashtags.percentage,
        multiplier: `${result.descriptionsWithHashtags.performanceMultiplier >= 1 ? '+' : ''}${Math.round((result.descriptionsWithHashtags.performanceMultiplier - 1) * 100)}%`
      },
      {
        pattern: t.withCta,
        count: result.descriptionsWithCTA.count,
        percentage: result.descriptionsWithCTA.percentage,
        multiplier: `${result.descriptionsWithCTA.performanceMultiplier >= 1 ? '+' : ''}${Math.round((result.descriptionsWithCTA.performanceMultiplier - 1) * 100)}%`
      },
    ]
  );

  // 3. Top Performing Descriptions
  if (result.topPerformingDescriptions.length > 0) {
    pdf.addSection(t.topPerforming, PDF_COLORS.success);

    pdf.addTable(
      [
        { header: '#', dataKey: 'rank', width: 8, align: 'center' },
        { header: t.title, dataKey: 'title', width: 55, align: 'left' },
        { header: t.views, dataKey: 'views', width: 25, align: 'right', format: 'number' },
        { header: t.score, dataKey: 'score', width: 15, align: 'center' },
        { header: t.words, dataKey: 'words', width: 15, align: 'center' },
      ],
      result.topPerformingDescriptions.slice(0, 10).map((video, i) => ({
        rank: i + 1,
        title: video.title.length > 40 ? video.title.substring(0, 40) + '...' : video.title,
        views: video.viewCount,
        score: video.seoScore,
        words: video.wordCount,
      })),
      { compact: true }
    );
  }

  // 4. Worst Performing Descriptions
  if (result.worstPerformingDescriptions.length > 0) {
    pdf.addSection(t.worstPerforming, PDF_COLORS.warning);

    pdf.addTable(
      [
        { header: '#', dataKey: 'rank', width: 8, align: 'center' },
        { header: t.title, dataKey: 'title', width: 55, align: 'left' },
        { header: t.views, dataKey: 'views', width: 25, align: 'right', format: 'number' },
        { header: t.score, dataKey: 'score', width: 15, align: 'center' },
        { header: t.words, dataKey: 'words', width: 15, align: 'center' },
      ],
      result.worstPerformingDescriptions.slice(0, 10).map((video, i) => ({
        rank: i + 1,
        title: video.title.length > 40 ? video.title.substring(0, 40) + '...' : video.title,
        views: video.viewCount,
        score: video.seoScore,
        words: video.wordCount,
      })),
      { compact: true }
    );
  }

  // 5. Common Keywords
  if (result.commonKeywords.length > 0) {
    pdf.addSection(t.commonKeywords, PDF_COLORS.accent);

    pdf.addTable(
      [
        { header: '#', dataKey: 'rank', width: 10, align: 'center' },
        { header: t.keyword, dataKey: 'keyword', width: 45, align: 'left' },
        { header: t.count, dataKey: 'count', width: 15, align: 'center', format: 'number' },
        { header: t.percentage, dataKey: 'percentage', width: 18, align: 'center', format: 'percentage' },
        { header: t.avgViews, dataKey: 'avgViews', width: 25, align: 'right', format: 'number' },
      ],
      result.commonKeywords.slice(0, 20).map((kw, i) => ({
        rank: i + 1,
        keyword: kw.keyword,
        count: kw.count,
        percentage: kw.percentage,
        avgViews: kw.avgViews,
      })),
      { compact: true }
    );
  }

  // 6. CTA Patterns
  if (result.ctaPatterns.length > 0) {
    pdf.addSection(t.ctaPatterns, PDF_COLORS.primary);

    pdf.addTable(
      [
        { header: t.ctaType, dataKey: 'type', width: 30, align: 'left' },
        { header: t.phrase, dataKey: 'phrase', width: 50, align: 'left' },
        { header: t.count, dataKey: 'count', width: 15, align: 'center', format: 'number' },
        { header: t.avgViews, dataKey: 'avgViews', width: 25, align: 'right', format: 'number' },
      ],
      result.ctaPatterns.map((cta) => ({
        type: cta.type.charAt(0).toUpperCase() + cta.type.slice(1),
        phrase: cta.phrase.length > 35 ? cta.phrase.substring(0, 35) + '...' : cta.phrase,
        count: cta.count,
        avgViews: cta.avgViews,
      })),
      { compact: true }
    );
  }

  const filename = `channel_descriptions_${result.channelTitle.replace(/[^a-zA-Z0-9]/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
  pdf.save(filename);
}

function translateDifficulty(
  difficulty: 'easy' | 'medium' | 'hard',
  t: Translations
): string {
  const map = {
    easy: t.easy,
    medium: t.medium,
    hard: t.hard,
  };
  return map[difficulty] || difficulty;
}

interface Translations {
  descriptionAnalysis: string;
  channelDescriptionAnalysis: string;
  videoInfo: string;
  channelOverview: string;
  property: string;
  value: string;
  title: string;
  channel: string;
  views: string;
  likes: string;
  wordCount: string;
  descriptionLength: string;
  characters: string;
  seoScore: string;
  category: string;
  score: string;
  maxScore: string;
  percentage: string;
  length: string;
  keywords: string;
  links: string;
  hashtags: string;
  timestamps: string;
  cta: string;
  extractedKeywords: string;
  keyword: string;
  count: string;
  relevance: string;
  readability: string;
  metric: string;
  fleschKincaid: string;
  gradeLevel: string;
  readingTime: string;
  sentences: string;
  avgWords: string;
  difficulty: string;
  easy: string;
  medium: string;
  hard: string;
  channelName: string;
  videosAnalyzed: string;
  avgSeoScore: string;
  avgDescLength: string;
  avgWordCount: string;
  patternStatistics: string;
  pattern: string;
  performanceMultiplier: string;
  withLinks: string;
  withTimestamps: string;
  withHashtags: string;
  withCta: string;
  topPerforming: string;
  worstPerforming: string;
  words: string;
  commonKeywords: string;
  avgViews: string;
  ctaPatterns: string;
  ctaType: string;
  phrase: string;
}

function getTranslations(locale: 'es' | 'en'): Translations {
  if (locale === 'es') {
    return {
      descriptionAnalysis: 'Análisis de Descripción',
      channelDescriptionAnalysis: 'Análisis de Descripciones del Canal',
      videoInfo: 'Información del Video',
      channelOverview: 'Resumen del Canal',
      property: 'Propiedad',
      value: 'Valor',
      title: 'Título',
      channel: 'Canal',
      views: 'Vistas',
      likes: 'Likes',
      wordCount: 'Palabras',
      descriptionLength: 'Longitud de Descripción',
      characters: 'caracteres',
      seoScore: 'Puntuación SEO',
      category: 'Categoría',
      score: 'Puntos',
      maxScore: 'Máximo',
      percentage: 'Porcentaje',
      length: 'Longitud',
      keywords: 'Palabras Clave',
      links: 'Enlaces',
      hashtags: 'Hashtags',
      timestamps: 'Marcas de Tiempo',
      cta: 'CTA',
      extractedKeywords: 'Palabras Clave Extraídas',
      keyword: 'Palabra',
      count: 'Cantidad',
      relevance: 'Relevancia',
      readability: 'Legibilidad',
      metric: 'Métrica',
      fleschKincaid: 'Flesch-Kincaid',
      gradeLevel: 'Nivel de Grado',
      readingTime: 'Tiempo de Lectura',
      sentences: 'Oraciones',
      avgWords: 'Palabras/Oración',
      difficulty: 'Dificultad',
      easy: 'Fácil',
      medium: 'Medio',
      hard: 'Difícil',
      channelName: 'Nombre del Canal',
      videosAnalyzed: 'Videos Analizados',
      avgSeoScore: 'Puntuación SEO Promedio',
      avgDescLength: 'Longitud Promedio',
      avgWordCount: 'Palabras Promedio',
      patternStatistics: 'Estadísticas de Patrones',
      pattern: 'Patrón',
      performanceMultiplier: 'Multiplicador',
      withLinks: 'Con Enlaces',
      withTimestamps: 'Con Marcas de Tiempo',
      withHashtags: 'Con Hashtags',
      withCta: 'Con CTA',
      topPerforming: 'Mejor Rendimiento',
      worstPerforming: 'Peor Rendimiento',
      words: 'Palabras',
      commonKeywords: 'Palabras Clave Comunes',
      avgViews: 'Vistas Prom.',
      ctaPatterns: 'Patrones de CTA',
      ctaType: 'Tipo',
      phrase: 'Frase',
    };
  }

  return {
    descriptionAnalysis: 'Description Analysis',
    channelDescriptionAnalysis: 'Channel Descriptions Analysis',
    videoInfo: 'Video Information',
    channelOverview: 'Channel Overview',
    property: 'Property',
    value: 'Value',
    title: 'Title',
    channel: 'Channel',
    views: 'Views',
    likes: 'Likes',
    wordCount: 'Words',
    descriptionLength: 'Description Length',
    characters: 'characters',
    seoScore: 'SEO Score',
    category: 'Category',
    score: 'Score',
    maxScore: 'Max',
    percentage: 'Percentage',
    length: 'Length',
    keywords: 'Keywords',
    links: 'Links',
    hashtags: 'Hashtags',
    timestamps: 'Timestamps',
    cta: 'CTA',
    extractedKeywords: 'Extracted Keywords',
    keyword: 'Keyword',
    count: 'Count',
    relevance: 'Relevance',
    readability: 'Readability',
    metric: 'Metric',
    fleschKincaid: 'Flesch-Kincaid',
    gradeLevel: 'Grade Level',
    readingTime: 'Reading Time',
    sentences: 'Sentences',
    avgWords: 'Words/Sentence',
    difficulty: 'Difficulty',
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard',
    channelName: 'Channel Name',
    videosAnalyzed: 'Videos Analyzed',
    avgSeoScore: 'Average SEO Score',
    avgDescLength: 'Average Length',
    avgWordCount: 'Average Words',
    patternStatistics: 'Pattern Statistics',
    pattern: 'Pattern',
    performanceMultiplier: 'Multiplier',
    withLinks: 'With Links',
    withTimestamps: 'With Timestamps',
    withHashtags: 'With Hashtags',
    withCta: 'With CTA',
    topPerforming: 'Top Performing',
    worstPerforming: 'Worst Performing',
    words: 'Words',
    commonKeywords: 'Common Keywords',
    avgViews: 'Avg Views',
    ctaPatterns: 'CTA Patterns',
    ctaType: 'Type',
    phrase: 'Phrase',
  };
}

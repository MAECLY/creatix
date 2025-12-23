/**
 * Comments Analyzer XLSX Export
 * Generates a branded Excel workbook with sentiment and engagement analysis
 */

import type { EnhancedAnalysisResult } from '@/lib/comments-enhanced';
import {
  createCreatixWorkbook,
  addBrandedSheet,
  addDataRows,
  addBrandedFooter,
  downloadWorkbook,
  type ColumnDefinition,
} from '../core/workbook';
import { NUMBER_FORMATS, COLUMN_WIDTHS } from '../core/styles';
import { generateFilename } from '../core/utils';

/**
 * Export Comments Analysis to XLSX
 */
export async function exportCommentsAnalyzerXlsx(
  result: EnhancedAnalysisResult,
  locale: 'es' | 'en' = 'es'
): Promise<void> {
  const t = getTranslations(locale);

  const workbook = await createCreatixWorkbook({
    toolName: 'Comments Analyzer',
    locale,
  });

  // 1. Summary Sheet
  addSummarySheet(workbook, result, t);

  // 2. Sentiment Sheet
  addSentimentSheet(workbook, result, t);

  // 3. Top Fans Sheet
  if (result.topFans && result.topFans.length > 0) {
    addTopFansSheet(workbook, result, t);
  }

  // 4. Keywords Sheet
  if (result.topKeywords && result.topKeywords.length > 0) {
    addKeywordsSheet(workbook, result, t);
  }

  const filename = generateFilename('comments-analyzer');
  await downloadWorkbook(workbook, filename);
}

function addSummarySheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  result: EnhancedAnalysisResult,
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: t.metric, key: 'metric', width: COLUMN_WIDTHS.large },
    { header: t.value, key: 'value', width: COLUMN_WIDTHS.large, alignment: 'right' },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.summary,
    title: t.commentsAnalysis,
    subtitle: `${t.generatedOn} ${new Date().toLocaleDateString()}`,
    columns,
    freezeRow: 5,
    autoFilter: false,
  });

  const summaryData = [
    { metric: t.totalComments, value: result.totalComments.toLocaleString() },
    { metric: t.overallSentiment, value: translateSentiment(result.overallSentiment, t) },
    { metric: t.avgSentimentScore, value: result.averageSentimentScore.toFixed(2) },
    { metric: t.positiveComments, value: `${result.sentimentPercentages.positive.toFixed(1)}%` },
    { metric: t.neutralComments, value: `${result.sentimentPercentages.neutral.toFixed(1)}%` },
    { metric: t.negativeComments, value: `${result.sentimentPercentages.negative.toFixed(1)}%` },
    { metric: t.avgLikes, value: result.engagementMetrics.avgLikesPerComment.toFixed(1) },
    { metric: t.engagementRate, value: `${(result.engagementMetrics.engagementRate * 100).toFixed(2)}%` },
  ];

  addDataRows(worksheet, summaryData, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, 15, 2);
}

function addSentimentSheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  result: EnhancedAnalysisResult,
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: t.date, key: 'date', width: COLUMN_WIDTHS.medium },
    { header: t.positive, key: 'positive', width: COLUMN_WIDTHS.small, alignment: 'center', format: NUMBER_FORMATS.number },
    { header: t.neutral, key: 'neutral', width: COLUMN_WIDTHS.small, alignment: 'center', format: NUMBER_FORMATS.number },
    { header: t.negative, key: 'negative', width: COLUMN_WIDTHS.small, alignment: 'center', format: NUMBER_FORMATS.number },
    { header: t.avgScore, key: 'avgScore', width: COLUMN_WIDTHS.small, alignment: 'center' },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.sentimentOverTime,
    title: t.sentimentOverTime,
    columns,
    freezeRow: 5,
    autoFilter: true,
  });

  const sentimentData = result.sentimentOverTime.map(s => ({
    date: s.date,
    positive: s.positive,
    neutral: s.neutral,
    negative: s.negative,
    avgScore: s.avgScore.toFixed(2),
  }));

  const endRow = addDataRows(worksheet, sentimentData, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, endRow + 2, columns.length);
}

function addTopFansSheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  result: EnhancedAnalysisResult,
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: '#', key: 'rank', width: COLUMN_WIDTHS.tiny, alignment: 'center' },
    { header: t.author, key: 'author', width: COLUMN_WIDTHS.large },
    { header: t.comments, key: 'comments', width: COLUMN_WIDTHS.small, alignment: 'center', format: NUMBER_FORMATS.number },
    { header: t.totalLikes, key: 'likes', width: COLUMN_WIDTHS.small, alignment: 'center', format: NUMBER_FORMATS.number },
    { header: t.avgSentiment, key: 'sentiment', width: COLUMN_WIDTHS.small, alignment: 'center' },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.topFans,
    title: t.topFans,
    columns,
    freezeRow: 5,
    autoFilter: true,
  });

  const fansData = result.topFans.map((fan, i) => ({
    rank: i + 1,
    author: fan.authorDisplayName,
    comments: fan.commentCount,
    likes: fan.totalLikes,
    sentiment: fan.avgSentiment.toFixed(2),
  }));

  const endRow = addDataRows(worksheet, fansData, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, endRow + 2, columns.length);
}

function addKeywordsSheet(
  workbook: Awaited<ReturnType<typeof createCreatixWorkbook>>,
  result: EnhancedAnalysisResult,
  t: Translations
): void {
  const columns: ColumnDefinition[] = [
    { header: '#', key: 'rank', width: COLUMN_WIDTHS.tiny, alignment: 'center' },
    { header: t.keyword, key: 'word', width: COLUMN_WIDTHS.large },
    { header: t.count, key: 'count', width: COLUMN_WIDTHS.small, alignment: 'center', format: NUMBER_FORMATS.number },
    { header: t.sentiment, key: 'sentiment', width: COLUMN_WIDTHS.medium, alignment: 'center' },
  ];

  const worksheet = addBrandedSheet(workbook, {
    name: t.keywords,
    title: t.topKeywords,
    columns,
    freezeRow: 5,
    autoFilter: true,
  });

  const keywordsData = result.topKeywords.map((kw, i) => ({
    rank: i + 1,
    word: kw.word,
    count: kw.count,
    sentiment: translateSentiment(kw.sentiment, t),
  }));

  const endRow = addDataRows(worksheet, keywordsData, columns, 5, { alternateColors: true });
  addBrandedFooter(worksheet, endRow + 2, columns.length);
}

function translateSentiment(
  sentiment: 'positive' | 'neutral' | 'negative',
  t: Translations
): string {
  const translations = {
    positive: t.positive,
    neutral: t.neutral,
    negative: t.negative,
  };
  return translations[sentiment] || sentiment;
}

interface Translations {
  summary: string;
  commentsAnalysis: string;
  generatedOn: string;
  metric: string;
  value: string;
  totalComments: string;
  overallSentiment: string;
  avgSentimentScore: string;
  positiveComments: string;
  neutralComments: string;
  negativeComments: string;
  avgLikes: string;
  engagementRate: string;
  sentimentOverTime: string;
  date: string;
  positive: string;
  neutral: string;
  negative: string;
  avgScore: string;
  topFans: string;
  author: string;
  comments: string;
  totalLikes: string;
  avgSentiment: string;
  keywords: string;
  topKeywords: string;
  keyword: string;
  count: string;
  sentiment: string;
}

function getTranslations(locale: 'es' | 'en'): Translations {
  if (locale === 'es') {
    return {
      summary: 'Resumen',
      commentsAnalysis: 'Análisis de Comentarios',
      generatedOn: 'Generado el',
      metric: 'Métrica',
      value: 'Valor',
      totalComments: 'Total de Comentarios',
      overallSentiment: 'Sentimiento General',
      avgSentimentScore: 'Puntuación Promedio',
      positiveComments: 'Comentarios Positivos',
      neutralComments: 'Comentarios Neutrales',
      negativeComments: 'Comentarios Negativos',
      avgLikes: 'Likes Promedio',
      engagementRate: 'Tasa de Engagement',
      sentimentOverTime: 'Sentimiento en el Tiempo',
      date: 'Fecha',
      positive: 'Positivo',
      neutral: 'Neutral',
      negative: 'Negativo',
      avgScore: 'Puntuación',
      topFans: 'Top Fans',
      author: 'Autor',
      comments: 'Comentarios',
      totalLikes: 'Likes Totales',
      avgSentiment: 'Sentimiento Prom.',
      keywords: 'Keywords',
      topKeywords: 'Top Keywords',
      keyword: 'Palabra',
      count: 'Cantidad',
      sentiment: 'Sentimiento',
    };
  }

  return {
    summary: 'Summary',
    commentsAnalysis: 'Comments Analysis',
    generatedOn: 'Generated on',
    metric: 'Metric',
    value: 'Value',
    totalComments: 'Total Comments',
    overallSentiment: 'Overall Sentiment',
    avgSentimentScore: 'Average Score',
    positiveComments: 'Positive Comments',
    neutralComments: 'Neutral Comments',
    negativeComments: 'Negative Comments',
    avgLikes: 'Average Likes',
    engagementRate: 'Engagement Rate',
    sentimentOverTime: 'Sentiment Over Time',
    date: 'Date',
    positive: 'Positive',
    neutral: 'Neutral',
    negative: 'Negative',
    avgScore: 'Avg Score',
    topFans: 'Top Fans',
    author: 'Author',
    comments: 'Comments',
    totalLikes: 'Total Likes',
    avgSentiment: 'Avg Sentiment',
    keywords: 'Keywords',
    topKeywords: 'Top Keywords',
    keyword: 'Word',
    count: 'Count',
    sentiment: 'Sentiment',
  };
}

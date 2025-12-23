/**
 * Comments Analyzer PDF Export
 * Generates a branded PDF report with sentiment analysis
 */

import type { EnhancedAnalysisResult } from '@/lib/comments-enhanced';
import { CreatixPDF, PDF_COLORS, formatNumber } from '../core/pdf-document';

interface ExportOptions {
  tier: 'pro' | 'vip';
  locale: 'es' | 'en';
}

/**
 * Export Comments Analysis to PDF
 */
export async function exportCommentsAnalyzerPdf(
  result: EnhancedAnalysisResult,
  options: ExportOptions
): Promise<void> {
  const { tier, locale } = options;
  const t = getTranslations(locale);

  const pdf = new CreatixPDF({
    title: t.commentsAnalysis,
    tier,
    locale,
  });

  // 1. Overview
  pdf.addSection(t.overview, PDF_COLORS.primary);

  pdf.addTable(
    [
      { header: t.metric, dataKey: 'metric', width: 60, align: 'left' },
      { header: t.value, dataKey: 'value', width: 50, align: 'right' },
    ],
    [
      { metric: t.totalComments, value: result.totalComments.toLocaleString() },
      { metric: t.overallSentiment, value: translateSentiment(result.overallSentiment, t) },
      { metric: t.avgSentimentScore, value: result.averageSentimentScore.toFixed(2) },
      { metric: t.engagementRate, value: `${(result.engagementMetrics.engagementRate * 100).toFixed(2)}%` },
    ]
  );

  // 2. Sentiment Breakdown
  pdf.addSection(t.sentimentBreakdown, PDF_COLORS.secondary);

  pdf.addTable(
    [
      { header: t.sentiment, dataKey: 'sentiment', width: 40, align: 'left' },
      { header: t.count, dataKey: 'count', width: 30, align: 'center', format: 'number' },
      { header: t.percentage, dataKey: 'percentage', width: 30, align: 'center', format: 'percentage' },
    ],
    [
      { sentiment: t.positive, count: result.sentimentBreakdown.positive, percentage: result.sentimentPercentages.positive },
      { sentiment: t.neutral, count: result.sentimentBreakdown.neutral, percentage: result.sentimentPercentages.neutral },
      { sentiment: t.negative, count: result.sentimentBreakdown.negative, percentage: result.sentimentPercentages.negative },
    ]
  );

  // 3. Engagement Metrics
  pdf.addSection(t.engagementMetrics, PDF_COLORS.success);

  pdf.addTable(
    [
      { header: t.metric, dataKey: 'metric', width: 60, align: 'left' },
      { header: t.value, dataKey: 'value', width: 40, align: 'right' },
    ],
    [
      { metric: t.totalLikes, value: formatNumber(result.engagementMetrics.totalLikes) },
      { metric: t.totalReplies, value: formatNumber(result.engagementMetrics.totalReplies) },
      { metric: t.avgLikes, value: result.engagementMetrics.avgLikesPerComment.toFixed(1) },
      { metric: t.avgReplies, value: result.engagementMetrics.avgRepliesPerComment.toFixed(1) },
    ]
  );

  // 4. Top Keywords (if available)
  if (result.topKeywords && result.topKeywords.length > 0) {
    pdf.addSection(t.topKeywords, PDF_COLORS.accent);

    pdf.addTable(
      [
        { header: '#', dataKey: 'rank', width: 10, align: 'center' },
        { header: t.keyword, dataKey: 'word', width: 50, align: 'left' },
        { header: t.count, dataKey: 'count', width: 25, align: 'center', format: 'number' },
        { header: t.sentiment, dataKey: 'sentiment', width: 30, align: 'center' },
      ],
      result.topKeywords.slice(0, 20).map((kw, i) => ({
        rank: i + 1,
        word: kw.word,
        count: kw.count,
        sentiment: translateSentiment(kw.sentiment, t),
      })),
      { compact: true }
    );
  }

  // 5. Top Fans (if available)
  if (result.topFans && result.topFans.length > 0) {
    pdf.addSection(t.topFans, PDF_COLORS.warning);

    pdf.addTable(
      [
        { header: '#', dataKey: 'rank', width: 10, align: 'center' },
        { header: t.author, dataKey: 'author', width: 60, align: 'left' },
        { header: t.comments, dataKey: 'comments', width: 25, align: 'center', format: 'number' },
        { header: t.likes, dataKey: 'likes', width: 25, align: 'center', format: 'number' },
      ],
      result.topFans.slice(0, 15).map((fan, i) => ({
        rank: i + 1,
        author: fan.authorDisplayName.length > 30 ? fan.authorDisplayName.substring(0, 30) + '...' : fan.authorDisplayName,
        comments: fan.commentCount,
        likes: fan.totalLikes,
      })),
      { compact: true }
    );
  }

  const filename = `comments_analysis_${new Date().toISOString().split('T')[0]}.pdf`;
  pdf.save(filename);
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
  commentsAnalysis: string;
  overview: string;
  metric: string;
  value: string;
  totalComments: string;
  overallSentiment: string;
  avgSentimentScore: string;
  engagementRate: string;
  sentimentBreakdown: string;
  sentiment: string;
  count: string;
  percentage: string;
  positive: string;
  neutral: string;
  negative: string;
  engagementMetrics: string;
  totalLikes: string;
  totalReplies: string;
  avgLikes: string;
  avgReplies: string;
  topKeywords: string;
  keyword: string;
  topFans: string;
  author: string;
  comments: string;
  likes: string;
}

function getTranslations(locale: 'es' | 'en'): Translations {
  if (locale === 'es') {
    return {
      commentsAnalysis: 'Análisis de Comentarios',
      overview: 'Resumen General',
      metric: 'Métrica',
      value: 'Valor',
      totalComments: 'Total de Comentarios',
      overallSentiment: 'Sentimiento General',
      avgSentimentScore: 'Puntuación Promedio',
      engagementRate: 'Tasa de Engagement',
      sentimentBreakdown: 'Desglose de Sentimiento',
      sentiment: 'Sentimiento',
      count: 'Cantidad',
      percentage: 'Porcentaje',
      positive: 'Positivo',
      neutral: 'Neutral',
      negative: 'Negativo',
      engagementMetrics: 'Métricas de Engagement',
      totalLikes: 'Likes Totales',
      totalReplies: 'Respuestas Totales',
      avgLikes: 'Likes Promedio',
      avgReplies: 'Respuestas Promedio',
      topKeywords: 'Top Keywords',
      keyword: 'Palabra',
      topFans: 'Top Fans',
      author: 'Autor',
      comments: 'Comentarios',
      likes: 'Likes',
    };
  }

  return {
    commentsAnalysis: 'Comments Analysis',
    overview: 'Overview',
    metric: 'Metric',
    value: 'Value',
    totalComments: 'Total Comments',
    overallSentiment: 'Overall Sentiment',
    avgSentimentScore: 'Average Score',
    engagementRate: 'Engagement Rate',
    sentimentBreakdown: 'Sentiment Breakdown',
    sentiment: 'Sentiment',
    count: 'Count',
    percentage: 'Percentage',
    positive: 'Positive',
    neutral: 'Neutral',
    negative: 'Negative',
    engagementMetrics: 'Engagement Metrics',
    totalLikes: 'Total Likes',
    totalReplies: 'Total Replies',
    avgLikes: 'Avg Likes',
    avgReplies: 'Avg Replies',
    topKeywords: 'Top Keywords',
    keyword: 'Word',
    topFans: 'Top Fans',
    author: 'Author',
    comments: 'Comments',
    likes: 'Likes',
  };
}

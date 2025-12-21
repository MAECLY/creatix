/**
 * Enhanced YouTube Comment Analysis
 *
 * Provides comprehensive comment analysis including:
 * - Sentiment analysis (AFINN-based)
 * - Keyword extraction
 * - Topic modeling (LDA)
 * - Language detection
 * - Readability scoring
 * - Emoji analysis
 * - Spam detection
 */

import Sentiment from 'sentiment';
import keywordExtractor from 'keyword-extractor';
import readability from 'text-readability';
import emojiRegex from 'emoji-regex';
import { detectSpam, type SpamAnalysis } from './spam-detection';
import { detectTopics, type TopicResult } from './topic-modeling';
import { detectLanguages, type LanguageResult } from './language-detection';

const sentiment = new Sentiment();

// Types
export interface YouTubeComment {
  id: string;
  text: string;
  authorDisplayName: string;
  authorProfileImageUrl: string;
  authorChannelId?: string;
  likeCount: number;
  replyCount: number;
  publishedAt: string;
  videoId?: string;
  videoTitle?: string;
}

export interface CommentSentiment {
  comment: YouTubeComment;
  score: number;
  comparative: number;
  sentiment: 'positive' | 'neutral' | 'negative';
  intensity: 'strong' | 'moderate' | 'weak';
  positiveWords: string[];
  negativeWords: string[];
}

export interface EmojiData {
  emoji: string;
  count: number;
  sentiment: 'positive' | 'neutral' | 'negative';
}

export interface TopFan {
  authorDisplayName: string;
  authorProfileImageUrl: string;
  authorChannelId?: string;
  commentCount: number;
  totalLikes: number;
  avgSentiment: number;
}

export interface QuestionComment {
  comment: YouTubeComment;
  questionText: string;
  hasCreatorReply: boolean;
}

export interface EnhancedAnalysisResult {
  // Basic info
  totalComments: number;
  analyzedAt: string;
  mode: 'video' | 'channel';
  videoBreakdown?: {
    videoId: string;
    videoTitle: string;
    commentCount: number;
  }[];

  // Sentiment Analysis (PRO)
  sentimentBreakdown: {
    positive: number;
    neutral: number;
    negative: number;
  };
  sentimentPercentages: {
    positive: number;
    neutral: number;
    negative: number;
  };
  averageSentimentScore: number;
  overallSentiment: 'positive' | 'neutral' | 'negative';
  sentimentOverTime: {
    date: string;
    positive: number;
    neutral: number;
    negative: number;
    avgScore: number;
  }[];
  topPositiveComments: CommentSentiment[];
  topNegativeComments: CommentSentiment[];

  // Engagement (PRO)
  engagementMetrics: {
    avgLikesPerComment: number;
    avgRepliesPerComment: number;
    totalLikes: number;
    totalReplies: number;
    engagementRate: number;
  };
  mostEngagedComments: CommentSentiment[];
  topFans: TopFan[];

  // Keywords (PRO)
  topKeywords: {
    word: string;
    count: number;
    sentiment: 'positive' | 'negative' | 'neutral';
  }[];

  // Topic Discovery (VIP)
  topics?: TopicResult[];

  // Language Detection (VIP)
  languages?: LanguageResult;

  // Readability (VIP)
  readability?: {
    avgFleschScore: number;
    avgGradeLevel: number;
    distribution: {
      easy: number;    // >= 60
      medium: number;  // 30-60
      hard: number;    // < 30
    };
  };

  // Emoji Analysis (VIP)
  emojiAnalysis?: {
    totalEmojis: number;
    uniqueEmojis: number;
    topEmojis: EmojiData[];
    emojiSentimentCorrelation: {
      positive: number;
      neutral: number;
      negative: number;
    };
  };

  // Spam Detection (VIP)
  spamAnalysis?: SpamAnalysis;

  // Questions (VIP)
  questions?: QuestionComment[];

  // Action Center (VIP)
  actionItems?: {
    unansweredQuestions: QuestionComment[];
    negativeFeedback: CommentSentiment[];
    topFansToEngage: TopFan[];
  };
}

/**
 * Analyze sentiment of a single comment
 */
function analyzeCommentSentiment(comment: YouTubeComment): CommentSentiment {
  const result = sentiment.analyze(comment.text);

  let sentimentLabel: 'positive' | 'neutral' | 'negative';
  let intensity: 'strong' | 'moderate' | 'weak';

  if (result.comparative > 0.1) {
    sentimentLabel = 'positive';
    intensity = result.comparative > 0.5 ? 'strong' : result.comparative > 0.25 ? 'moderate' : 'weak';
  } else if (result.comparative < -0.1) {
    sentimentLabel = 'negative';
    intensity = result.comparative < -0.5 ? 'strong' : result.comparative < -0.25 ? 'moderate' : 'weak';
  } else {
    sentimentLabel = 'neutral';
    intensity = 'weak';
  }

  return {
    comment,
    score: result.score,
    comparative: result.comparative,
    sentiment: sentimentLabel,
    intensity,
    positiveWords: result.positive,
    negativeWords: result.negative,
  };
}

/**
 * Extract keywords from comments
 */
function extractKeywords(
  analyzedComments: CommentSentiment[]
): EnhancedAnalysisResult['topKeywords'] {
  const allText = analyzedComments.map(c => c.comment.text).join(' ');

  const keywords = keywordExtractor.extract(allText, {
    language: 'english',
    remove_digits: true,
    return_changed_case: true,
    remove_duplicates: false,
  });

  // Count occurrences
  const wordCounts: Record<string, { count: number; positiveCount: number; negativeCount: number }> = {};

  // Collect positive/negative words from sentiment analysis
  const positiveWords = new Set<string>();
  const negativeWords = new Set<string>();

  analyzedComments.forEach(ac => {
    ac.positiveWords.forEach(w => positiveWords.add(w.toLowerCase()));
    ac.negativeWords.forEach(w => negativeWords.add(w.toLowerCase()));
  });

  keywords.forEach(word => {
    const lowerWord = word.toLowerCase();
    if (lowerWord.length < 3) return;

    if (!wordCounts[lowerWord]) {
      wordCounts[lowerWord] = { count: 0, positiveCount: 0, negativeCount: 0 };
    }
    wordCounts[lowerWord].count++;

    if (positiveWords.has(lowerWord)) {
      wordCounts[lowerWord].positiveCount++;
    } else if (negativeWords.has(lowerWord)) {
      wordCounts[lowerWord].negativeCount++;
    }
  });

  return Object.entries(wordCounts)
    .sort(([, a], [, b]) => b.count - a.count)
    .slice(0, 30)
    .map(([word, data]) => ({
      word,
      count: data.count,
      sentiment: data.positiveCount > data.negativeCount
        ? 'positive'
        : data.negativeCount > data.positiveCount
          ? 'negative'
          : 'neutral' as 'positive' | 'negative' | 'neutral',
    }));
}

/**
 * Analyze emojis in comments
 */
function analyzeEmojis(analyzedComments: CommentSentiment[]): EnhancedAnalysisResult['emojiAnalysis'] {
  const regex = emojiRegex();
  const emojiCounts: Record<string, { count: number; sentimentSum: number }> = {};
  let totalEmojis = 0;

  const sentimentCorrelation = { positive: 0, neutral: 0, negative: 0 };
  const commentsWithEmojis = { positive: 0, neutral: 0, negative: 0 };

  analyzedComments.forEach(ac => {
    const matches = ac.comment.text.match(regex);
    if (matches) {
      commentsWithEmojis[ac.sentiment]++;

      matches.forEach(emoji => {
        totalEmojis++;
        if (!emojiCounts[emoji]) {
          emojiCounts[emoji] = { count: 0, sentimentSum: 0 };
        }
        emojiCounts[emoji].count++;
        emojiCounts[emoji].sentimentSum += ac.comparative;
      });
    }
  });

  const totalWithEmojis = commentsWithEmojis.positive + commentsWithEmojis.neutral + commentsWithEmojis.negative;
  if (totalWithEmojis > 0) {
    sentimentCorrelation.positive = Math.round((commentsWithEmojis.positive / totalWithEmojis) * 100);
    sentimentCorrelation.neutral = Math.round((commentsWithEmojis.neutral / totalWithEmojis) * 100);
    sentimentCorrelation.negative = Math.round((commentsWithEmojis.negative / totalWithEmojis) * 100);
  }

  const topEmojis: EmojiData[] = Object.entries(emojiCounts)
    .sort(([, a], [, b]) => b.count - a.count)
    .slice(0, 20)
    .map(([emoji, data]) => {
      const avgSentiment = data.sentimentSum / data.count;
      return {
        emoji,
        count: data.count,
        sentiment: avgSentiment > 0.1 ? 'positive' : avgSentiment < -0.1 ? 'negative' : 'neutral' as 'positive' | 'neutral' | 'negative',
      };
    });

  return {
    totalEmojis,
    uniqueEmojis: Object.keys(emojiCounts).length,
    topEmojis,
    emojiSentimentCorrelation: sentimentCorrelation,
  };
}

/**
 * Identify top fans (frequent commenters)
 */
function identifyTopFans(analyzedComments: CommentSentiment[]): TopFan[] {
  const fanMap: Record<string, {
    authorDisplayName: string;
    authorProfileImageUrl: string;
    authorChannelId?: string;
    comments: CommentSentiment[];
  }> = {};

  analyzedComments.forEach(ac => {
    const key = ac.comment.authorDisplayName;
    if (!fanMap[key]) {
      fanMap[key] = {
        authorDisplayName: ac.comment.authorDisplayName,
        authorProfileImageUrl: ac.comment.authorProfileImageUrl,
        authorChannelId: ac.comment.authorChannelId,
        comments: [],
      };
    }
    fanMap[key].comments.push(ac);
  });

  return Object.values(fanMap)
    .filter(fan => fan.comments.length >= 2) // At least 2 comments
    .map(fan => ({
      authorDisplayName: fan.authorDisplayName,
      authorProfileImageUrl: fan.authorProfileImageUrl,
      authorChannelId: fan.authorChannelId,
      commentCount: fan.comments.length,
      totalLikes: fan.comments.reduce((sum, c) => sum + c.comment.likeCount, 0),
      avgSentiment: fan.comments.reduce((sum, c) => sum + c.comparative, 0) / fan.comments.length,
    }))
    .sort((a, b) => b.commentCount - a.commentCount)
    .slice(0, 10);
}

/**
 * Extract questions from comments
 */
function extractQuestions(analyzedComments: CommentSentiment[]): QuestionComment[] {
  const questionPatterns = [
    /\?/,                                    // Contains question mark
    /^(how|what|why|when|where|who|which|can|could|would|should|is|are|do|does|did)/i,
    /anyone know/i,
    /does anyone/i,
    /can someone/i,
  ];

  return analyzedComments
    .filter(ac => questionPatterns.some(pattern => pattern.test(ac.comment.text)))
    .map(ac => ({
      comment: ac.comment,
      questionText: ac.comment.text,
      hasCreatorReply: false, // Would need to check replies
    }))
    .slice(0, 20);
}

/**
 * Calculate readability metrics
 */
function analyzeReadability(comments: YouTubeComment[]): EnhancedAnalysisResult['readability'] {
  const scores: { flesch: number; grade: number }[] = [];

  comments.forEach(comment => {
    const text = comment.text.trim();
    // Skip very short comments
    if (text.split(/\s+/).length < 5) return;

    try {
      const flesch = readability.fleschReadingEase(text);
      const grade = readability.fleschKincaidGrade(text);
      if (!isNaN(flesch) && !isNaN(grade)) {
        scores.push({ flesch, grade });
      }
    } catch {
      // Skip comments that can't be analyzed
    }
  });

  if (scores.length === 0) {
    return {
      avgFleschScore: 0,
      avgGradeLevel: 0,
      distribution: { easy: 0, medium: 0, hard: 0 },
    };
  }

  const avgFlesch = scores.reduce((sum, s) => sum + s.flesch, 0) / scores.length;
  const avgGrade = scores.reduce((sum, s) => sum + s.grade, 0) / scores.length;

  const distribution = { easy: 0, medium: 0, hard: 0 };
  scores.forEach(s => {
    if (s.flesch >= 60) distribution.easy++;
    else if (s.flesch >= 30) distribution.medium++;
    else distribution.hard++;
  });

  return {
    avgFleschScore: Math.round(avgFlesch * 10) / 10,
    avgGradeLevel: Math.round(avgGrade * 10) / 10,
    distribution: {
      easy: Math.round((distribution.easy / scores.length) * 100),
      medium: Math.round((distribution.medium / scores.length) * 100),
      hard: Math.round((distribution.hard / scores.length) * 100),
    },
  };
}

/**
 * Calculate sentiment over time
 */
function calculateSentimentOverTime(
  analyzedComments: CommentSentiment[]
): EnhancedAnalysisResult['sentimentOverTime'] {
  const byDate: Record<string, CommentSentiment[]> = {};

  analyzedComments.forEach(ac => {
    const date = ac.comment.publishedAt.split('T')[0];
    if (!byDate[date]) byDate[date] = [];
    byDate[date].push(ac);
  });

  return Object.entries(byDate)
    .map(([date, comments]) => {
      const positive = comments.filter(c => c.sentiment === 'positive').length;
      const neutral = comments.filter(c => c.sentiment === 'neutral').length;
      const negative = comments.filter(c => c.sentiment === 'negative').length;
      const avgScore = comments.reduce((sum, c) => sum + c.comparative, 0) / comments.length;

      return {
        date,
        positive,
        neutral,
        negative,
        avgScore: Math.round(avgScore * 100) / 100,
      };
    })
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-30); // Last 30 days
}

/**
 * Main analysis function
 */
export function analyzeCommentsEnhanced(
  comments: YouTubeComment[],
  options: {
    mode: 'video' | 'channel';
    includeAdvanced?: boolean; // VIP features
  }
): EnhancedAnalysisResult {
  if (comments.length === 0) {
    return {
      totalComments: 0,
      analyzedAt: new Date().toISOString(),
      mode: options.mode,
      sentimentBreakdown: { positive: 0, neutral: 0, negative: 0 },
      sentimentPercentages: { positive: 0, neutral: 0, negative: 0 },
      averageSentimentScore: 0,
      overallSentiment: 'neutral',
      sentimentOverTime: [],
      topPositiveComments: [],
      topNegativeComments: [],
      engagementMetrics: {
        avgLikesPerComment: 0,
        avgRepliesPerComment: 0,
        totalLikes: 0,
        totalReplies: 0,
        engagementRate: 0,
      },
      mostEngagedComments: [],
      topFans: [],
      topKeywords: [],
    };
  }

  // Analyze all comments
  const analyzedComments = comments.map(analyzeCommentSentiment);

  // Calculate sentiment breakdown
  const sentimentBreakdown = { positive: 0, neutral: 0, negative: 0 };
  let totalScore = 0;

  analyzedComments.forEach(ac => {
    sentimentBreakdown[ac.sentiment]++;
    totalScore += ac.comparative;
  });

  const total = analyzedComments.length;
  const sentimentPercentages = {
    positive: Math.round((sentimentBreakdown.positive / total) * 100),
    neutral: Math.round((sentimentBreakdown.neutral / total) * 100),
    negative: Math.round((sentimentBreakdown.negative / total) * 100),
  };

  const averageSentimentScore = Math.round((totalScore / total) * 100) / 100;

  const overallSentiment: 'positive' | 'neutral' | 'negative' =
    averageSentimentScore > 0.1 ? 'positive' :
    averageSentimentScore < -0.1 ? 'negative' : 'neutral';

  // Top comments
  const topPositiveComments = analyzedComments
    .filter(ac => ac.sentiment === 'positive')
    .sort((a, b) => b.comparative - a.comparative)
    .slice(0, 5);

  const topNegativeComments = analyzedComments
    .filter(ac => ac.sentiment === 'negative')
    .sort((a, b) => a.comparative - b.comparative)
    .slice(0, 5);

  // Engagement metrics
  const totalLikes = comments.reduce((sum, c) => sum + c.likeCount, 0);
  const totalReplies = comments.reduce((sum, c) => sum + c.replyCount, 0);

  const mostEngagedComments = [...analyzedComments]
    .sort((a, b) =>
      (b.comment.likeCount + b.comment.replyCount) -
      (a.comment.likeCount + a.comment.replyCount)
    )
    .slice(0, 10);

  // Video breakdown for channel mode
  let videoBreakdown: EnhancedAnalysisResult['videoBreakdown'];
  if (options.mode === 'channel') {
    const byVideo: Record<string, { title: string; count: number }> = {};
    comments.forEach(c => {
      if (c.videoId) {
        if (!byVideo[c.videoId]) {
          byVideo[c.videoId] = { title: c.videoTitle || c.videoId, count: 0 };
        }
        byVideo[c.videoId].count++;
      }
    });
    videoBreakdown = Object.entries(byVideo).map(([videoId, data]) => ({
      videoId,
      videoTitle: data.title,
      commentCount: data.count,
    }));
  }

  const result: EnhancedAnalysisResult = {
    totalComments: total,
    analyzedAt: new Date().toISOString(),
    mode: options.mode,
    videoBreakdown,
    sentimentBreakdown,
    sentimentPercentages,
    averageSentimentScore,
    overallSentiment,
    sentimentOverTime: calculateSentimentOverTime(analyzedComments),
    topPositiveComments,
    topNegativeComments,
    engagementMetrics: {
      avgLikesPerComment: Math.round((totalLikes / total) * 10) / 10,
      avgRepliesPerComment: Math.round((totalReplies / total) * 10) / 10,
      totalLikes,
      totalReplies,
      engagementRate: Math.round(((totalLikes + totalReplies) / total) * 100) / 100,
    },
    mostEngagedComments,
    topFans: identifyTopFans(analyzedComments),
    topKeywords: extractKeywords(analyzedComments),
  };

  // VIP features
  if (options.includeAdvanced) {
    const texts = comments.map(c => c.text);

    result.topics = detectTopics(texts);
    result.languages = detectLanguages(texts);
    result.readability = analyzeReadability(comments);
    result.emojiAnalysis = analyzeEmojis(analyzedComments);
    result.spamAnalysis = detectSpam(comments);
    result.questions = extractQuestions(analyzedComments);

    // Action items
    result.actionItems = {
      unansweredQuestions: result.questions.filter(q => !q.hasCreatorReply).slice(0, 5),
      negativeFeedback: topNegativeComments.filter(c => c.intensity === 'strong').slice(0, 5),
      topFansToEngage: result.topFans.filter(f => f.avgSentiment > 0).slice(0, 5),
    };
  }

  return result;
}

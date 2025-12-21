/**
 * YouTube Comment Analysis with Sentiment Detection
 *
 * Uses the 'sentiment' package for AFINN-based sentiment analysis.
 * This is a lightweight, dependency-free solution for basic sentiment detection.
 */

import Sentiment from 'sentiment';

const sentiment = new Sentiment();

export interface YouTubeComment {
  id: string;
  text: string;
  authorDisplayName: string;
  authorProfileImageUrl: string;
  likeCount: number;
  replyCount: number;
  publishedAt: string;
}

export interface CommentSentiment {
  comment: YouTubeComment;
  score: number;          // Raw sentiment score
  comparative: number;    // Score normalized by word count
  sentiment: 'positive' | 'neutral' | 'negative';
  positiveWords: string[];
  negativeWords: string[];
}

export interface CommentAnalysisResult {
  totalComments: number;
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
  topPositiveComments: CommentSentiment[];
  topNegativeComments: CommentSentiment[];
  mostEngagedComments: CommentSentiment[];
  topKeywords: { word: string; count: number; sentiment: 'positive' | 'negative' | 'neutral' }[];
  engagementMetrics: {
    avgLikesPerComment: number;
    avgRepliesPerComment: number;
    totalLikes: number;
    totalReplies: number;
  };
}

/**
 * Analyze the sentiment of a single comment
 */
function analyzeCommentSentiment(comment: YouTubeComment): CommentSentiment {
  const result = sentiment.analyze(comment.text);

  let sentimentLabel: 'positive' | 'neutral' | 'negative';
  if (result.comparative > 0.1) {
    sentimentLabel = 'positive';
  } else if (result.comparative < -0.1) {
    sentimentLabel = 'negative';
  } else {
    sentimentLabel = 'neutral';
  }

  return {
    comment,
    score: result.score,
    comparative: result.comparative,
    sentiment: sentimentLabel,
    positiveWords: result.positive,
    negativeWords: result.negative,
  };
}

/**
 * Extract top keywords from comments
 */
function extractKeywords(analyzedComments: CommentSentiment[]): CommentAnalysisResult['topKeywords'] {
  const wordCounts: Record<string, { count: number; positiveCount: number; negativeCount: number }> = {};

  // Common stop words to filter out
  const stopWords = new Set([
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
    'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'been',
    'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
    'should', 'may', 'might', 'must', 'can', 'this', 'that', 'these', 'those',
    'i', 'you', 'he', 'she', 'it', 'we', 'they', 'what', 'which', 'who',
    'when', 'where', 'why', 'how', 'all', 'each', 'every', 'both', 'few',
    'more', 'most', 'other', 'some', 'such', 'no', 'nor', 'not', 'only',
    'own', 'same', 'so', 'than', 'too', 'very', 'just', 'about', 'your',
    'my', 'me', 'like', 'im', 'its', 'really', 'video', 'videos', 'channel',
  ]);

  analyzedComments.forEach(({ comment, positiveWords, negativeWords }) => {
    // Extract words from comment text
    const words = comment.text
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 3 && !stopWords.has(word));

    const positiveSet = new Set(positiveWords.map(w => w.toLowerCase()));
    const negativeSet = new Set(negativeWords.map(w => w.toLowerCase()));

    words.forEach(word => {
      if (!wordCounts[word]) {
        wordCounts[word] = { count: 0, positiveCount: 0, negativeCount: 0 };
      }
      wordCounts[word].count++;

      if (positiveSet.has(word)) {
        wordCounts[word].positiveCount++;
      } else if (negativeSet.has(word)) {
        wordCounts[word].negativeCount++;
      }
    });
  });

  return Object.entries(wordCounts)
    .sort(([, a], [, b]) => b.count - a.count)
    .slice(0, 20)
    .map(([word, data]) => {
      let wordSentiment: 'positive' | 'negative' | 'neutral';
      if (data.positiveCount > data.negativeCount) {
        wordSentiment = 'positive';
      } else if (data.negativeCount > data.positiveCount) {
        wordSentiment = 'negative';
      } else {
        wordSentiment = 'neutral';
      }

      return {
        word,
        count: data.count,
        sentiment: wordSentiment,
      };
    });
}

/**
 * Analyze an array of YouTube comments
 */
export function analyzeComments(comments: YouTubeComment[]): CommentAnalysisResult {
  if (comments.length === 0) {
    return {
      totalComments: 0,
      sentimentBreakdown: { positive: 0, neutral: 0, negative: 0 },
      sentimentPercentages: { positive: 0, neutral: 0, negative: 0 },
      averageSentimentScore: 0,
      overallSentiment: 'neutral',
      topPositiveComments: [],
      topNegativeComments: [],
      mostEngagedComments: [],
      topKeywords: [],
      engagementMetrics: {
        avgLikesPerComment: 0,
        avgRepliesPerComment: 0,
        totalLikes: 0,
        totalReplies: 0,
      },
    };
  }

  // Analyze all comments
  const analyzedComments = comments.map(analyzeCommentSentiment);

  // Calculate sentiment breakdown
  const sentimentBreakdown = {
    positive: 0,
    neutral: 0,
    negative: 0,
  };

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

  const averageSentimentScore = totalScore / total;

  // Determine overall sentiment
  let overallSentiment: 'positive' | 'neutral' | 'negative';
  if (averageSentimentScore > 0.1) {
    overallSentiment = 'positive';
  } else if (averageSentimentScore < -0.1) {
    overallSentiment = 'negative';
  } else {
    overallSentiment = 'neutral';
  }

  // Get top positive comments (sorted by comparative score)
  const topPositiveComments = analyzedComments
    .filter(ac => ac.sentiment === 'positive')
    .sort((a, b) => b.comparative - a.comparative)
    .slice(0, 5);

  // Get top negative comments (sorted by comparative score, most negative first)
  const topNegativeComments = analyzedComments
    .filter(ac => ac.sentiment === 'negative')
    .sort((a, b) => a.comparative - b.comparative)
    .slice(0, 5);

  // Get most engaged comments (by likes + replies)
  const mostEngagedComments = [...analyzedComments]
    .sort((a, b) => (b.comment.likeCount + b.comment.replyCount) - (a.comment.likeCount + a.comment.replyCount))
    .slice(0, 5);

  // Calculate engagement metrics
  const totalLikes = comments.reduce((sum, c) => sum + c.likeCount, 0);
  const totalReplies = comments.reduce((sum, c) => sum + c.replyCount, 0);

  const engagementMetrics = {
    avgLikesPerComment: Math.round((totalLikes / total) * 10) / 10,
    avgRepliesPerComment: Math.round((totalReplies / total) * 10) / 10,
    totalLikes,
    totalReplies,
  };

  // Extract keywords
  const topKeywords = extractKeywords(analyzedComments);

  return {
    totalComments: total,
    sentimentBreakdown,
    sentimentPercentages,
    averageSentimentScore: Math.round(averageSentimentScore * 100) / 100,
    overallSentiment,
    topPositiveComments,
    topNegativeComments,
    mostEngagedComments,
    topKeywords,
    engagementMetrics,
  };
}

/**
 * Fetch comments from YouTube API for a specific video
 * This should be called from an API route to protect the API key
 */
export async function fetchVideoComments(
  videoId: string,
  apiKey: string,
  maxResults = 100
): Promise<YouTubeComment[]> {
  const comments: YouTubeComment[] = [];
  let nextPageToken: string | undefined;

  try {
    while (comments.length < maxResults) {
      const url = new URL('https://www.googleapis.com/youtube/v3/commentThreads');
      url.searchParams.set('part', 'snippet');
      url.searchParams.set('videoId', videoId);
      url.searchParams.set('maxResults', String(Math.min(100, maxResults - comments.length)));
      url.searchParams.set('order', 'relevance');
      url.searchParams.set('key', apiKey);
      if (nextPageToken) {
        url.searchParams.set('pageToken', nextPageToken);
      }

      const response = await fetch(url.toString());

      if (!response.ok) {
        const error = await response.json();
        // Comments might be disabled for this video
        if (error.error?.errors?.[0]?.reason === 'commentsDisabled') {
          return [];
        }
        throw new Error(error.error?.message || 'Failed to fetch comments');
      }

      const data = await response.json();

      for (const item of data.items || []) {
        const snippet = item.snippet?.topLevelComment?.snippet;
        if (snippet) {
          comments.push({
            id: item.id,
            text: snippet.textDisplay || snippet.textOriginal || '',
            authorDisplayName: snippet.authorDisplayName || 'Anonymous',
            authorProfileImageUrl: snippet.authorProfileImageUrl || '',
            likeCount: snippet.likeCount || 0,
            replyCount: item.snippet?.totalReplyCount || 0,
            publishedAt: snippet.publishedAt || '',
          });
        }
      }

      nextPageToken = data.nextPageToken;
      if (!nextPageToken) break;
    }
  } catch (error) {
    console.error('Error fetching comments:', error);
    // Return what we have so far
  }

  return comments;
}

/**
 * Fetch comments for multiple videos and combine analysis
 */
export async function fetchChannelComments(
  videoIds: string[],
  apiKey: string,
  commentsPerVideo = 50
): Promise<YouTubeComment[]> {
  const allComments: YouTubeComment[] = [];

  // Limit to first 10 videos to avoid quota issues
  const videosToFetch = videoIds.slice(0, 10);

  for (const videoId of videosToFetch) {
    const comments = await fetchVideoComments(videoId, apiKey, commentsPerVideo);
    allComments.push(...comments);
  }

  return allComments;
}

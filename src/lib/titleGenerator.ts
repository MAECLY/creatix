// Title Generator Library

import type {
  ExtendedTitleAnalysis,
  PatternStats,
  LengthBucket,
  PowerWordPattern,
  TopTitle,
  TitleTemplate,
  TitleScore,
  ScoreBreakdown,
  TitleSuggestion,
  ScoreComponent,
} from '@/types/titleGenerator';

// Power words categorized by type
const POWER_WORDS: Record<string, string[]> = {
  urgency: ['now', 'today', 'hurry', 'fast', 'quick', 'instant', 'immediately', 'limited', 'ahora', 'hoy', 'rápido'],
  curiosity: ['secret', 'revealed', 'shocking', 'surprising', 'unexpected', 'hidden', 'truth', 'secreto', 'revelado', 'sorprendente'],
  value: ['free', 'best', 'top', 'ultimate', 'complete', 'essential', 'proven', 'gratis', 'mejor', 'completo', 'esencial'],
  emotion: ['amazing', 'incredible', 'awesome', 'love', 'hate', 'crazy', 'insane', 'increíble', 'asombroso', 'loco'],
  specificity: ['easy', 'simple', 'step', 'guide', 'tutorial', 'tips', 'tricks', 'ways', 'fácil', 'simple', 'guía', 'consejos'],
};

// Common template patterns
const TEMPLATE_PATTERNS = [
  { pattern: /^how to/i, template: 'How to [ACTION]', category: 'tutorial' },
  { pattern: /^(\d+)\s+(ways?|tips?|tricks?|reasons?|steps?)/i, template: '[NUMBER] [TYPE] to [RESULT]', category: 'listicle' },
  { pattern: /^why\s+(you|i|we)/i, template: 'Why [SUBJECT] [ACTION]', category: 'explanation' },
  { pattern: /^what\s+(is|are|if)/i, template: 'What [QUESTION]', category: 'question' },
  { pattern: /in\s+(\d+)\s+(minutes?|hours?|days?|seconds?)/i, template: '[ACTION] in [TIME]', category: 'time-bound' },
  { pattern: /\[.*\]/i, template: '[TOPIC] [BRACKET INFO]', category: 'bracketed' },
  { pattern: /vs\.?|versus/i, template: '[OPTION A] vs [OPTION B]', category: 'comparison' },
  { pattern: /\?$/, template: '[QUESTION]?', category: 'question' },
];

interface VideoForAnalysis {
  title: string;
  videoId?: string;
  viewCount: number;
  publishedAt?: string;
  thumbnailUrl?: string;
}

/**
 * Generate extended title analysis from video data
 */
export function generateExtendedTitleAnalysis(
  videos: VideoForAnalysis[],
  channelTitle: string,
  channelThumbnail: string
): ExtendedTitleAnalysis {
  if (videos.length === 0) {
    return getEmptyAnalysis(channelTitle, channelThumbnail);
  }

  const avgViews = videos.reduce((sum, v) => sum + v.viewCount, 0) / videos.length;
  const titles = videos.map((v) => v.title);

  // Pattern analysis
  const titlesWithNumbers = analyzePattern(videos, avgViews, /\d/);
  const titlesWithQuestions = analyzePattern(videos, avgViews, /\?/);
  const titlesWithEmojis = analyzePattern(videos, avgViews, /[\u{1F300}-\u{1F9FF}]/u);
  const titlesWithColons = analyzePattern(videos, avgViews, /:/);
  const titlesWithBrackets = analyzePattern(videos, avgViews, /[\[\]()]/);

  // Length analysis
  const lengths = titles.map((t) => t.length);
  const avgLength = lengths.reduce((a, b) => a + b, 0) / lengths.length;
  const lengthDistribution = analyzeLengthDistribution(videos);
  const optimalBucket = lengthDistribution.reduce((best, bucket) =>
    bucket.avgViews > best.avgViews ? bucket : best
  );

  // Power words analysis
  const powerWords = analyzePowerWords(videos, avgViews);

  // Top performing titles
  const topPerformingTitles = [...videos]
    .sort((a, b) => b.viewCount - a.viewCount)
    .slice(0, 10)
    .map((v) => ({
      title: v.title,
      videoId: v.videoId || '',
      viewCount: v.viewCount,
      publishedAt: v.publishedAt || '',
      thumbnailUrl: v.thumbnailUrl || '',
    }));

  // Generate recommendations
  const recommendations = generateRecommendations({
    avgLength,
    titlesWithNumbers,
    titlesWithQuestions,
    titlesWithEmojis,
    optimalBucket,
    powerWords,
  });

  return {
    avgTitleLength: Math.round(avgLength),
    optimalTitleLength: { min: optimalBucket.min, max: optimalBucket.max },
    totalVideosAnalyzed: videos.length,
    channelAverageViews: Math.round(avgViews),
    channelTitle,
    channelThumbnail,
    titlesWithNumbers,
    titlesWithQuestions,
    titlesWithEmojis,
    titlesWithColons,
    titlesWithBrackets,
    lengthDistribution,
    powerWords,
    topPerformingTitles,
    recommendations,
  };
}

function analyzePattern(
  videos: VideoForAnalysis[],
  avgViews: number,
  pattern: RegExp
): PatternStats {
  const matching = videos.filter((v) => pattern.test(v.title));
  const count = matching.length;
  const percentage = Math.round((count / videos.length) * 100);
  const matchingAvgViews =
    matching.length > 0
      ? matching.reduce((sum, v) => sum + v.viewCount, 0) / matching.length
      : 0;
  const performanceMultiplier =
    avgViews > 0 ? Math.round((matchingAvgViews / avgViews) * 100) / 100 : 1;

  return {
    count,
    percentage,
    avgViews: Math.round(matchingAvgViews),
    performanceMultiplier,
  };
}

function analyzeLengthDistribution(videos: VideoForAnalysis[]): LengthBucket[] {
  const buckets: LengthBucket[] = [
    { range: '0-30', min: 0, max: 30, count: 0, avgViews: 0, percentage: 0 },
    { range: '31-50', min: 31, max: 50, count: 0, avgViews: 0, percentage: 0 },
    { range: '51-70', min: 51, max: 70, count: 0, avgViews: 0, percentage: 0 },
    { range: '71-100', min: 71, max: 100, count: 0, avgViews: 0, percentage: 0 },
    { range: '100+', min: 101, max: 999, count: 0, avgViews: 0, percentage: 0 },
  ];

  const viewsByBucket: number[][] = buckets.map(() => []);

  videos.forEach((video) => {
    const len = video.title.length;
    for (let i = 0; i < buckets.length; i++) {
      if (len >= buckets[i].min && len <= buckets[i].max) {
        buckets[i].count++;
        viewsByBucket[i].push(video.viewCount);
        break;
      }
    }
  });

  buckets.forEach((bucket, i) => {
    bucket.percentage = Math.round((bucket.count / videos.length) * 100);
    bucket.avgViews =
      viewsByBucket[i].length > 0
        ? Math.round(
            viewsByBucket[i].reduce((a, b) => a + b, 0) / viewsByBucket[i].length
          )
        : 0;
  });

  return buckets;
}

function analyzePowerWords(
  videos: VideoForAnalysis[],
  avgViews: number
): PowerWordPattern[] {
  const wordStats: Record<
    string,
    { count: number; totalViews: number; category: string }
  > = {};

  videos.forEach((video) => {
    const titleLower = video.title.toLowerCase();
    const words = titleLower.split(/\s+/);

    Object.entries(POWER_WORDS).forEach(([category, powerWordsList]) => {
      powerWordsList.forEach((word) => {
        if (words.includes(word) || titleLower.includes(word)) {
          if (!wordStats[word]) {
            wordStats[word] = { count: 0, totalViews: 0, category };
          }
          wordStats[word].count++;
          wordStats[word].totalViews += video.viewCount;
        }
      });
    });
  });

  return Object.entries(wordStats)
    .filter(([, stats]) => stats.count >= 2)
    .map(([word, stats]) => ({
      word,
      count: stats.count,
      avgViews: Math.round(stats.totalViews / stats.count),
      performanceMultiplier:
        avgViews > 0
          ? Math.round((stats.totalViews / stats.count / avgViews) * 100) / 100
          : 1,
      category: stats.category as PowerWordPattern['category'],
    }))
    .sort((a, b) => b.performanceMultiplier - a.performanceMultiplier)
    .slice(0, 15);
}

function generateRecommendations(data: {
  avgLength: number;
  titlesWithNumbers: PatternStats;
  titlesWithQuestions: PatternStats;
  titlesWithEmojis: PatternStats;
  optimalBucket: LengthBucket;
  powerWords: PowerWordPattern[];
}): string[] {
  const recommendations: string[] = [];

  // Length recommendation
  if (data.avgLength < 30) {
    recommendations.push(
      'Your titles are short. Consider adding more detail (40-60 characters is optimal)'
    );
  } else if (data.avgLength > 70) {
    recommendations.push(
      'Your titles are long. YouTube truncates after ~60 characters. Keep key info at the start'
    );
  }

  // Pattern recommendations
  if (
    data.titlesWithNumbers.performanceMultiplier > 1.1 &&
    data.titlesWithNumbers.percentage < 30
  ) {
    recommendations.push(
      `Titles with numbers perform ${Math.round((data.titlesWithNumbers.performanceMultiplier - 1) * 100)}% better. Use more numbers (e.g., "5 Tips...")`
    );
  }

  if (
    data.titlesWithQuestions.performanceMultiplier > 1.1 &&
    data.titlesWithQuestions.percentage < 20
  ) {
    recommendations.push(
      `Question titles perform ${Math.round((data.titlesWithQuestions.performanceMultiplier - 1) * 100)}% better. Try asking questions`
    );
  }

  // Power word recommendation
  if (data.powerWords.length > 0 && data.powerWords[0].performanceMultiplier > 1.2) {
    recommendations.push(
      `The word "${data.powerWords[0].word}" performs ${Math.round((data.powerWords[0].performanceMultiplier - 1) * 100)}% above average`
    );
  }

  // Optimal length
  recommendations.push(
    `Your best performing title length is ${data.optimalBucket.range} characters`
  );

  return recommendations;
}

function getEmptyAnalysis(
  channelTitle: string,
  channelThumbnail: string
): ExtendedTitleAnalysis {
  return {
    avgTitleLength: 0,
    optimalTitleLength: { min: 40, max: 60 },
    totalVideosAnalyzed: 0,
    channelAverageViews: 0,
    channelTitle,
    channelThumbnail,
    titlesWithNumbers: { count: 0, percentage: 0, avgViews: 0, performanceMultiplier: 1 },
    titlesWithQuestions: { count: 0, percentage: 0, avgViews: 0, performanceMultiplier: 1 },
    titlesWithEmojis: { count: 0, percentage: 0, avgViews: 0, performanceMultiplier: 1 },
    titlesWithColons: { count: 0, percentage: 0, avgViews: 0, performanceMultiplier: 1 },
    titlesWithBrackets: { count: 0, percentage: 0, avgViews: 0, performanceMultiplier: 1 },
    lengthDistribution: [],
    powerWords: [],
    topPerformingTitles: [],
    recommendations: [],
  };
}

/**
 * Generate templates from video titles
 */
export function generateTemplates(
  videos: VideoForAnalysis[]
): TitleTemplate[] {
  const templateMatches: Record<
    string,
    { examples: string[]; totalViews: number; count: number }
  > = {};

  videos.forEach((video) => {
    TEMPLATE_PATTERNS.forEach(({ pattern, template }) => {
      if (pattern.test(video.title)) {
        if (!templateMatches[template]) {
          templateMatches[template] = { examples: [], totalViews: 0, count: 0 };
        }
        templateMatches[template].examples.push(video.title);
        templateMatches[template].totalViews += video.viewCount;
        templateMatches[template].count++;
      }
    });
  });

  return Object.entries(templateMatches)
    .filter(([, data]) => data.count >= 3)
    .map(([template, data]) => ({
      id: template.toLowerCase().replace(/\s+/g, '-'),
      template,
      placeholders: template.match(/\[([^\]]+)\]/g)?.map((p) => p.slice(1, -1)) || [],
      examples: data.examples.slice(0, 3),
      avgViews: Math.round(data.totalViews / data.count),
      count: data.count,
      confidence:
        data.count >= 10 ? ('high' as const) : data.count >= 5 ? ('medium' as const) : ('low' as const),
    }))
    .sort((a, b) => b.avgViews - a.avgViews);
}

/**
 * Score a draft title against channel analysis
 */
export function scoreTitle(
  title: string,
  analysis: ExtendedTitleAnalysis
): TitleScore {
  const suggestions: TitleSuggestion[] = [];
  const matchingPatterns: string[] = [];

  // Length score (25 points)
  const lengthScore = scoreTitleLength(title, analysis, suggestions);

  // Pattern score (25 points)
  const patternScore = scoreTitlePatterns(title, analysis, suggestions, matchingPatterns);

  // Readability score (25 points)
  const readabilityScore = scoreTitleReadability(title, suggestions);

  // Engagement score (25 points)
  const engagementScore = scoreTitleEngagement(title, analysis, suggestions);

  const overall = Math.round(
    lengthScore.score + patternScore.score + readabilityScore.score + engagementScore.score
  );

  return {
    overall,
    breakdown: {
      length: lengthScore,
      patterns: patternScore,
      readability: readabilityScore,
      engagement: engagementScore,
    },
    suggestions: suggestions.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }),
    matchingPatterns,
  };
}

function scoreTitleLength(
  title: string,
  analysis: ExtendedTitleAnalysis,
  suggestions: TitleSuggestion[]
): ScoreComponent {
  const len = title.length;
  const { min, max } = analysis.optimalTitleLength;
  let score = 25;
  let feedback = 'Good length';

  if (len < 20) {
    score = 5;
    feedback = 'Too short - add more detail';
    suggestions.push({
      type: 'warning',
      message: 'Title is too short. Aim for 40-60 characters.',
      priority: 'high',
    });
  } else if (len < min) {
    score = 15;
    feedback = 'Could be longer';
    suggestions.push({
      type: 'improvement',
      message: `Consider expanding to ${min}-${max} characters (your optimal range)`,
      priority: 'medium',
    });
  } else if (len > 100) {
    score = 10;
    feedback = 'Too long - will be truncated';
    suggestions.push({
      type: 'warning',
      message: 'Title will be truncated in search results. Keep under 70 characters.',
      priority: 'high',
    });
  } else if (len > max) {
    score = 18;
    feedback = 'Slightly long';
  } else {
    suggestions.push({
      type: 'success',
      message: 'Title length is in your optimal range',
      priority: 'low',
    });
  }

  return { score, maxScore: 25, label: 'Length', feedback };
}

function scoreTitlePatterns(
  title: string,
  analysis: ExtendedTitleAnalysis,
  suggestions: TitleSuggestion[],
  matchingPatterns: string[]
): ScoreComponent {
  let score = 10; // Base score
  let feedback = 'No special patterns';

  // Check for numbers
  if (/\d/.test(title)) {
    if (analysis.titlesWithNumbers.performanceMultiplier > 1) {
      score += 5;
      matchingPatterns.push('Contains numbers');
    }
  } else if (analysis.titlesWithNumbers.performanceMultiplier > 1.1) {
    suggestions.push({
      type: 'improvement',
      message: 'Consider adding numbers - they perform well on your channel',
      priority: 'medium',
    });
  }

  // Check for questions
  if (/\?/.test(title)) {
    if (analysis.titlesWithQuestions.performanceMultiplier > 1) {
      score += 5;
      matchingPatterns.push('Question format');
    }
  }

  // Check for emojis
  if (/[\u{1F300}-\u{1F9FF}]/u.test(title)) {
    matchingPatterns.push('Contains emojis');
    if (analysis.titlesWithEmojis.performanceMultiplier > 1) {
      score += 3;
    }
  }

  // Check for brackets
  if (/[\[\]()]/.test(title)) {
    matchingPatterns.push('Uses brackets');
    score += 2;
  }

  if (matchingPatterns.length === 0) {
    feedback = 'No special patterns detected';
  } else if (matchingPatterns.length >= 2) {
    feedback = 'Multiple effective patterns';
  } else {
    feedback = matchingPatterns[0];
  }

  return { score: Math.min(score, 25), maxScore: 25, label: 'Patterns', feedback };
}

function scoreTitleReadability(
  title: string,
  suggestions: TitleSuggestion[]
): ScoreComponent {
  let score = 25;
  let feedback = 'Good readability';

  // Check for all caps
  if (title === title.toUpperCase() && title.length > 5) {
    score -= 10;
    feedback = 'All caps reduces readability';
    suggestions.push({
      type: 'warning',
      message: 'Avoid ALL CAPS - it can seem aggressive',
      priority: 'medium',
    });
  }

  // Check word count
  const wordCount = title.split(/\s+/).length;
  if (wordCount < 3) {
    score -= 5;
    suggestions.push({
      type: 'improvement',
      message: 'Title is very short - consider adding more context',
      priority: 'low',
    });
  } else if (wordCount > 15) {
    score -= 5;
    suggestions.push({
      type: 'improvement',
      message: 'Title has many words - consider simplifying',
      priority: 'low',
    });
  }

  // Check for excessive punctuation
  const punctuationCount = (title.match(/[!?]/g) || []).length;
  if (punctuationCount > 2) {
    score -= 5;
    feedback = 'Too much punctuation';
    suggestions.push({
      type: 'warning',
      message: 'Reduce exclamation/question marks - one is enough',
      priority: 'medium',
    });
  }

  return { score: Math.max(score, 0), maxScore: 25, label: 'Readability', feedback };
}

function scoreTitleEngagement(
  title: string,
  analysis: ExtendedTitleAnalysis,
  suggestions: TitleSuggestion[]
): ScoreComponent {
  let score = 10;
  let feedback = 'Standard engagement potential';
  const titleLower = title.toLowerCase();

  // Check for power words
  let powerWordCount = 0;
  analysis.powerWords.forEach((pw) => {
    if (titleLower.includes(pw.word.toLowerCase())) {
      powerWordCount++;
      if (pw.performanceMultiplier > 1.1) {
        score += 3;
      }
    }
  });

  if (powerWordCount > 0) {
    feedback = `Contains ${powerWordCount} power word(s)`;
    suggestions.push({
      type: 'success',
      message: `Using proven power words from your channel`,
      priority: 'low',
    });
  } else if (analysis.powerWords.length > 0) {
    suggestions.push({
      type: 'improvement',
      message: `Try adding power words like "${analysis.powerWords[0]?.word}"`,
      priority: 'medium',
    });
  }

  // Check for curiosity gap
  if (/this|these|here|why|how|what/i.test(titleLower)) {
    score += 3;
    feedback = 'Creates curiosity';
  }

  // Check for specificity
  if (/\d/.test(title) && /\b(ways?|tips?|steps?|minutes?|hours?)\b/i.test(titleLower)) {
    score += 4;
    feedback = 'Specific and actionable';
  }

  return { score: Math.min(score, 25), maxScore: 25, label: 'Engagement', feedback };
}

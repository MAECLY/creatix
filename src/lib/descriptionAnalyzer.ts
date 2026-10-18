// Description SEO Analyzer Library
import type {
  DescriptionSEOScore,
  ScoreComponent,
  ExtractedKeyword,
  ReadabilityScore,
  ChannelDescriptionAnalysis,
  PatternStats,
  TopDescription,
  KeywordFrequency,
  CTAPattern,
  LinkPattern,
  DescriptionTemplate,
  VideoForDescriptionAnalysis,
} from '@/types/descriptionAnalyzer';
import type { TranslatableMessage } from '@/lib/youtube';

// CTA patterns for detection (EN and ES)
const CTA_PATTERNS = {
  subscribe: [
    /subscribe/i,
    /suscríbete/i,
    /suscribete/i,
    /hit.*(subscribe|bell)/i,
    /turn on notifications/i,
    /activa.*campana/i,
  ],
  like: [
    /\blike\b/i,
    /thumbs up/i,
    /dale like/i,
    /me gusta/i,
    /hit the like/i,
  ],
  comment: [
    /comment below/i,
    /leave a comment/i,
    /comenta/i,
    /déjame un comentario/i,
    /let me know/i,
    /cuéntame/i,
  ],
  share: [
    /share this/i,
    /comparte/i,
    /share with/i,
    /compartir/i,
  ],
  link: [
    /link in description/i,
    /link below/i,
    /check out the link/i,
    /enlace en la descripción/i,
    /link in bio/i,
  ],
};

// Link patterns for detection
const LINK_PATTERNS = {
  youtube: [
    /youtube\.com/i,
    /youtu\.be/i,
  ],
  social: [
    /instagram\.com/i,
    /twitter\.com/i,
    /x\.com/i,
    /tiktok\.com/i,
    /facebook\.com/i,
    /discord\.gg/i,
    /twitch\.tv/i,
  ],
  affiliate: [
    /amzn\./i,
    /amazon\./i,
    /bit\.ly/i,
    /geni\.us/i,
    /affiliate/i,
  ],
  website: [
    /https?:\/\/(?!youtube|youtu\.be|instagram|twitter|x\.com|tiktok|facebook|discord|twitch|amzn|amazon|bit\.ly|geni\.us)/i,
  ],
};

// Timestamp pattern
const TIMESTAMP_PATTERN = /\b(\d{1,2}:)?\d{1,2}:\d{2}\b/g;

// Hashtag pattern
const HASHTAG_PATTERN = /#[\w\u00C0-\u024F]+/g;

/**
 * Analyze a single description and generate SEO score
 */
export function analyzeDescription(
  description: string,
  _viewCount: number = 0
): DescriptionSEOScore {
  const wordCount = getWordCount(description);

  // Length score (20 points)
  const lengthScore = scoreLengthComponent(wordCount);

  // Keywords score (20 points)
  const keywordsScore = scoreKeywordsComponent(description, wordCount);

  // Links score (15 points)
  const linksScore = scoreLinksComponent(description);

  // Hashtags score (10 points)
  const hashtagsScore = scoreHashtagsComponent(description);

  // Timestamps score (15 points)
  const timestampsScore = scoreTimestampsComponent(description);

  // CTA score (20 points)
  const ctaScore = scoreCTAComponent(description);

  const overall = Math.round(
    lengthScore.score +
    keywordsScore.score +
    linksScore.score +
    hashtagsScore.score +
    timestampsScore.score +
    ctaScore.score
  );

  return {
    overall,
    breakdown: {
      length: lengthScore,
      keywords: keywordsScore,
      links: linksScore,
      hashtags: hashtagsScore,
      timestamps: timestampsScore,
      cta: ctaScore,
    },
  };
}

function scoreLengthComponent(wordCount: number): ScoreComponent {
  let score: number;
  let feedbackKey: string;

  if (wordCount < 50) {
    score = 5;
    feedbackKey = 'tooShort';
  } else if (wordCount < 100) {
    score = 10;
    feedbackKey = 'short';
  } else if (wordCount < 200) {
    score = 15;
    feedbackKey = 'good';
  } else if (wordCount <= 500) {
    score = 20;
    feedbackKey = 'optimal';
  } else if (wordCount <= 800) {
    score = 15;
    feedbackKey = 'slightlyLong';
  } else {
    score = 10;
    feedbackKey = 'tooLong';
  }

  return {
    score,
    maxScore: 20,
    label: { key: 'length' },
    feedback: { key: `lengthFeedback.${feedbackKey}` },
  };
}

function scoreKeywordsComponent(description: string, wordCount: number): ScoreComponent {
  if (wordCount === 0) {
    return {
      score: 0,
      maxScore: 20,
      label: { key: 'keywords' },
      feedback: { key: 'keywordsFeedback.empty' },
    };
  }

  const keywords = extractKeywords(description);
  const first150Chars = description.slice(0, 150).toLowerCase();
  const hasKeywordsInFirst150 = keywords.slice(0, 3).some(k =>
    first150Chars.includes(k.word.toLowerCase())
  );

  let score = 10; // Base score
  let feedbackKey = 'low';

  if (keywords.length >= 5) {
    score = 15;
    feedbackKey = 'good';
  }

  if (keywords.length >= 10) {
    score = 18;
    feedbackKey = 'excellent';
  }

  // Bonus for keywords in first 150 chars
  if (hasKeywordsInFirst150) {
    score = Math.min(score + 2, 20);
  }

  return {
    score,
    maxScore: 20,
    label: { key: 'keywords' },
    feedback: { key: `keywordsFeedback.${feedbackKey}` },
  };
}

function scoreLinksComponent(description: string): ScoreComponent {
  let score = 0;
  const detectedTypes: string[] = [];

  // Check for YouTube links (+5)
  if (LINK_PATTERNS.youtube.some(p => p.test(description))) {
    score += 5;
    detectedTypes.push('youtube');
  }

  // Check for social links (+5)
  if (LINK_PATTERNS.social.some(p => p.test(description))) {
    score += 5;
    detectedTypes.push('social');
  }

  // Check for website links (+3)
  if (LINK_PATTERNS.website.some(p => p.test(description))) {
    score += 3;
    detectedTypes.push('website');
  }

  // Check for affiliate links (+2)
  if (LINK_PATTERNS.affiliate.some(p => p.test(description))) {
    score += 2;
    detectedTypes.push('affiliate');
  }

  let feedbackKey: string;
  if (score >= 10) {
    feedbackKey = 'complete';
  } else if (score >= 5) {
    feedbackKey = 'partial';
  } else {
    feedbackKey = 'missing';
  }

  return {
    score: Math.min(score, 15),
    maxScore: 15,
    label: { key: 'links' },
    feedback: { key: `linksFeedback.${feedbackKey}` },
  };
}

function scoreHashtagsComponent(description: string): ScoreComponent {
  const hashtags = description.match(HASHTAG_PATTERN) || [];
  const count = hashtags.length;

  let score: number;
  let feedbackKey: string;

  if (count === 0) {
    score = 0;
    feedbackKey = 'missing';
  } else if (count >= 1 && count <= 5) {
    score = 10;
    feedbackKey = 'optimal';
  } else if (count >= 6 && count <= 10) {
    score = 7;
    feedbackKey = 'tooMany';
  } else {
    score = 4;
    feedbackKey = 'excessive';
  }

  return {
    score,
    maxScore: 10,
    label: { key: 'hashtags' },
    feedback: { key: `hashtagsFeedback.${feedbackKey}` },
  };
}

function scoreTimestampsComponent(description: string): ScoreComponent {
  const timestamps = description.match(TIMESTAMP_PATTERN) || [];
  const hasTimestamps = timestamps.length > 0;
  const hasChapters = timestamps.length >= 3;

  let score: number;
  let feedbackKey: string;

  if (!hasTimestamps) {
    score = 0;
    feedbackKey = 'missing';
  } else if (hasChapters) {
    score = 15;
    feedbackKey = 'chapters';
  } else {
    score = 10;
    feedbackKey = 'present';
  }

  return {
    score,
    maxScore: 15,
    label: { key: 'timestamps' },
    feedback: { key: `timestampsFeedback.${feedbackKey}` },
  };
}

function scoreCTAComponent(description: string): ScoreComponent {
  let score = 0;
  const detectedCTAs: string[] = [];

  // Subscribe CTA (+5)
  if (CTA_PATTERNS.subscribe.some(p => p.test(description))) {
    score += 5;
    detectedCTAs.push('subscribe');
  }

  // Like CTA (+4)
  if (CTA_PATTERNS.like.some(p => p.test(description))) {
    score += 4;
    detectedCTAs.push('like');
  }

  // Comment CTA (+4)
  if (CTA_PATTERNS.comment.some(p => p.test(description))) {
    score += 4;
    detectedCTAs.push('comment');
  }

  // Share CTA (+3)
  if (CTA_PATTERNS.share.some(p => p.test(description))) {
    score += 3;
    detectedCTAs.push('share');
  }

  // Link CTA (+4)
  if (CTA_PATTERNS.link.some(p => p.test(description))) {
    score += 4;
    detectedCTAs.push('link');
  }

  let feedbackKey: string;
  if (score >= 15) {
    feedbackKey = 'complete';
  } else if (score >= 5) {
    feedbackKey = 'partial';
  } else {
    feedbackKey = 'missing';
  }

  return {
    score: Math.min(score, 20),
    maxScore: 20,
    label: { key: 'cta' },
    feedback: { key: `ctaFeedback.${feedbackKey}` },
  };
}

/**
 * Extract keywords from text
 */
export function extractKeywords(text: string, limit: number = 15): ExtractedKeyword[] {
  // Stopwords for EN and ES
  const stopwords = new Set([
    // English
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
    'of', 'with', 'by', 'from', 'is', 'are', 'was', 'were', 'be', 'been',
    'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
    'could', 'should', 'may', 'might', 'must', 'shall', 'can', 'need',
    'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we',
    'they', 'what', 'which', 'who', 'whom', 'when', 'where', 'why', 'how',
    'all', 'each', 'every', 'both', 'few', 'more', 'most', 'other', 'some',
    'such', 'no', 'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very',
    'just', 'also', 'now', 'here', 'there', 'then', 'if', 'my', 'your', 'our',
    'me', 'us', 'him', 'her', 'them', 'his', 'its', 'their', 'about', 'out',
    'up', 'down', 'into', 'over', 'after', 'before', 'between', 'under',
    'again', 'further', 'once', 'during', 'while', 'through', 'because',
    // Spanish
    'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'y', 'o', 'pero',
    'en', 'de', 'del', 'al', 'con', 'por', 'para', 'sin', 'sobre', 'entre',
    'es', 'son', 'era', 'fue', 'ser', 'estar', 'he', 'ha', 'han', 'hemos',
    'este', 'esta', 'esto', 'estos', 'estas', 'ese', 'esa', 'eso', 'esos',
    'yo', 'tu', 'el', 'ella', 'nosotros', 'ellos', 'ellas', 'que', 'cual',
    'quien', 'como', 'donde', 'cuando', 'porque', 'si', 'no', 'mas', 'mi',
    'tu', 'su', 'nuestro', 'me', 'te', 'le', 'nos', 'les', 'se', 'lo',
    'aqui', 'ahi', 'alli', 'muy', 'ya', 'tambien', 'solo', 'bien', 'mal',
  ]);

  // Clean and tokenize
  const words = text
    .toLowerCase()
    .replace(/[^\w\s\u00C0-\u024F]/g, ' ')
    .split(/\s+/)
    .filter(word =>
      word.length > 2 &&
      !stopwords.has(word) &&
      !/^\d+$/.test(word)
    );

  // Count frequency
  const frequency: Record<string, number> = {};
  words.forEach(word => {
    frequency[word] = (frequency[word] || 0) + 1;
  });

  // Sort and limit
  const totalWords = words.length || 1;
  return Object.entries(frequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([word, count]) => ({
      word,
      count,
      relevance: Math.min(count / totalWords * 10, 1), // Normalize to 0-1
    }));
}

/**
 * Calculate readability score
 */
export function calculateReadability(text: string): ReadabilityScore {
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const words = text.split(/\s+/).filter(w => w.length > 0);
  const syllables = countSyllables(text);

  const sentenceCount = sentences.length || 1;
  const wordCount = words.length || 1;
  const avgWordsPerSentence = wordCount / sentenceCount;
  const avgSyllablesPerWord = syllables / wordCount;

  // Flesch-Kincaid Reading Ease
  // Higher score = easier to read
  const fleschKincaid = Math.round(
    206.835 - (1.015 * avgWordsPerSentence) - (84.6 * avgSyllablesPerWord)
  );

  // Determine grade level
  let gradeLevel: string;
  let difficulty: 'easy' | 'medium' | 'hard';

  if (fleschKincaid >= 80) {
    gradeLevel = '5th grade';
    difficulty = 'easy';
  } else if (fleschKincaid >= 60) {
    gradeLevel = '8th-9th grade';
    difficulty = 'medium';
  } else if (fleschKincaid >= 40) {
    gradeLevel = '10th-12th grade';
    difficulty = 'medium';
  } else if (fleschKincaid >= 20) {
    gradeLevel = 'College';
    difficulty = 'hard';
  } else {
    gradeLevel = 'Graduate';
    difficulty = 'hard';
  }

  // Reading time (average 200 words per minute)
  const minutes = Math.ceil(wordCount / 200);
  const readingTime = minutes === 1 ? '1 min' : `${minutes} mins`;

  return {
    fleschKincaid: Math.max(0, Math.min(100, fleschKincaid)),
    gradeLevel,
    readingTime,
    sentenceCount,
    avgWordsPerSentence: Math.round(avgWordsPerSentence * 10) / 10,
    difficulty,
  };
}

function countSyllables(text: string): number {
  const words = text.toLowerCase().split(/\s+/);
  let totalSyllables = 0;

  words.forEach(word => {
    // Remove non-letters
    word = word.replace(/[^a-z]/g, '');
    if (word.length === 0) return;

    // Count vowel groups
    const vowelGroups = word.match(/[aeiouy]+/g) || [];
    let syllables = vowelGroups.length;

    // Adjust for silent 'e'
    if (word.endsWith('e') && syllables > 1) {
      syllables--;
    }

    // Ensure at least 1 syllable
    totalSyllables += Math.max(1, syllables);
  });

  return totalSyllables;
}

/**
 * Get word count from text
 */
export function getWordCount(text: string): number {
  return text.split(/\s+/).filter(w => w.length > 0).length;
}

/**
 * Generate recommendations based on analysis
 */
export function generateRecommendations(
  seoScore: DescriptionSEOScore
): TranslatableMessage[] {
  const recommendations: TranslatableMessage[] = [];
  const { breakdown } = seoScore;

  // Length recommendations
  if (breakdown.length.score < 15) {
    recommendations.push({ key: 'recommendations.improveLength' });
  }

  // Timestamps recommendations
  if (breakdown.timestamps.score === 0) {
    recommendations.push({ key: 'recommendations.addTimestamps' });
  }

  // Hashtags recommendations
  if (breakdown.hashtags.score === 0) {
    recommendations.push({ key: 'recommendations.addHashtags' });
  }

  // CTA recommendations
  if (breakdown.cta.score < 10) {
    recommendations.push({ key: 'recommendations.addCTA' });
  }

  // Links recommendations
  if (breakdown.links.score < 5) {
    recommendations.push({ key: 'recommendations.addLinks' });
  }

  // Keywords recommendations
  if (breakdown.keywords.score < 10) {
    recommendations.push({ key: 'recommendations.addKeywords' });
  }

  return recommendations;
}

/**
 * Generate channel-wide description analysis
 */
export function generateChannelAnalysis(
  videos: VideoForDescriptionAnalysis[],
  channelTitle: string,
  channelThumbnail: string
): ChannelDescriptionAnalysis {
  if (videos.length === 0) {
    return getEmptyChannelAnalysis(channelTitle, channelThumbnail);
  }

  const avgViews = videos.reduce((sum, v) => sum + v.viewCount, 0) / videos.length;

  // Analyze each description
  const analysisResults = videos.map(video => ({
    ...video,
    seoScore: analyzeDescription(video.description, video.viewCount),
    wordCount: getWordCount(video.description),
  }));

  // Calculate averages
  const avgSEOScore = Math.round(
    analysisResults.reduce((sum, v) => sum + v.seoScore.overall, 0) / videos.length
  );
  const avgDescriptionLength = Math.round(
    analysisResults.reduce((sum, v) => sum + v.description.length, 0) / videos.length
  );
  const avgWordCount = Math.round(
    analysisResults.reduce((sum, v) => sum + v.wordCount, 0) / videos.length
  );

  // Pattern statistics
  const descriptionsWithLinks = analyzePatternStats(
    analysisResults,
    avgViews,
    (v) => LINK_PATTERNS.youtube.some(p => p.test(v.description)) ||
           LINK_PATTERNS.social.some(p => p.test(v.description)) ||
           LINK_PATTERNS.website.some(p => p.test(v.description))
  );

  const descriptionsWithTimestamps = analyzePatternStats(
    analysisResults,
    avgViews,
    (v) => TIMESTAMP_PATTERN.test(v.description)
  );

  const descriptionsWithHashtags = analyzePatternStats(
    analysisResults,
    avgViews,
    (v) => HASHTAG_PATTERN.test(v.description)
  );

  const descriptionsWithCTA = analyzePatternStats(
    analysisResults,
    avgViews,
    (v) => Object.values(CTA_PATTERNS).some(patterns =>
      patterns.some(p => p.test(v.description))
    )
  );

  // Top/worst performing
  const sortedByScore = [...analysisResults].sort(
    (a, b) => b.seoScore.overall - a.seoScore.overall
  );

  const topPerformingDescriptions: TopDescription[] = sortedByScore
    .slice(0, 5)
    .map(v => ({
      videoId: v.videoId,
      title: v.title,
      thumbnailUrl: v.thumbnailUrl,
      viewCount: v.viewCount,
      seoScore: v.seoScore.overall,
      description: v.description.slice(0, 300),
      wordCount: v.wordCount,
    }));

  const worstPerformingDescriptions: TopDescription[] = sortedByScore
    .slice(-5)
    .reverse()
    .map(v => ({
      videoId: v.videoId,
      title: v.title,
      thumbnailUrl: v.thumbnailUrl,
      viewCount: v.viewCount,
      seoScore: v.seoScore.overall,
      description: v.description.slice(0, 300),
      wordCount: v.wordCount,
    }));

  // Common keywords
  const allKeywords: Record<string, { count: number; totalViews: number }> = {};
  analysisResults.forEach(video => {
    const keywords = extractKeywords(video.description, 10);
    keywords.forEach(kw => {
      if (!allKeywords[kw.word]) {
        allKeywords[kw.word] = { count: 0, totalViews: 0 };
      }
      allKeywords[kw.word].count++;
      allKeywords[kw.word].totalViews += video.viewCount;
    });
  });

  const commonKeywords: KeywordFrequency[] = Object.entries(allKeywords)
    .map(([keyword, stats]) => ({
      keyword,
      count: stats.count,
      avgViews: Math.round(stats.totalViews / stats.count),
      percentage: Math.round((stats.count / videos.length) * 100),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 20);

  // CTA patterns
  const ctaPatterns = analyzeCTAPatterns(analysisResults);

  // Link patterns
  const linkPatterns = analyzeLinkPatterns(analysisResults);

  // Generate templates
  const descriptionTemplates = generateDescriptionTemplates(analysisResults);

  // Generate recommendations
  const recommendations: TranslatableMessage[] = [];

  if (avgSEOScore < 50) {
    recommendations.push({ key: 'channel.lowAvgScore' });
  }

  if (descriptionsWithTimestamps.percentage < 30) {
    recommendations.push({
      key: 'channel.lowTimestampsUsage',
      params: { percent: descriptionsWithTimestamps.percentage }
    });
  }

  if (descriptionsWithCTA.percentage < 50) {
    recommendations.push({
      key: 'channel.lowCTAUsage',
      params: { percent: descriptionsWithCTA.percentage }
    });
  }

  if (avgWordCount < 100) {
    recommendations.push({ key: 'channel.shortDescriptions' });
  }

  return {
    channelTitle,
    channelThumbnail,
    totalVideosAnalyzed: videos.length,
    avgSEOScore,
    avgDescriptionLength,
    avgWordCount,
    descriptionsWithLinks,
    descriptionsWithTimestamps,
    descriptionsWithHashtags,
    descriptionsWithCTA,
    topPerformingDescriptions,
    worstPerformingDescriptions,
    commonKeywords,
    ctaPatterns,
    linkPatterns,
    descriptionTemplates,
    recommendations,
  };
}

function analyzePatternStats<T extends { viewCount: number }>(
  videos: T[],
  avgViews: number,
  predicate: (v: T) => boolean
): PatternStats {
  const matching = videos.filter(predicate);
  const count = matching.length;
  const percentage = Math.round((count / videos.length) * 100);
  const matchingAvgViews = matching.length > 0
    ? matching.reduce((sum, v) => sum + v.viewCount, 0) / matching.length
    : 0;
  const performanceMultiplier = avgViews > 0
    ? Math.round((matchingAvgViews / avgViews) * 100) / 100
    : 1;

  return {
    count,
    percentage,
    avgViews: Math.round(matchingAvgViews),
    performanceMultiplier,
  };
}

function analyzeCTAPatterns(
  videos: Array<VideoForDescriptionAnalysis & { seoScore: DescriptionSEOScore }>
): CTAPattern[] {
  const ctaStats: Record<string, { count: number; totalViews: number; phrases: string[] }> = {};

  const ctaTypes = Object.keys(CTA_PATTERNS) as Array<keyof typeof CTA_PATTERNS>;

  videos.forEach(video => {
    ctaTypes.forEach(type => {
      CTA_PATTERNS[type].forEach(pattern => {
        const match = video.description.match(pattern);
        if (match) {
          if (!ctaStats[type]) {
            ctaStats[type] = { count: 0, totalViews: 0, phrases: [] };
          }
          ctaStats[type].count++;
          ctaStats[type].totalViews += video.viewCount;
          if (match[0] && !ctaStats[type].phrases.includes(match[0])) {
            ctaStats[type].phrases.push(match[0]);
          }
        }
      });
    });
  });

  return Object.entries(ctaStats)
    .map(([type, stats]) => ({
      type: type as CTAPattern['type'],
      phrase: stats.phrases[0] || type,
      count: stats.count,
      avgViews: Math.round(stats.totalViews / stats.count),
    }))
    .sort((a, b) => b.count - a.count);
}

function analyzeLinkPatterns(
  videos: Array<VideoForDescriptionAnalysis>
): LinkPattern[] {
  const linkStats: Record<string, number> = {};
  const totalVideos = videos.length;

  const linkTypes = Object.keys(LINK_PATTERNS) as Array<keyof typeof LINK_PATTERNS>;

  videos.forEach(video => {
    linkTypes.forEach(type => {
      if (LINK_PATTERNS[type].some(p => p.test(video.description))) {
        linkStats[type] = (linkStats[type] || 0) + 1;
      }
    });
  });

  return Object.entries(linkStats)
    .map(([type, count]) => ({
      type: type as LinkPattern['type'],
      count,
      percentage: Math.round((count / totalVideos) * 100),
    }))
    .sort((a, b) => b.count - a.count);
}

function generateDescriptionTemplates(
  videos: Array<VideoForDescriptionAnalysis & { seoScore: DescriptionSEOScore; wordCount: number }>
): DescriptionTemplate[] {
  // Group by structure (presence of timestamps, links, CTAs)
  const templateGroups: Record<string, {
    videos: typeof videos;
    structure: string[];
  }> = {};

  videos.forEach(video => {
    const structure: string[] = [];

    if (TIMESTAMP_PATTERN.test(video.description)) {
      structure.push('timestamps');
    }
    if (HASHTAG_PATTERN.test(video.description)) {
      structure.push('hashtags');
    }
    if (LINK_PATTERNS.youtube.some(p => p.test(video.description)) ||
        LINK_PATTERNS.social.some(p => p.test(video.description))) {
      structure.push('links');
    }
    if (Object.values(CTA_PATTERNS).some(patterns =>
      patterns.some(p => p.test(video.description)))) {
      structure.push('cta');
    }

    const key = structure.sort().join('-') || 'basic';
    if (!templateGroups[key]) {
      templateGroups[key] = { videos: [], structure };
    }
    templateGroups[key].videos.push(video);
  });

  return Object.entries(templateGroups)
    .filter(([, group]) => group.videos.length >= 3)
    .map(([id, group]) => ({
      id,
      structure: group.structure.length > 0 ? group.structure : ['basic'],
      examples: group.videos
        .slice(0, 3)
        .map(v => v.description.slice(0, 200)),
      avgViews: Math.round(
        group.videos.reduce((sum, v) => sum + v.viewCount, 0) / group.videos.length
      ),
      count: group.videos.length,
      confidence: group.videos.length >= 10
        ? 'high' as const
        : group.videos.length >= 5
          ? 'medium' as const
          : 'low' as const,
    }))
    .sort((a, b) => b.avgViews - a.avgViews);
}

function getEmptyChannelAnalysis(
  channelTitle: string,
  channelThumbnail: string
): ChannelDescriptionAnalysis {
  return {
    channelTitle,
    channelThumbnail,
    totalVideosAnalyzed: 0,
    avgSEOScore: 0,
    avgDescriptionLength: 0,
    avgWordCount: 0,
    descriptionsWithLinks: { count: 0, percentage: 0, avgViews: 0, performanceMultiplier: 1 },
    descriptionsWithTimestamps: { count: 0, percentage: 0, avgViews: 0, performanceMultiplier: 1 },
    descriptionsWithHashtags: { count: 0, percentage: 0, avgViews: 0, performanceMultiplier: 1 },
    descriptionsWithCTA: { count: 0, percentage: 0, avgViews: 0, performanceMultiplier: 1 },
    topPerformingDescriptions: [],
    worstPerformingDescriptions: [],
    commonKeywords: [],
    ctaPatterns: [],
    linkPatterns: [],
    descriptionTemplates: [],
    recommendations: [],
  };
}

/**
 * Detect if description has timestamps
 */
export function hasTimestamps(description: string): boolean {
  // TIMESTAMP_PATTERN is global: RegExp#test would keep lastIndex between
  // calls and return false on the next call with the same input.
  return description.match(TIMESTAMP_PATTERN) !== null;
}

/**
 * Extract hashtags from description
 */
export function extractHashtags(description: string): string[] {
  return description.match(HASHTAG_PATTERN) || [];
}

/**
 * Detect CTAs in description
 */
export function detectCTAs(description: string): string[] {
  const detectedCTAs: string[] = [];

  (Object.keys(CTA_PATTERNS) as Array<keyof typeof CTA_PATTERNS>).forEach(type => {
    if (CTA_PATTERNS[type].some(p => p.test(description))) {
      detectedCTAs.push(type);
    }
  });

  return detectedCTAs;
}

/**
 * Detect links in description
 */
export function detectLinks(description: string): string[] {
  const detectedLinks: string[] = [];

  (Object.keys(LINK_PATTERNS) as Array<keyof typeof LINK_PATTERNS>).forEach(type => {
    if (LINK_PATTERNS[type].some(p => p.test(description))) {
      detectedLinks.push(type);
    }
  });

  return detectedLinks;
}

import { describe, expect, it } from 'vitest';
import {
  analyzeDescription,
  calculateReadability,
  detectCTAs,
  detectLinks,
  extractHashtags,
  extractKeywords,
  generateChannelAnalysis,
  generateRecommendations,
  getWordCount,
  hasTimestamps,
} from '@/lib/descriptionAnalyzer';

const filler = Array.from({ length: 220 }, (_, i) => `term${i}`).join(' ');
const richDescription = [
  'Learn video editing with Premiere. Video editing tips for beginners. Editing workflow explained.',
  '0:00 Intro',
  '1:30 Cutting clips',
  '10:45 Color grading',
  filler,
  'Watch more: https://youtube.com/@creator',
  'Follow me: https://instagram.com/creator',
  'Subscribe for more, hit like and leave a comment!',
  '#editing #premiere #tutorial',
].join('\n');

describe('small helpers', () => {
  it('counts words ignoring extra whitespace', () => {
    expect(getWordCount('  hello   world \n again ')).toBe(3);
    expect(getWordCount('')).toBe(0);
  });

  it('extracts hashtags including accented characters', () => {
    expect(extractHashtags('Great #gaming video #Español #café')).toEqual(['#gaming', '#Español', '#café']);
    expect(extractHashtags('no tags here')).toEqual([]);
  });

  it('detects timestamps consistently across repeated calls', () => {
    const text = 'Chapters: 1:23:45 Outro';
    expect(hasTimestamps(text)).toBe(true);
    // Regression: the shared global regex used to keep lastIndex between calls.
    expect(hasTimestamps(text)).toBe(true);
    expect(hasTimestamps('No chapters in this one')).toBe(false);
  });

  it('detects CTAs in English and Spanish', () => {
    expect(detectCTAs('Subscribe and leave a comment, share this with friends')).toEqual([
      'subscribe',
      'comment',
      'share',
    ]);
    expect(detectCTAs('Suscríbete y dale like, comenta')).toEqual(['subscribe', 'like', 'comment']);
    expect(detectCTAs('Just a plain description')).toEqual([]);
  });

  it('classifies links', () => {
    expect(detectLinks('https://instagram.com/x https://amzn.to/y https://mysite.dev')).toEqual([
      'social',
      'affiliate',
      'website',
    ]);
    expect(detectLinks('https://youtu.be/abc')).toEqual(['youtube']);
    expect(detectLinks('no links')).toEqual([]);
  });
});

describe('extractKeywords', () => {
  it('ranks non-stopwords by frequency and drops numbers/short words', () => {
    const keywords = extractKeywords('The editing guide: editing tips, editing tricks and tips. 2024 is a year');
    expect(keywords[0]).toMatchObject({ word: 'editing', count: 3 });
    expect(keywords[1]).toMatchObject({ word: 'tips', count: 2 });
    const words = keywords.map((k) => k.word);
    expect(words).not.toContain('the');
    expect(words).not.toContain('and');
    expect(words).not.toContain('2024');
    for (const k of keywords) {
      expect(k.relevance).toBeGreaterThan(0);
      expect(k.relevance).toBeLessThanOrEqual(1);
    }
  });

  it('filters Spanish stopwords and respects the limit', () => {
    const words = extractKeywords('el video de la semana con los mejores trucos para editar', 3).map((k) => k.word);
    expect(words).toHaveLength(3);
    expect(words).not.toContain('los');
    expect(words).not.toContain('para');
  });
});

describe('calculateReadability', () => {
  it('scores simple text as easy and clamps to 100', () => {
    expect(calculateReadability('The cat sat. The dog ran.')).toEqual({
      fleschKincaid: 100,
      gradeLevel: '5th grade',
      readingTime: '1 min',
      sentenceCount: 2,
      avgWordsPerSentence: 3,
      difficulty: 'easy',
    });
  });

  it('scores dense polysyllabic text as hard', () => {
    const r = calculateReadability(
      'Comprehensive internationalization considerations necessitate extraordinarily sophisticated organizational methodologies',
    );
    expect(r.difficulty).toBe('hard');
    expect(r.fleschKincaid).toBe(0);
  });

  it('estimates reading time at 200 words per minute', () => {
    expect(calculateReadability('word '.repeat(450)).readingTime).toBe('3 mins');
  });
});

describe('generateChannelAnalysis', () => {
  const video = (videoId: string, description: string, viewCount: number) => ({
    videoId,
    title: `Video ${videoId}`,
    description,
    viewCount,
    likeCount: 0,
    commentCount: 0,
    publishedAt: '2024-01-01T00:00:00Z',
    thumbnailUrl: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
  });

  it('counts every description that uses timestamps and hashtags', () => {
    // Regression: the global regexes were shared across videos, so every
    // second matching description was skipped.
    const videos = ['a', 'b', 'c', 'd'].map((id) => video(id, '0:00 Intro #tips', 100));
    const r = generateChannelAnalysis(videos, 'Chan', 'thumb');
    expect(r.totalVideosAnalyzed).toBe(4);
    expect(r.descriptionsWithTimestamps).toMatchObject({ count: 4, percentage: 100 });
    expect(r.descriptionsWithHashtags).toMatchObject({ count: 4, percentage: 100 });
  });

  it('ranks descriptions by SEO score and recommends improvements', () => {
    const r = generateChannelAnalysis(
      [video('rich', richDescription, 5000), video('bare', 'Short text', 100)],
      'Chan',
      'thumb',
    );
    expect(r.topPerformingDescriptions[0].videoId).toBe('rich');
    expect(r.worstPerformingDescriptions[0].videoId).toBe('bare');
    expect(r.descriptionsWithCTA).toMatchObject({ count: 1, percentage: 50, avgViews: 5000 });
    expect(r.avgSEOScore).toBe(53); // (88 + 17) / 2
    expect(r.recommendations).toEqual([]);

    const weak = generateChannelAnalysis([video('x', 'Short text', 10), video('y', 'Tiny', 10)], 'Chan', 'thumb');
    expect(weak.recommendations.map((rec) => rec.key)).toEqual(
      expect.arrayContaining([
        'channel.lowAvgScore',
        'channel.lowTimestampsUsage',
        'channel.lowCTAUsage',
        'channel.shortDescriptions',
      ]),
    );
  });

  it('returns an empty analysis without videos', () => {
    expect(generateChannelAnalysis([], 'Chan', 'thumb')).toMatchObject({
      channelTitle: 'Chan',
      totalVideosAnalyzed: 0,
      recommendations: [],
    });
  });
});

describe('analyzeDescription', () => {
  it('gives an empty description the minimum score and every recommendation', () => {
    const score = analyzeDescription('');
    expect(score.overall).toBe(5);
    expect(score.breakdown.keywords.feedback).toEqual({ key: 'keywordsFeedback.empty' });
    expect(generateRecommendations(score).map((r) => r.key)).toEqual([
      'recommendations.improveLength',
      'recommendations.addTimestamps',
      'recommendations.addHashtags',
      'recommendations.addCTA',
      'recommendations.addLinks',
      'recommendations.addKeywords',
    ]);
  });

  it('scores a well-structured description highly', () => {
    const score = analyzeDescription(richDescription);
    expect(score.breakdown.length).toMatchObject({ score: 20, feedback: { key: 'lengthFeedback.optimal' } });
    expect(score.breakdown.keywords.score).toBe(20);
    expect(score.breakdown.links).toMatchObject({ score: 10, feedback: { key: 'linksFeedback.complete' } });
    expect(score.breakdown.hashtags).toMatchObject({ score: 10, feedback: { key: 'hashtagsFeedback.optimal' } });
    expect(score.breakdown.timestamps).toMatchObject({ score: 15, feedback: { key: 'timestampsFeedback.chapters' } });
    expect(score.breakdown.cta).toMatchObject({ score: 13, feedback: { key: 'ctaFeedback.partial' } });
    expect(score.overall).toBe(88);
    expect(generateRecommendations(score)).toEqual([]);
  });

  it('keeps each component within its max score', () => {
    const score = analyzeDescription(`${'#tag '.repeat(20)} https://a.com https://bit.ly/x subscribe like comment share link below`);
    for (const part of Object.values(score.breakdown)) {
      expect(part.score).toBeGreaterThanOrEqual(0);
      expect(part.score).toBeLessThanOrEqual(part.maxScore);
    }
    expect(score.breakdown.hashtags.feedback).toEqual({ key: 'hashtagsFeedback.excessive' });
  });
});

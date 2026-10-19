import { describe, expect, it } from 'vitest';
import { analyzeComments, type YouTubeComment } from '@/lib/comments';
import { analyzeCommentsEnhanced } from '@/lib/comments-enhanced';
import { detectSpam } from '@/lib/spam-detection';
import { detectLanguages } from '@/lib/language-detection';
import { detectTopics, extractCommonQuestions } from '@/lib/topic-modeling';

let seq = 0;
function comment(text: string, overrides: Partial<YouTubeComment> & { videoId?: string; videoTitle?: string } = {}) {
  seq += 1;
  return {
    id: `c${seq}`,
    text,
    authorDisplayName: `user${seq}`,
    authorProfileImageUrl: 'https://yt3.ggpht.com/avatar.jpg',
    likeCount: 0,
    replyCount: 0,
    publishedAt: '2024-03-10T12:00:00Z',
    ...overrides,
  };
}

describe('analyzeComments (sentiment)', () => {
  const positive = comment('I love this, amazing work', { likeCount: 2 });
  const negative = comment('This is terrible and awful', { likeCount: 10, replyCount: 5 });
  const neutral = comment('The video is about cars');

  it('classifies each comment and aggregates the breakdown', () => {
    const r = analyzeComments([positive, negative, neutral]);
    expect(r.totalComments).toBe(3);
    expect(r.sentimentBreakdown).toEqual({ positive: 1, neutral: 1, negative: 1 });
    expect(r.sentimentPercentages).toEqual({ positive: 33, neutral: 33, negative: 33 });
    expect(r.topPositiveComments.map((c) => c.comment.id)).toEqual([positive.id]);
    expect(r.topPositiveComments[0].positiveWords).toEqual(expect.arrayContaining(['love', 'amazing']));
    expect(r.topNegativeComments.map((c) => c.comment.id)).toEqual([negative.id]);
    expect(r.mostEngagedComments[0].comment.id).toBe(negative.id);
  });

  it('computes engagement metrics and tags keywords with sentiment', () => {
    const r = analyzeComments([positive, negative, neutral]);
    expect(r.engagementMetrics).toEqual({
      totalLikes: 12,
      totalReplies: 5,
      avgLikesPerComment: 4,
      avgRepliesPerComment: 1.7,
    });
    const byWord = Object.fromEntries(r.topKeywords.map((k) => [k.word, k.sentiment]));
    expect(byWord.love).toBe('positive');
    expect(byWord.terrible).toBe('negative');
    expect(byWord.cars).toBe('neutral');
    // stop words and words <= 3 chars are dropped
    expect(byWord).not.toHaveProperty('this');
    expect(byWord).not.toHaveProperty('the');
  });

  it('derives the overall sentiment from the average comparative score', () => {
    expect(analyzeComments([positive, comment('Great, wonderful, brilliant!')]).overallSentiment).toBe('positive');
    expect(analyzeComments([negative, comment('Horrible, bad and boring')]).overallSentiment).toBe('negative');
  });

  it('returns a neutral empty result', () => {
    const r = analyzeComments([]);
    expect(r.totalComments).toBe(0);
    expect(r.overallSentiment).toBe('neutral');
    expect(r.topKeywords).toEqual([]);
  });
});

describe('analyzeCommentsEnhanced', () => {
  it('adds per-video breakdown and top fans in channel mode', () => {
    const fan = { authorDisplayName: 'superfan', authorChannelId: 'UCfan' };
    const r = analyzeCommentsEnhanced(
      [
        comment('Love every upload, amazing!', { ...fan, likeCount: 3, videoId: 'v1', videoTitle: 'First' }),
        comment('Another great one, thanks', { ...fan, likeCount: 1, videoId: 'v2', videoTitle: 'Second' }),
        comment('Not my thing', { videoId: 'v1', videoTitle: 'First' }),
      ],
      { mode: 'channel' },
    );
    expect(r.mode).toBe('channel');
    expect(r.videoBreakdown).toEqual([
      { videoId: 'v1', videoTitle: 'First', commentCount: 2 },
      { videoId: 'v2', videoTitle: 'Second', commentCount: 1 },
    ]);
    expect(r.engagementMetrics.engagementRate).toBe(1.33);
    expect(r.topFans[0]).toMatchObject({ authorDisplayName: 'superfan', commentCount: 2, totalLikes: 4 });
    // Advanced sections are only computed on demand.
    expect(r.spamAnalysis).toBeUndefined();
  });

  it('computes the advanced sections when requested', () => {
    const texts = [
      'How do I start a channel? I really want to learn this year.',
      'What is the best camera for beginners? Asking for a friend here.',
      'Check out my channel for more videos like this one!',
      'Great explanation of lighting setups and camera angles today.',
      'The audio quality in this tutorial is excellent and very clear.',
      'I watched the full tutorial twice and learned so much from it.',
    ];
    const r = analyzeCommentsEnhanced(texts.map((t) => comment(t)), { mode: 'video', includeAdvanced: true });
    expect(r.videoBreakdown).toBeUndefined();
    expect(r.spamAnalysis?.spamByType.promotional).toBe(1);
    expect(r.languages?.primaryLanguage.code).toBe('eng');
    expect(r.questions?.length).toBeGreaterThanOrEqual(2);
    expect(r.actionItems).toBeDefined();
  });

  it('returns an empty result without comments', () => {
    expect(analyzeCommentsEnhanced([], { mode: 'video' })).toMatchObject({ totalComments: 0, topFans: [] });
  });
});

describe('detectSpam', () => {
  it('scores promotional, duplicate, link, bot and emoji spam', () => {
    const promo = comment('Check out my channel for more!');
    const first = comment('First!');
    const dupA = comment('This is a really great explanation');
    const dupB = comment('this is a  really great explanation ');
    const links = comment('Visit https://a.example and https://b.example now');
    const emojis = comment('🔥🔥🔥🔥');
    const normal = comment('The part about color grading helped me a lot, thanks.');

    const r = detectSpam([promo, first, dupA, dupB, links, emojis, normal]);

    expect(r.spamByType).toEqual({
      promotional: 1,
      duplicate: 1,
      linkSpam: 1,
      emojiSpam: 1,
      lowQuality: 0,
      botLike: 1,
    });
    // Only score >= 30 or duplicates count as spam.
    expect(r.topSpamComments.map((c) => c.id)).toEqual([promo.id, dupB.id, links.id]);
    expect(r.topSpamComments[0]).toMatchObject({ spamScore: 40, reasons: ['Promotional content'] });
    expect(r.topSpamComments[1].reasons).toContain('Duplicate comment');
    expect(r.totalSpamDetected).toBe(3);
    expect(r.spamPercentage).toBe(43);
    expect(r.cleanCommentPercentage).toBe(57);
  });

  it('adds a small penalty for default avatars', () => {
    const r = detectSpam([comment('sub4sub anyone', { authorProfileImageUrl: 'https://x/default.jpg' })]);
    expect(r.topSpamComments[0]).toMatchObject({ spamScore: 45 });
    expect(r.topSpamComments[0].reasons).toEqual(['Promotional content', 'Default avatar']);
  });

  it('is 100% clean for no comments', () => {
    expect(detectSpam([])).toMatchObject({ totalSpamDetected: 0, cleanCommentPercentage: 100 });
  });
});

describe('detectLanguages', () => {
  it('finds the primary language and ignores very short texts', () => {
    const r = detectLanguages([
      'Me encanta este video, la explicación es muy clara y fácil de entender para todos.',
      'Muchas gracias por compartir tu conocimiento, sigue haciendo contenido así de bueno.',
      'This was a really helpful tutorial and I learned a lot about editing videos today, thank you for explaining everything so clearly.',
      'lol',
    ]);
    expect(r.primaryLanguage).toMatchObject({ code: 'spa', name: 'Spanish', count: 2, percentage: 50 });
    expect(r.allLanguages.map((l) => l.code)).toEqual(['spa', 'eng']);
    expect(r.multilingualScore).toBe(40);
    expect(r.regionHints).toEqual(['Spain', 'Mexico', 'United States', 'United Kingdom']);
  });

  it('returns unknown for empty or too-short input', () => {
    expect(detectLanguages([]).primaryLanguage.code).toBe('und');
    expect(detectLanguages(['ok', 'nice']).primaryLanguage).toMatchObject({ code: 'und', count: 2, percentage: 100 });
  });
});

describe('topic modeling helpers', () => {
  it('extracts and de-duplicates common questions', () => {
    expect(
      extractCommonQuestions([
        'How do I start a channel? great video',
        'What is the best camera? thanks',
        'How do I start a channel?',
        'No questions here.',
      ]),
    ).toEqual(['How do I start a channel?', 'What is the best camera?']);
  });

  it('needs at least five comments to detect topics', () => {
    expect(detectTopics(['a', 'b', 'c', 'd'])).toEqual([]);
  });

  it('returns well-formed topics', () => {
    const texts = Array.from({ length: 12 }, (_, i) =>
      i % 2 === 0
        ? 'The camera lens and lighting setup look fantastic in this shot.'
        : 'The music soundtrack and audio mixing are really well balanced.',
    );
    const topics = detectTopics(texts, { numTopics: 2, numTerms: 3 });
    expect(topics.length).toBeLessThanOrEqual(2);
    topics.forEach((t, i) => {
      expect(t.id).toBe(i + 1);
      expect(t.keywords.length).toBeLessThanOrEqual(3);
      expect(t.percentage).toBe(50);
      expect(t.name.length).toBeGreaterThan(0);
    });
  });
});

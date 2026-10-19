import { describe, expect, it } from 'vitest';
import { generateExtendedTitleAnalysis, generateTemplates, scoreTitle } from '@/lib/titleGenerator';

const v = (title: string, viewCount: number) => ({ title, viewCount, videoId: title.slice(0, 11) });

describe('generateExtendedTitleAnalysis', () => {
  const videos = [
    v('The secret to growth', 4000),
    v('Secret tips revealed', 4000),
    v('Weekly update', 1000),
    v('Another weekly update', 1000),
  ];
  const analysis = generateExtendedTitleAnalysis(videos, 'Chan', 'thumb.jpg');

  it('summarizes the channel', () => {
    expect(analysis.totalVideosAnalyzed).toBe(4);
    expect(analysis.channelAverageViews).toBe(2500);
    expect(analysis.channelTitle).toBe('Chan');
    expect(analysis.topPerformingTitles[0]).toMatchObject({ viewCount: 4000 });
    expect(analysis.topPerformingTitles).toHaveLength(4);
  });

  it('finds power words that appear at least twice and their lift', () => {
    expect(analysis.powerWords).toEqual([
      { word: 'secret', count: 2, avgViews: 4000, performanceMultiplier: 1.6, category: 'curiosity' },
    ]);
    expect(analysis.recommendations).toContainEqual({
      key: 'powerWordPerforms',
      params: { word: 'secret', percent: 60 },
    });
  });

  it('buckets title lengths and picks the best bucket', () => {
    const shortBucket = analysis.lengthDistribution.find((b) => b.range === '0-30');
    expect(shortBucket).toMatchObject({ count: 4, percentage: 100, avgViews: 2500 });
    expect(analysis.optimalTitleLength).toEqual({ min: 0, max: 30 });
    expect(analysis.recommendations).toContainEqual({ key: 'titlesShort' });
    expect(analysis.recommendations).toContainEqual({ key: 'optimalLengthRange', params: { range: '0-30' } });
  });

  it('computes pattern stats with a performance multiplier', () => {
    const withNumbers = generateExtendedTitleAnalysis(
      [v('5 ways to edit', 3000), v('Editing basics', 1000)],
      'c',
      't',
    ).titlesWithNumbers;
    expect(withNumbers).toEqual({ count: 1, percentage: 50, avgViews: 3000, performanceMultiplier: 1.5 });
  });

  it('returns an empty analysis for no videos', () => {
    const empty = generateExtendedTitleAnalysis([], 'c', 't');
    expect(empty.totalVideosAnalyzed).toBe(0);
    expect(empty.optimalTitleLength).toEqual({ min: 40, max: 60 });
    expect(empty.titlesWithNumbers.performanceMultiplier).toBe(1);
  });
});

describe('generateTemplates', () => {
  it('extracts templates used at least three times', () => {
    const templates = generateTemplates([
      v('How to edit faster', 100),
      v('How to light a room', 200),
      v('How to record audio', 300),
      v('Vlog #12', 50),
    ]);
    expect(templates).toEqual([
      {
        id: 'how-to-[action]',
        template: 'How to [ACTION]',
        placeholders: ['ACTION'],
        examples: ['How to edit faster', 'How to light a room', 'How to record audio'],
        avgViews: 200,
        count: 3,
        confidence: 'low',
      },
    ]);
  });

  it('ignores patterns below the threshold', () => {
    expect(generateTemplates([v('How to a', 1), v('How to b', 1)])).toEqual([]);
  });
});

describe('scoreTitle', () => {
  const neutral = generateExtendedTitleAnalysis([], 'c', 't');

  it('penalizes very short titles and lists high-priority suggestions first', () => {
    const s = scoreTitle('Hi', neutral);
    expect(s.breakdown.length).toMatchObject({ score: 5, feedback: { key: 'tooShort' } });
    expect(s.breakdown.readability.score).toBe(20);
    expect(s.overall).toBe(45);
    expect(s.suggestions[0]).toMatchObject({ priority: 'high', message: { key: 'tooShortSuggestion' } });
  });

  it('rewards an optimal, specific, curiosity-driven title', () => {
    const s = scoreTitle('How to grow on YouTube in 2024 (step by step)', neutral);
    expect(s.breakdown.length.score).toBe(25);
    expect(s.breakdown.patterns.score).toBe(12);
    expect(s.matchingPatterns).toEqual(['usesBrackets']);
    expect(s.breakdown.readability.score).toBe(25);
    expect(s.breakdown.engagement).toMatchObject({ score: 17, feedback: { key: 'specificAndActionable' } });
    expect(s.overall).toBe(79);
  });

  it('penalizes ALL CAPS and excessive punctuation', () => {
    const s = scoreTitle('THIS IS THE BEST VIDEO EVER!!!', neutral);
    expect(s.breakdown.readability.score).toBe(10);
    expect(s.suggestions.map((x) => x.message.key)).toEqual(
      expect.arrayContaining(['avoidAllCaps', 'reducePunctuation']),
    );
  });

  it('flags titles that YouTube will truncate', () => {
    const s = scoreTitle('word '.repeat(25).trim(), neutral);
    expect(s.breakdown.length).toMatchObject({ score: 10, feedback: { key: 'tooLongTruncated' } });
  });

  it('never exceeds 100', () => {
    const s = scoreTitle('How to win: 10 tips in 5 minutes (secret guide) 🔥?', neutral);
    expect(s.overall).toBeLessThanOrEqual(100);
    for (const part of Object.values(s.breakdown)) {
      expect(part.score).toBeLessThanOrEqual(part.maxScore);
    }
  });
});

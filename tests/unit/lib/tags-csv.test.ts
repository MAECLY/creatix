import Papa from 'papaparse';
import { describe, expect, it } from 'vitest';
import { CSV_BOM, buildChannelTagsCsv, buildSingleVideoTagsCsv } from '@/lib/tags-csv';

const parse = (csv: string) => {
  expect(csv.startsWith(CSV_BOM)).toBe(true);
  return Papa.parse<string[]>(csv.slice(CSV_BOM.length), { skipEmptyLines: true }).data;
};

const malicious = ['=HYPERLINK("http://evil","x")', '+cmd|calc', '-2+3', '@SUM(1)', '\tTAB', '\rCR'];

describe('buildSingleVideoTagsCsv', () => {
  it.each(malicious)('neutralizes the formula-like tag %j', (tag) => {
    const [header, row] = parse(buildSingleVideoTagsCsv([tag]));
    expect(header).toEqual(['Tag']);
    expect(row).toEqual([`'${tag}`]);
  });

  it('keeps normal tags, quotes and commas intact', () => {
    const rows = parse(buildSingleVideoTagsCsv(['minecraft', 'say "hi", friend']));
    expect(rows.slice(1)).toEqual([['minecraft'], ['say "hi", friend']]);
  });
});

describe('buildChannelTagsCsv', () => {
  it('neutralizes formula-like tags and keeps the numbers', () => {
    const rows = parse(
      buildChannelTagsCsv(
        [
          { tag: '@SUM(1)', count: 3, avgViews: 100, percentage: 10 },
          { tag: 'plain', count: 1, avgViews: 5, percentage: 1 },
        ],
        [{ tag: '@SUM(1)', usageCount: 3, totalViews: 300, viewsPerUse: 100 }],
      ),
    );
    expect(rows).toEqual([
      ['Tag', 'Usage Count', 'Average Views', 'Views Per Use'],
      ["'@SUM(1)", '3', '100', '100'],
      ['plain', '1', '5', 'N/A'],
    ]);
  });
});

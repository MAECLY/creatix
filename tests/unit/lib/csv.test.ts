import Papa from 'papaparse';
import { describe, expect, it } from 'vitest';
import { toCsv } from '@/lib/csv';

describe('toCsv', () => {
  it.each(['=HYPERLINK("http://evil","x")', '+cmd|calc', '-2+3', '@SUM(A1:A2)', '\tTAB', '\rCR'])(
    'prefixes formula-like text %j with a single quote',
    (value) => {
      const [, row] = Papa.parse<string[]>(toCsv([{ value }]), { skipEmptyLines: true }).data;
      expect(row[0]).toBe(`'${value}`);
    },
  );

  it('leaves plain text and numbers untouched', () => {
    const csv = toCsv([{ title: 'Hello, "world"', views: -5, likes: 10 }]);
    const [, row] = Papa.parse<string[]>(csv, { skipEmptyLines: true }).data;
    expect(row).toEqual(['Hello, "world"', '-5', '10']);
  });
});

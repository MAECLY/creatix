import Papa from 'papaparse';
import { describe, expect, it } from 'vitest';
import { FORMULA_PREFIX, toCsv } from '@/lib/csv';

function firstRow(csv: string): string[] {
  const [, row] = Papa.parse<string[]>(csv, { skipEmptyLines: true }).data;
  return row;
}

describe('toCsv', () => {
  it.each(['=HYPERLINK("http://evil","x")', '+cmd|calc', '-2+3', '@SUM(A1:A2)', '\tTAB', '\rCR'])(
    'prefixes formula-like text %j with a single quote',
    (value) => {
      expect(firstRow(toCsv([{ value }]))[0]).toBe(`'${value}`);
    },
  );

  it.each(['=1+1\nx', '+1\n2', '-cmd\r\nrest', '@x\ny', '=HYPERLINK("http://evil")\n\nfoo'])(
    'escapes multiline formula-like text %j (regression: default regex missed it)',
    (value) => {
      expect(firstRow(toCsv([{ value }]))[0]).toBe(`'${value}`);
    },
  );

  it.each(['\tleading tab\nsecond line', '\rleading CR\nsecond line'])(
    'escapes multiline values with a leading tab / CR %j',
    (value) => {
      expect(toCsv([{ value }])).toContain(`'${value.charAt(0)}`);
      expect(firstRow(toCsv([{ value }]))[0].startsWith("'")).toBe(true);
    },
  );

  it('leaves plain text and numbers untouched', () => {
    const csv = toCsv([{ title: 'Hello, "world"', views: -5, likes: 10 }]);
    expect(firstRow(csv)).toEqual(['Hello, "world"', '-5', '10']);
  });

  it('does not escape when the dangerous character is not the first one', () => {
    const csv = toCsv([{ a: 'x=1+1', b: 'line\n=SUM(A1)', c: ' =trim' }]);
    expect(firstRow(csv)).toEqual(['x=1+1', 'line\n=SUM(A1)', ' =trim']);
  });

  it('leaves normal multiline text untouched', () => {
    expect(firstRow(toCsv([{ d: 'First line\nSecond line' }]))[0]).toBe('First line\nSecond line');
  });
});

describe('FORMULA_PREFIX', () => {
  it('only looks at the first character', () => {
    expect(FORMULA_PREFIX.test('=1+1\nx')).toBe(true);
    expect(FORMULA_PREFIX.test('a\n=1')).toBe(false);
    expect(FORMULA_PREFIX.test('')).toBe(false);
  });
});

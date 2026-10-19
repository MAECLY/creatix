import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Everything is free since the relaunch: no paid-tier badges or tier names
 * may come back in the UI (P7 QA found leftover "Pro+" badges on the
 * analyzer insight cards).
 */
const PAID_TIER_WORDING = /\bPro\+|Supporter\+|\bVIP\b|Ko-?fi/;

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(tsx?|json)$/.test(name) ? [path] : [];
  });
}

describe('no paid-tier wording', () => {
  const files = ['src/components', 'src/app', 'src/hooks', 'src/messages', 'src/types'].flatMap(sourceFiles);

  it('scans the UI sources', () => {
    expect(files.length).toBeGreaterThan(50);
  });

  it('no component, page, hook or message mentions a paid tier', () => {
    const offenders = files.flatMap((file) =>
      readFileSync(file, 'utf8')
        .split('\n')
        .map((line, i) => (PAID_TIER_WORDING.test(line) ? `${file}:${i + 1}: ${line.trim()}` : null))
        .filter((hit): hit is string => hit !== null),
    );
    expect(offenders).toEqual([]);
  });
});

import { describe, expect, it } from 'vitest';
import { safeRedirectPath } from '@/lib/safe-redirect';

describe('safeRedirectPath', () => {
  it.each(['/', '/tools/tags-extractor', '/compare?a=1&b=2', '/faq#limits', '/en/profile'])(
    'keeps the same-origin path %j',
    (path) => {
      expect(safeRedirectPath(path)).toBe(path);
    },
  );

  it.each([
    null,
    undefined,
    '',
    'https://evil.example',
    'http:/evil.example',
    'javascript:alert(1)',
    'evil.example/path',
    '//evil.example',
    '///evil.example',
    '/\\evil.example',
    '/path\\..\\..',
    '/\t/evil.example',
    '/\n/evil.example',
    ' /tools',
  ])('falls back for %j', (value) => {
    expect(safeRedirectPath(value)).toBe('/');
  });

  it('uses the given fallback', () => {
    expect(safeRedirectPath('https://evil.example', '/es')).toBe('/es');
  });
});

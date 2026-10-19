import { describe, expect, it } from 'vitest';
import { nextImageProxyUrl } from '@/lib/export-pdf/core/thumbnail-embed';

describe('nextImageProxyUrl', () => {
  const src = 'https://i.ytimg.com/vi/hleLlcHwQLM/hqdefault.jpg';

  it('only requests widths and the quality the default optimizer config accepts (no 400s)', () => {
    // The PDF export used w=320&q=80, which /_next/image rejects with 400.
    const url = new URL(nextImageProxyUrl(src, 320), 'http://localhost');
    expect(url.pathname).toBe('/_next/image');
    expect(url.searchParams.get('url')).toBe(src);
    expect(url.searchParams.get('w')).toBe('384');
    expect(url.searchParams.get('q')).toBe('75');
  });

  it('snaps to the smallest allowed width that is large enough', () => {
    expect(nextImageProxyUrl(src, 64)).toContain('&w=64&');
    expect(nextImageProxyUrl(src, 65)).toContain('&w=96&');
    expect(nextImageProxyUrl(src, 500)).toContain('&w=640&');
    expect(nextImageProxyUrl(src, 99999)).toContain('&w=3840&');
  });
});

import { describe, expect, it, vi } from 'vitest';
import {
  THUMBNAIL_RESOLUTIONS,
  checkThumbnailExists,
  extractVideoId,
  formatViewCount,
  getAvailableResolutions,
  getResolutionInfo,
  getThumbnailUrl,
  getThumbnailUrls,
  validateImageFile,
} from '@/lib/thumbnail';
import { CROPPING_CONTEXTS, SAFE_ZONE_PERCENTAGE, getSafeZoneDimensions } from '@/lib/croppingContexts';
import { getScoreBgClass, getScoreColorClass } from '@/lib/thumbnailAnalysis';

const ID = 'dQw4w9WgXcQ';

describe('extractVideoId', () => {
  it.each([
    [ID],
    [`  ${ID}  `],
    [`https://www.youtube.com/watch?v=${ID}`],
    [`https://www.youtube.com/watch?v=${ID}&t=42s`],
    [`https://youtu.be/${ID}`],
    [`https://youtu.be/${ID}?si=share`],
    [`https://www.youtube.com/embed/${ID}`],
    [`https://www.youtube.com/v/${ID}`],
    [`https://youtube.com/shorts/${ID}`],
    [`https://youtube.com/live/${ID}`],
  ])('extracts the id from %s', (input) => {
    expect(extractVideoId(input)).toBe(ID);
  });

  it.each([
    '',
    'short',
    'https://www.youtube.com/@creator',
    'https://vimeo.com/123456789',
    // `v` is not the first query param: not supported by the watch pattern.
    `https://www.youtube.com/watch?feature=share&v=${ID}`,
  ])('returns null for %j', (input) => {
    expect(extractVideoId(input)).toBeNull();
  });
});

describe('thumbnail URLs', () => {
  it('builds every resolution from img.youtube.com', () => {
    const urls = getThumbnailUrls(ID);
    expect(Object.keys(urls)).toEqual(THUMBNAIL_RESOLUTIONS.map((r) => r.key));
    expect(urls.maxresdefault).toBe(`https://img.youtube.com/vi/${ID}/maxresdefault.jpg`);
  });

  it('defaults to hqdefault for a single URL', () => {
    expect(getThumbnailUrl(ID)).toBe(`https://img.youtube.com/vi/${ID}/hqdefault.jpg`);
    expect(getThumbnailUrl(ID, 'default')).toBe(`https://img.youtube.com/vi/${ID}/default.jpg`);
  });

  it('exposes resolution metadata', () => {
    expect(getResolutionInfo('maxresdefault')).toMatchObject({ width: 1280, height: 720 });
    expect(getResolutionInfo('nope' as never)).toBeUndefined();
  });
});

describe('checkThumbnailExists / getAvailableResolutions', () => {
  it('treats non-OK responses and network errors as missing', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false })
      .mockRejectedValueOnce(new Error('offline'));
    vi.stubGlobal('fetch', fetchMock);

    await expect(checkThumbnailExists('https://img.youtube.com/a.jpg')).resolves.toBe(false);
    await expect(checkThumbnailExists('https://img.youtube.com/b.jpg')).resolves.toBe(false);
    expect(fetchMock).toHaveBeenCalledWith('https://img.youtube.com/a.jpg', { method: 'HEAD' });
  });

  it('treats tiny placeholder images (<1000 bytes) as missing', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, headers: new Headers({ 'content-length': '120' }) }),
    );
    await expect(checkThumbnailExists('https://img.youtube.com/c.jpg')).resolves.toBe(false);
  });

  it('only lists resolutions whose HEAD request succeeds', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => ({
        ok: !url.includes('maxresdefault'),
        headers: new Headers({ 'content-length': '5000' }),
      })),
    );
    const available = await getAvailableResolutions(ID);
    expect(available).not.toContain('maxresdefault');
    expect(available).toContain('hqdefault');
  });
});

describe('validateImageFile', () => {
  const file = (type: string, size: number) => ({ type, size }) as File;

  it.each(['image/jpeg', 'image/png', 'image/webp'])('accepts %s up to 5MB', (type) => {
    expect(validateImageFile(file(type, 5 * 1024 * 1024))).toEqual({ valid: true });
  });

  it('rejects unsupported formats', () => {
    expect(validateImageFile(file('image/gif', 10))).toEqual({ valid: false, error: 'invalidFormat' });
    expect(validateImageFile(file('application/pdf', 10))).toEqual({ valid: false, error: 'invalidFormat' });
  });

  it('rejects files over 5MB', () => {
    expect(validateImageFile(file('image/png', 5 * 1024 * 1024 + 1))).toEqual({
      valid: false,
      error: 'fileTooLarge',
    });
  });
});

describe('formatViewCount', () => {
  it.each([
    [0, '0'],
    [999, '999'],
    [1_000, '1.0K'],
    [12_345, '12.3K'],
    [1_500_000, '1.5M'],
    [2_000_000_000, '2.0B'],
  ])('formatViewCount(%i) = %s', (n, text) => {
    expect(formatViewCount(n)).toBe(text);
  });
});

describe('score color classes', () => {
  it.each([
    [95, 'text-green-500', 'bg-green-500'],
    [80, 'text-green-500', 'bg-green-500'],
    [79, 'text-yellow-500', 'bg-yellow-500'],
    [60, 'text-yellow-500', 'bg-yellow-500'],
    [40, 'text-orange-500', 'bg-orange-500'],
    [39, 'text-red-500', 'bg-red-500'],
  ])('score %i -> %s / %s', (score, text, bg) => {
    expect(getScoreColorClass(score)).toBe(text);
    expect(getScoreBgClass(score)).toBe(bg);
  });
});

describe('cropping contexts', () => {
  it('computes a centered safe zone', () => {
    expect(SAFE_ZONE_PERCENTAGE).toBe(0.8);
    expect(getSafeZoneDimensions(1280, 720)).toEqual({ width: 1024, height: 576, offsetX: 128, offsetY: 72 });
  });

  it('defines unique contexts with positive dimensions', () => {
    const ids = CROPPING_CONTEXTS.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const ctx of CROPPING_CONTEXTS) {
      expect(ctx.width).toBeGreaterThan(0);
      expect(ctx.height).toBeGreaterThan(0);
    }
  });
});

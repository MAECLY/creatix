import { beforeEach, describe, expect, it, vi } from 'vitest';

beforeEach(() => {
  vi.resetModules();
});

describe('resolveChannelIdByHandle', () => {
  it('calls search.list once and serves later lookups from the handle cache', async () => {
    const { resolveChannelIdByHandle } = await import('@/server/youtube/resolveHandle');
    const fetcher = vi.fn(async () => ({
      items: [{ snippet: { channelId: 'UC123', title: 'Chan', thumbnails: { default: { url: 'https://t/x.jpg' } } } }],
    }));

    await expect(resolveChannelIdByHandle('@MrBeast', fetcher)).resolves.toBe('UC123');
    await expect(resolveChannelIdByHandle('mrbeast', fetcher)).resolves.toBe('UC123');
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(fetcher).toHaveBeenCalledWith('search', expect.objectContaining({ q: '@MrBeast', type: 'channel' }));

    const { handleCache } = await import('@/server/data');
    // Only the handle -> id mapping is cached (no title or thumbnail).
    expect(await handleCache.get('MRBEAST')).toEqual({ handle: 'mrbeast', channelId: 'UC123', updatedAt: expect.any(String) });
  });

  it('throws the given message when nothing is found', async () => {
    const { resolveChannelIdByHandle } = await import('@/server/youtube/resolveHandle');
    await expect(resolveChannelIdByHandle('ghost', async () => ({ items: [] }), 'Canal no encontrado')).rejects.toThrow(
      'Canal no encontrado',
    );
  });

  it('still resolves when the cache fails', async () => {
    const { handleCache } = await import('@/server/data');
    vi.spyOn(handleCache, 'get').mockRejectedValue(new Error('down'));
    vi.spyOn(handleCache, 'set').mockRejectedValue(new Error('down'));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { resolveChannelIdByHandle } = await import('@/server/youtube/resolveHandle');

    await expect(
      resolveChannelIdByHandle('x', async () => ({ items: [{ snippet: { channelId: 'UC9' } }] })),
    ).resolves.toBe('UC9');
  });

  it('never caches handles that cannot be document ids', async () => {
    const { handleCache } = await import('@/server/data');
    const get = vi.spyOn(handleCache, 'get');
    const set = vi.spyOn(handleCache, 'set');
    const { resolveChannelIdByHandle } = await import('@/server/youtube/resolveHandle');

    await expect(
      resolveChannelIdByHandle('a/b', async () => ({ items: [{ snippet: { channelId: 'UC7' } }] })),
    ).resolves.toBe('UC7');
    expect(get).not.toHaveBeenCalled();
    expect(set).not.toHaveBeenCalled();
  });
});

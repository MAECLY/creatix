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

    const { handleCache } = await import('@/server/data/handleCache');
    expect(await handleCache.get('MRBEAST')).toMatchObject({ channelId: 'UC123', channelTitle: 'Chan' });
  });

  it('throws the given message when nothing is found', async () => {
    const { resolveChannelIdByHandle } = await import('@/server/youtube/resolveHandle');
    await expect(resolveChannelIdByHandle('ghost', async () => ({ items: [] }), 'Canal no encontrado')).rejects.toThrow(
      'Canal no encontrado',
    );
  });

  it('still resolves when the cache fails', async () => {
    const { handleCache } = await import('@/server/data/handleCache');
    vi.spyOn(handleCache, 'get').mockRejectedValue(new Error('down'));
    vi.spyOn(handleCache, 'set').mockRejectedValue(new Error('down'));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { resolveChannelIdByHandle } = await import('@/server/youtube/resolveHandle');

    await expect(
      resolveChannelIdByHandle('x', async () => ({ items: [{ snippet: { channelId: 'UC9' } }] })),
    ).resolves.toBe('UC9');
  });
});

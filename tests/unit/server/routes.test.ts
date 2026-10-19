import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { ANONYMOUS_DAILY_ANALYSIS_LIMIT, ANONYMOUS_DAILY_API_LIMIT } from '@/config/limits';

// The in-memory stores are module singletons: reload them for every test.
beforeEach(() => {
  vi.resetModules();
});

const request = (url: string, init?: { method?: string; body?: unknown; ip?: string }) =>
  new NextRequest(new URL(url, 'http://localhost'), {
    method: init?.method ?? 'GET',
    headers: {
      'content-type': 'application/json',
      // Vercel sets x-real-ip / x-vercel-forwarded-for; X-Forwarded-For is not trusted.
      ...(init?.ip ? { 'x-real-ip': init.ip } : {}),
    },
    body: init?.body === undefined ? undefined : JSON.stringify(init.body),
  });

// /api/history and /api/feedback: tests/unit/server/api-data-routes.test.ts

const VIDEO_ID = 'dQw4w9WgXcQ';
const VIDEO_URL = `https://www.youtube.com/watch?v=${VIDEO_ID}`;

// --- Fake YouTube Data API -------------------------------------------------

const channelItem = {
  id: 'UC1',
  snippet: { title: 'Chan', description: '', thumbnails: {}, publishedAt: '2020-01-01T00:00:00Z' },
  statistics: { subscriberCount: '10', videoCount: '1', viewCount: '100' },
  contentDetails: { relatedPlaylists: { uploads: 'UU1' } },
  topicDetails: { topicCategories: [] },
  brandingSettings: { channel: { keywords: 'gaming' } },
};

const youtubeOk: Record<string, unknown> = {
  search: { items: [{ snippet: { channelId: 'UC2', title: 'Other' } }] },
  channels: { items: [channelItem] },
  playlistItems: {
    items: [
      {
        contentDetails: { videoId: 'v1' },
        snippet: {
          title: 'Video',
          description: '',
          publishedAt: '2026-01-01T00:00:00Z',
          thumbnails: {},
          resourceId: { videoId: 'v1' },
        },
      },
    ],
  },
  videos: {
    items: [
      {
        id: 'v1',
        contentDetails: { duration: 'PT5M' },
        statistics: { viewCount: '100', likeCount: '5', commentCount: '1' },
        snippet: {
          title: 'Video',
          description: 'A description with #tags and https://example.com links.',
          tags: [],
          publishedAt: '2026-01-01T00:00:00Z',
          thumbnails: {},
          channelTitle: 'Chan',
          channelId: 'UC1',
          categoryId: '20',
        },
      },
    ],
  },
};

/** `fetch` stub: every YouTube endpoint succeeds, or every call fails with 403. */
function stubYouTube(mode: 'ok' | 'error') {
  const fetchMock = vi.fn(async (input: string | URL | Request) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url);
    const endpoint = url.pathname.split('/').pop() ?? '';
    if (mode === 'error') {
      return Response.json({ error: { message: 'quotaExceeded' } }, { status: 403 });
    }
    return Response.json(youtubeOk[endpoint] ?? { items: [] });
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

/** Reads a whole SSE response so the route finishes (and releases) first. */
async function readStream(res: Response): Promise<string> {
  return res.text();
}

describe('/api/youtube daily limit', () => {
  const analyze = async (body: unknown, ip: string) => {
    const { POST } = await import('@/app/api/youtube/route');
    return POST(request('/api/youtube', { method: 'POST', body, ip }));
  };
  const valid = { url: 'https://www.youtube.com/channel/UC1' };

  beforeEach(() => {
    vi.stubEnv('YOUTUBE_API_KEY', 'test-key');
  });

  it(`allows ${ANONYMOUS_DAILY_ANALYSIS_LIMIT} anonymous analyses per IP per day`, async () => {
    stubYouTube('ok');

    for (let i = 0; i < ANONYMOUS_DAILY_ANALYSIS_LIMIT; i++) {
      const res = await analyze(valid, '5.5.5.5');
      expect(res.headers.get('content-type')).toBe('text/event-stream');
      expect(await readStream(res)).toContain('"type":"complete"');
    }

    const limited = await analyze(valid, '5.5.5.5');
    expect(limited.status).toBe(429);
    expect(await limited.json()).toMatchObject({ error: 'limit_reached', limit: ANONYMOUS_DAILY_ANALYSIS_LIMIT });

    const other = await analyze(valid, '6.6.6.6');
    expect(other.status).toBe(200);
    await readStream(other);
  });

  it('rejects invalid input with 400 without using quota', async () => {
    const fetchMock = stubYouTube('ok');

    for (let i = 0; i < ANONYMOUS_DAILY_ANALYSIS_LIMIT + 2; i++) {
      const res = await analyze({ url: 'bad' }, '7.7.7.7');
      expect(res.status).toBe(400);
      expect(await res.json()).toMatchObject({ code: 'invalid_url', error: expect.stringMatching(/URL de canal invalida/) });
    }
    expect((await analyze({}, '7.7.7.7')).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();

    const res = await analyze(valid, '7.7.7.7');
    expect(res.status).toBe(200);
    expect(await readStream(res)).toContain('"type":"complete"');
  });

  it('gives the unit back when YouTube fails', async () => {
    stubYouTube('error');

    for (let i = 0; i < ANONYMOUS_DAILY_ANALYSIS_LIMIT + 2; i++) {
      const res = await analyze(valid, '8.8.4.4');
      expect(res.status).toBe(200);
      const body = await readStream(res);
      expect(body).toContain('"type":"error"');
      // A code the client localizes; the upstream message is only logged.
      expect(body).toContain('"code":"youtube_unavailable"');
    }

    stubYouTube('ok');
    const res = await analyze(valid, '8.8.4.4');
    expect(res.status).toBe(200);
    expect(await readStream(res)).toContain('"type":"complete"');
  });

  it('answers 500 without counting when the API key is missing', async () => {
    vi.stubEnv('YOUTUBE_API_KEY', '');
    for (let i = 0; i < ANONYMOUS_DAILY_ANALYSIS_LIMIT + 1; i++) {
      expect((await analyze(valid, '4.4.4.4')).status).toBe(500);
    }
  });
});

describe('quota-heavy JSON endpoints share a daily API limit', () => {
  beforeEach(() => {
    vi.stubEnv('YOUTUBE_API_KEY', 'test-key');
  });

  const callers = {
    'related-channels': async (ip: string) => {
      const { GET } = await import('@/app/api/youtube/related-channels/route');
      return GET(request('/api/youtube/related-channels?channelId=UC1', { ip }));
    },
    'comments-analysis': async (ip: string) => {
      const { POST } = await import('@/app/api/youtube/comments-analysis/route');
      return POST(request('/api/youtube/comments-analysis', { method: 'POST', body: { mode: 'videos', videoIds: ['v1'] }, ip }));
    },
    'channel/compare': async (ip: string) => {
      const { POST } = await import('@/app/api/youtube/channel/compare/route');
      return POST(request('/api/youtube/channel/compare', { method: 'POST', body: { url: 'https://www.youtube.com/@x' }, ip }));
    },
    channel: async (ip: string) => {
      const { GET } = await import('@/app/api/youtube/channel/route');
      return GET(request('/api/youtube/channel?url=https://www.youtube.com/@x', { ip }));
    },
    comments: async (ip: string) => {
      const { POST } = await import('@/app/api/youtube/comments/route');
      return POST(request('/api/youtube/comments', { method: 'POST', body: { videoIds: [VIDEO_ID] }, ip }));
    },
    'video-tags': async (ip: string) => {
      const { POST } = await import('@/app/api/youtube/video-tags/route');
      return POST(request('/api/youtube/video-tags', { method: 'POST', body: { url: VIDEO_URL }, ip }));
    },
    'video-description': async (ip: string) => {
      const { POST } = await import('@/app/api/youtube/video-description/route');
      return POST(request('/api/youtube/video-description', { method: 'POST', body: { url: VIDEO_URL }, ip }));
    },
    trending: async (ip: string) => {
      const { GET } = await import('@/app/api/youtube/trending/route');
      return GET(request('/api/youtube/trending?region=US&category=0&maxResults=24', { ip }));
    },
  };

  for (const [name, call] of Object.entries(callers)) {
    it(`${name}: allows ${ANONYMOUS_DAILY_API_LIMIT} anonymous requests per IP, then 429`, async () => {
      stubYouTube('ok');
      for (let i = 0; i < ANONYMOUS_DAILY_API_LIMIT; i++) {
        expect((await call('3.3.3.3')).status).toBe(200);
      }
      const limited = await call('3.3.3.3');
      expect(limited.status).toBe(429);
      expect(await limited.json()).toMatchObject({ error: 'limit_reached', limit: ANONYMOUS_DAILY_API_LIMIT });
      expect((await call('3.3.3.4')).status).toBe(200);
    });
  }

  it('the allowance is shared across endpoints', async () => {
    stubYouTube('ok');
    for (let i = 0; i < ANONYMOUS_DAILY_API_LIMIT; i++) {
      expect((await callers['related-channels']('2.2.2.2')).status).toBe(200);
    }
    expect((await callers['channel/compare']('2.2.2.2')).status).toBe(429);
  });

  it('failed requests do not use the allowance', async () => {
    stubYouTube('error');
    for (let i = 0; i < ANONYMOUS_DAILY_API_LIMIT + 2; i++) {
      const res = await callers['related-channels']('2.2.2.3');
      expect(res.status).toBe(502);
      // The upstream message ("quotaExceeded") is logged, never sent to the client.
      expect(await res.json()).toEqual({ error: 'YouTube request failed. Try again later.', code: 'youtube_unavailable' });
    }
    stubYouTube('ok');
    expect((await callers['related-channels']('2.2.2.3')).status).toBe(200);
  });
});

describe('YouTube JSON endpoints reject bad bodies with 400 and no quota', () => {
  beforeEach(() => {
    vi.stubEnv('YOUTUBE_API_KEY', 'test-key');
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  const rawPost = (path: string, body: string, ip = '9.9.9.9') =>
    new NextRequest(new URL(path, 'http://localhost'), {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-real-ip': ip },
      body,
    });

  type PostRoute = { POST: (r: NextRequest) => Promise<Response> };
  const postRoutes: Record<string, () => Promise<PostRoute>> = {
    '/api/youtube/channel': () => import('@/app/api/youtube/channel/route'),
    '/api/youtube/channel/compare': () => import('@/app/api/youtube/channel/compare/route'),
    '/api/youtube/comments-analysis': () => import('@/app/api/youtube/comments-analysis/route'),
    '/api/youtube/comments': () => import('@/app/api/youtube/comments/route'),
    '/api/youtube/video-tags': () => import('@/app/api/youtube/video-tags/route'),
    '/api/youtube/video-description': () => import('@/app/api/youtube/video-description/route'),
  };

  for (const [path, load] of Object.entries(postRoutes)) {
    it(`${path}: malformed JSON, null and wrong types answer 400 invalid_body`, async () => {
      const fetchMock = stubYouTube('ok');
      const { POST } = await load();
      for (const body of ['{bad', 'null', '[]', '42']) {
        const res = await POST(rawPost(path, body));
        expect(res.status, body).toBe(400);
        expect(await res.json()).toMatchObject({ code: 'invalid_body' });
      }
      const typed = await POST(rawPost(path, JSON.stringify({ url: 42, videoIds: 42, mode: 42 })));
      expect(typed.status).toBe(400);
      expect(fetchMock).not.toHaveBeenCalled();
    });
  }

  it('/api/youtube/comments ignores malformed ids and fetches at most 5 videos', async () => {
    const fetchMock = stubYouTube('ok');
    const { POST } = await import('@/app/api/youtube/comments/route');
    const bad = await POST(rawPost('/api/youtube/comments', JSON.stringify({ videoIds: ['x', 1, null] })));
    expect(bad.status).toBe(400);
    const ids = Array.from({ length: 8 }, (_, i) => `abcdefghij${i}`);
    expect((await POST(rawPost('/api/youtube/comments', JSON.stringify({ videoIds: ids })))).status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(5);
  });

  it('/api/youtube/trending validates region, category and maxResults locally', async () => {
    const fetchMock = stubYouTube('ok');
    const { GET } = await import('@/app/api/youtube/trending/route');
    for (const query of ['region=USA', 'region=u1', 'category=abc', 'category=1;2', 'maxResults=abc', 'maxResults=0', 'maxResults=51', 'maxResults=2.5']) {
      const res = await GET(request(`/api/youtube/trending?${query}`, { ip: '9.9.9.8' }));
      expect(res.status, query).toBe(400);
    }
    expect(fetchMock).not.toHaveBeenCalled();

    const ok = await GET(request('/api/youtube/trending?region=gb&category=0', { ip: '9.9.9.8' }));
    expect(ok.status).toBe(200);
    const upstream = new URL(String(fetchMock.mock.calls[0][0]));
    expect(upstream.searchParams.get('regionCode')).toBe('GB');
    expect(upstream.searchParams.get('maxResults')).toBe('12');
    expect(upstream.searchParams.has('videoCategoryId')).toBe(false);
  });

  it('upstream errors map to 502 youtube_unavailable without the YouTube message', async () => {
    stubYouTube('error');
    const { POST } = await import('@/app/api/youtube/video-tags/route');
    const res = await POST(rawPost('/api/youtube/video-tags', JSON.stringify({ url: VIDEO_URL })));
    expect(res.status).toBe(502);
    const body = await res.json();
    expect(body).toMatchObject({ success: false, code: 'youtube_unavailable' });
    expect(JSON.stringify(body)).not.toContain('quotaExceeded');
  });
});

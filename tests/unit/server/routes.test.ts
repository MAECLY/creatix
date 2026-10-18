import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { ANONYMOUS_DAILY_ANALYSIS_LIMIT, ANONYMOUS_DAILY_API_LIMIT, FEEDBACK_HOURLY_LIMIT } from '@/config/limits';

// Keep the feedback route from talking to Resend.
vi.mock('@/lib/email', () => ({
  sendFeedbackNotification: vi.fn(async () => ({ success: true })),
}));

// The in-memory stores are module singletons: reload them for every test.
beforeEach(() => {
  vi.resetModules();
});

const request = (url: string, init?: { method?: string; body?: unknown; ip?: string }) =>
  new NextRequest(new URL(url, 'http://localhost'), {
    method: init?.method ?? 'GET',
    headers: {
      'content-type': 'application/json',
      ...(init?.ip ? { 'x-forwarded-for': init.ip } : {}),
    },
    body: init?.body === undefined ? undefined : JSON.stringify(init.body),
  });

describe('/api/history (anonymous until P3)', () => {
  it('rejects every method with 401', async () => {
    const route = await import('@/app/api/history/route');
    const responses = await Promise.all([
      route.GET(request('/api/history')),
      route.POST(request('/api/history', { method: 'POST', body: {} })),
      route.PATCH(request('/api/history', { method: 'PATCH', body: { id: 'x' } })),
      route.DELETE(request('/api/history?id=x', { method: 'DELETE' })),
    ]);
    expect(responses.map((r) => r.status)).toEqual([401, 401, 401, 401]);
  });
});

describe('/api/feedback', () => {
  const valid = {
    feature_category: 'other',
    desired_features: 'A feature request that is long enough',
    channel_goals: 'Grow the channel with better insights',
    locale: 'en',
  };

  it('accepts anonymous feedback and rate limits per IP', async () => {
    const { POST } = await import('@/app/api/feedback/route');

    for (let i = 0; i < FEEDBACK_HOURLY_LIMIT; i++) {
      const res = await POST(request('/api/feedback', { method: 'POST', body: valid, ip: '9.9.9.9' }));
      expect(res.status).toBe(200);
    }

    const limited = await POST(request('/api/feedback', { method: 'POST', body: valid, ip: '9.9.9.9' }));
    expect(limited.status).toBe(429);
    expect(await limited.json()).toMatchObject({ error: 'rate_limit_hourly' });

    const otherIp = await POST(request('/api/feedback', { method: 'POST', body: valid, ip: '8.8.8.8' }));
    expect(otherIp.status).toBe(200);
  });

  it('still validates the payload', async () => {
    const { POST } = await import('@/app/api/feedback/route');
    const res = await POST(request('/api/feedback', { method: 'POST', body: { ...valid, feature_category: 'nope' }, ip: '1.1.1.1' }));
    expect(res.status).toBe(400);
  });

  it('only lists history for signed-in users', async () => {
    const { GET } = await import('@/app/api/feedback/route');
    expect((await GET(request('/api/feedback'))).status).toBe(401);
  });
});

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
        snippet: { title: 'Video', tags: [], publishedAt: '2026-01-01T00:00:00Z', thumbnails: {} },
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
      expect((await res.json()).error).toMatch(/URL de canal invalida/);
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
      expect(await readStream(res)).toContain('"type":"error"');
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
      expect((await callers['related-channels']('2.2.2.3')).status).toBe(500);
    }
    stubYouTube('ok');
    expect((await callers['related-channels']('2.2.2.3')).status).toBe(200);
  });
});

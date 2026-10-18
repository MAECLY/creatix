#!/usr/bin/env node
// Tiny stand-in for the YouTube Data API v3, used by the emulator E2E suite.
// The app server points at it through YOUTUBE_API_BASE_URL, so the channel
// analyzer runs end to end (SSE route, handle cache, history) without a real
// API key or quota. Every request is answered from the fixtures below.
import { createServer } from 'node:http';

const PORT = Number(process.env.E2E_YT_PORT ?? 3299);

export const FIXTURE_CHANNEL_ID = 'UCcreatixFixture000000001';

const channel = {
  id: FIXTURE_CHANNEL_ID,
  snippet: {
    title: 'Creatix Fixture Channel',
    description: 'A channel served by the E2E fixture server.',
    customUrl: '@creatixfixture',
    publishedAt: '2020-01-01T00:00:00Z',
    thumbnails: {},
  },
  statistics: { subscriberCount: '12345', videoCount: '2', viewCount: '67890' },
  contentDetails: { relatedPlaylists: { uploads: 'UUcreatixFixture000000001' } },
};

const playlistItem = (n) => ({
  contentDetails: { videoId: `vid${n}` },
  snippet: {
    title: `Fixture video ${n}`,
    description: 'Fixture',
    publishedAt: `2026-0${n}-15T12:00:00Z`,
    thumbnails: {},
    resourceId: { videoId: `vid${n}` },
  },
});

const video = (n) => ({
  id: `vid${n}`,
  contentDetails: { duration: 'PT8M30S' },
  statistics: { viewCount: String(1000 * n), likeCount: String(50 * n), commentCount: String(5 * n) },
  snippet: { title: `Fixture video ${n}`, tags: ['fixture', 'creatix'], categoryId: '28', publishedAt: `2026-0${n}-15T12:00:00Z` },
});

const responses = {
  search: { items: [{ snippet: { channelId: FIXTURE_CHANNEL_ID, title: channel.snippet.title, thumbnails: {} } }] },
  channels: { items: [channel] },
  playlistItems: { items: [playlistItem(1), playlistItem(2)] },
  videos: { items: [video(1), video(2)] },
};

let requests = 0;

const server = createServer((req, res) => {
  const url = new URL(req.url ?? '/', `http://127.0.0.1:${PORT}`);
  const endpoint = url.pathname.split('/').filter(Boolean).pop() ?? '';
  if (endpoint === 'health') {
    res.writeHead(200, { 'content-type': 'text/plain' }).end('ok');
    return;
  }
  if (endpoint === 'stats') {
    res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ requests }));
    return;
  }
  requests += 1;
  const body = responses[endpoint] ?? { items: [] };
  res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(body));
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[youtube-fixture] listening on http://127.0.0.1:${PORT}`);
});

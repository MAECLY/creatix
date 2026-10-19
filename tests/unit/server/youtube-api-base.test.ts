import { afterEach, describe, expect, it, vi } from 'vitest';
import { youtubeApiBase } from '@/server/youtube/apiBase';

const DEFAULT = 'https://www.googleapis.com/youtube/v3';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('youtubeApiBase', () => {
  it('defaults to the Google endpoint', () => {
    expect(youtubeApiBase({})).toBe(DEFAULT);
    expect(youtubeApiBase({ YOUTUBE_API_BASE_URL: '  ' })).toBe(DEFAULT);
  });

  it('accepts a loopback http fixture server outside Vercel', () => {
    expect(youtubeApiBase({ YOUTUBE_API_BASE_URL: 'http://127.0.0.1:9199/' })).toBe('http://127.0.0.1:9199');
    expect(youtubeApiBase({ YOUTUBE_API_BASE_URL: 'http://localhost:9199/youtube/v3' })).toBe('http://localhost:9199/youtube/v3');
    expect(youtubeApiBase({ YOUTUBE_API_BASE_URL: 'http://[::1]:9199' })).toBe('http://[::1]:9199');
  });

  it('ignores the override on Vercel, even for loopback', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(youtubeApiBase({ VERCEL: '1', YOUTUBE_API_BASE_URL: 'http://127.0.0.1:9199' })).toBe(DEFAULT);
    expect(youtubeApiBase({ VERCEL: '1', YOUTUBE_API_BASE_URL: 'https://evil.example' })).toBe(DEFAULT);
    expect(warn).toHaveBeenCalledTimes(2);
  });

  it('ignores remote, https, credentialed or malformed overrides', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    for (const value of [
      'https://evil.example/youtube/v3',
      'http://evil.example',
      'http://127.0.0.1.evil.example',
      'https://127.0.0.1:9199',
      'http://user:pass@127.0.0.1:9199',
      'not a url',
    ]) {
      expect(youtubeApiBase({ YOUTUBE_API_BASE_URL: value })).toBe(DEFAULT);
    }
  });
});

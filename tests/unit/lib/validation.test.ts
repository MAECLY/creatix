import { describe, expect, it } from 'vitest';
import { isYouTubeUrl, isYouTubeVideoUrl, validateYouTubeChannelUrl } from '@/lib/validation';

describe('isYouTubeUrl', () => {
  it.each([
    'https://www.youtube.com/@creator',
    'http://youtube.com/channel/UC123',
    'youtube.com/@creator',
    'www.youtube.com/user/legacy',
    'https://youtu.be/dQw4w9WgXcQ',
    'HTTPS://WWW.YOUTUBE.COM/@Caps',
  ])('accepts %s', (url) => {
    expect(isYouTubeUrl(url)).toBe(true);
  });

  it.each(['', '   ', 'https://vimeo.com/123', 'https://notyoutube.com/@x', 'creator'])('rejects %j', (url) => {
    expect(isYouTubeUrl(url)).toBe(false);
  });
});

describe('isYouTubeVideoUrl', () => {
  it.each([
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    'https://www.youtube.com/watch?feature=share&v=dQw4w9WgXcQ',
    'https://youtu.be/dQw4w9WgXcQ',
    'https://youtube.com/shorts/abcDEF12345',
    'https://youtube.com/live/abcDEF12345',
    'https://youtube.com/embed/abcDEF12345',
    'https://youtube.com/v/abcDEF12345',
  ])('detects %s as a video', (url) => {
    expect(isYouTubeVideoUrl(url)).toBe(true);
  });

  it.each(['', 'https://www.youtube.com/@creator', 'https://www.youtube.com/channel/UC123'])(
    'does not treat %j as a video',
    (url) => {
      expect(isYouTubeVideoUrl(url)).toBe(false);
    },
  );
});

describe('validateYouTubeChannelUrl', () => {
  it.each([
    'https://www.youtube.com/@creator',
    'https://www.youtube.com/channel/UCabc123',
    'youtube.com/user/legacy',
    'https://www.youtube.com/c/Custom',
    // Bare forms, like the reports form (P7 QA).
    '@GoogleDevelopers',
    'UC_x5XG1OV2P6uZZ5FSM9Ttw',
  ])('accepts channel URL %s', (url) => {
    expect(validateYouTubeChannelUrl(url)).toEqual({ isValid: true });
  });

  it.each([
    ['', 'emptyUrl'],
    ['   ', 'emptyUrl'],
    ['https://vimeo.com/@creator', 'notYouTubeUrl'],
    ['https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'videoUrlNotChannel'],
    ['https://youtube.com/shorts/abcDEF12345', 'videoUrlNotChannel'],
    ['https://www.youtube.com/playlist?list=PL123', 'invalidChannelFormat'],
    ['https://www.youtube.com/', 'invalidChannelFormat'],
    ['GoogleDevelopers', 'notYouTubeUrl'],
    ['@x', 'notYouTubeUrl'],
  ])('rejects %j with %s', (url, errorKey) => {
    expect(validateYouTubeChannelUrl(url)).toEqual({ isValid: false, errorKey });
  });
});

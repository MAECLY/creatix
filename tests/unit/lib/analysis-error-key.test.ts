import { describe, expect, it } from 'vitest';
import en from '@/messages/en.json';
import es from '@/messages/es.json';
import { analysisErrorKey } from '@/hooks/useYouTubeAnalysis';

describe('analysisErrorKey', () => {
  it.each([
    ['empty_url', 'emptyUrl'],
    ['invalid_url', 'invalidUrl'],
    ['channel_not_found', 'channelNotFound'],
    ['not_configured', 'apiError'],
    ['youtube_unavailable', 'apiError'],
    ['something_else', 'unknownError'],
    [undefined, 'unknownError'],
  ])('maps %s to errors.%s with es/en messages', (code, key) => {
    const mapped = analysisErrorKey(code);
    expect(mapped).toBe(key);
    expect(en.errors[mapped]).toBeTruthy();
    expect(es.errors[mapped]).toBeTruthy();
  });
});

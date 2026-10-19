import { describe, expect, it } from 'vitest';
import { apiErrorMessageKey } from '@/lib/api-errors';
import en from '@/messages/en.json';
import es from '@/messages/es.json';

describe('apiErrorMessageKey', () => {
  it('maps the fail-closed 503 and the signed-in daily limit to translated keys', () => {
    expect(apiErrorMessageKey(503, { error: 'service_unavailable', message: 'Service temporarily unavailable.' })).toBe(
      'serviceUnavailable',
    );
    expect(apiErrorMessageKey(429, { error: 'daily_limit_reached' })).toBe('dailyLimitReached');
  });

  it('leaves every other answer to the caller', () => {
    expect(apiErrorMessageKey(503, { error: 'reports_unavailable' })).toBeNull();
    expect(apiErrorMessageKey(500, { error: 'service_unavailable' })).toBeNull();
    expect(apiErrorMessageKey(429, { error: 'limit_reached' })).toBeNull();
    expect(apiErrorMessageKey(503, null)).toBeNull();
    expect(apiErrorMessageKey(503, 'oops')).toBeNull();
  });

  it('every key exists in both locales', () => {
    for (const key of ['serviceUnavailable', 'dailyLimitReached'] as const) {
      expect(en.errors[key]).toBeTruthy();
      expect(es.errors[key]).toBeTruthy();
    }
  });
});

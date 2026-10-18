import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ANONYMOUS_DAILY_ANALYSIS_LIMIT,
  AUTHENTICATED_DAILY_ANALYSIS_LIMIT,
  FEEDBACK_DAILY_LIMIT,
  FEEDBACK_HOURLY_LIMIT,
  getDailyAnalysisLimit,
} from '@/config/limits';
import { DEFAULT_APP_URL, getAppUrl } from '@/lib/app-url';
import { getClientIp } from '@/server/request';

describe('rate-limit config', () => {
  it('is generous for everyone and higher when signed in', () => {
    expect(ANONYMOUS_DAILY_ANALYSIS_LIMIT).toBeGreaterThanOrEqual(5);
    expect(AUTHENTICATED_DAILY_ANALYSIS_LIMIT).toBeGreaterThan(ANONYMOUS_DAILY_ANALYSIS_LIMIT);
    expect(getDailyAnalysisLimit(false)).toBe(ANONYMOUS_DAILY_ANALYSIS_LIMIT);
    expect(getDailyAnalysisLimit(true)).toBe(AUTHENTICATED_DAILY_ANALYSIS_LIMIT);
  });

  it('keeps feedback limits coherent', () => {
    expect(FEEDBACK_HOURLY_LIMIT).toBeGreaterThan(0);
    expect(FEEDBACK_DAILY_LIMIT).toBeGreaterThanOrEqual(FEEDBACK_HOURLY_LIMIT);
  });
});

describe('getAppUrl', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('falls back to the canonical domain', () => {
    vi.stubEnv('APP_URL', '');
    expect(getAppUrl()).toBe(DEFAULT_APP_URL);
    expect(DEFAULT_APP_URL).toBe('https://creatix-yt.maecly.com');
  });

  it('uses APP_URL origin without trailing slash or path', () => {
    vi.stubEnv('APP_URL', 'https://preview.example.com/some/path/');
    expect(getAppUrl()).toBe('https://preview.example.com');
    vi.stubEnv('APP_URL', 'http://localhost:3000');
    expect(getAppUrl()).toBe('http://localhost:3000');
  });

  it('ignores invalid or non-http values', () => {
    vi.stubEnv('APP_URL', 'not a url');
    expect(getAppUrl()).toBe(DEFAULT_APP_URL);
    vi.stubEnv('APP_URL', 'javascript:alert(1)');
    expect(getAppUrl()).toBe(DEFAULT_APP_URL);
  });
});

describe('getClientIp', () => {
  it('prefers the first x-forwarded-for hop', () => {
    expect(getClientIp(new Headers({ 'x-forwarded-for': '1.1.1.1, 2.2.2.2' }))).toBe('1.1.1.1');
  });

  it('falls back to x-real-ip, cf-connecting-ip, then null', () => {
    expect(getClientIp(new Headers({ 'x-real-ip': '3.3.3.3' }))).toBe('3.3.3.3');
    expect(getClientIp(new Headers({ 'cf-connecting-ip': '4.4.4.4' }))).toBe('4.4.4.4');
    expect(getClientIp(new Headers())).toBeNull();
  });
});

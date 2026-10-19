import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ANONYMOUS_DAILY_ANALYSIS_LIMIT,
  AUTHENTICATED_DAILY_ANALYSIS_LIMIT,
  FEEDBACK_DAILY_LIMIT,
  FEEDBACK_HOURLY_LIMIT,
  getDailyAnalysisLimit,
} from '@/config/limits';
import { DEFAULT_APP_URL, getAppUrl } from '@/lib/app-url';
import { getClientIp, rateLimitIpKey } from '@/server/request';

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
  it('prefers x-vercel-forwarded-for, then x-real-ip (both set by the Vercel edge)', () => {
    expect(getClientIp(new Headers({ 'x-vercel-forwarded-for': '1.1.1.1', 'x-real-ip': '2.2.2.2' }))).toBe('1.1.1.1');
    expect(getClientIp(new Headers({ 'x-vercel-forwarded-for': '1.1.1.1, 9.9.9.9' }))).toBe('1.1.1.1');
    expect(getClientIp(new Headers({ 'x-real-ip': ' 3.3.3.3 ' }))).toBe('3.3.3.3');
  });

  it('never trusts the client-controlled X-Forwarded-For or cf-connecting-ip', () => {
    expect(getClientIp(new Headers({ 'x-forwarded-for': '6.6.6.6, 1.1.1.1' }))).toBeNull();
    expect(getClientIp(new Headers({ 'x-forwarded-for': '6.6.6.6', 'x-real-ip': '1.1.1.1' }))).toBe('1.1.1.1');
    expect(getClientIp(new Headers({ 'cf-connecting-ip': '4.4.4.4' }))).toBeNull();
    expect(getClientIp(new Headers())).toBeNull();
  });

  it('groups IPv6 clients by /64 and maps IPv4-mapped addresses to IPv4', () => {
    const a = getClientIp(new Headers({ 'x-real-ip': '2001:db8:1:1::1' }));
    const b = getClientIp(new Headers({ 'x-real-ip': '2001:0DB8:0001:0001:ffff:ffff:ffff:00c8' }));
    expect(a).toBe('2001:db8:1:1::/64');
    expect(b).toBe(a);
    expect(getClientIp(new Headers({ 'x-real-ip': '2001:db8:1:2::1' }))).not.toBe(a);
    expect(getClientIp(new Headers({ 'x-vercel-forwarded-for': '::ffff:203.0.113.7' }))).toBe('203.0.113.7');
    expect(getClientIp(new Headers({ 'x-real-ip': '::1' }))).toBe('0:0:0:0::/64');
  });
});

describe('rateLimitIpKey', () => {
  it('normalizes brackets, zone ids and case, and leaves unparsable values as is', () => {
    expect(rateLimitIpKey('[2001:DB8::5]')).toBe('2001:db8:0:0::/64');
    expect(rateLimitIpKey('fe80::1%eth0')).toBe('fe80:0:0:0::/64');
    expect(rateLimitIpKey('::ffff:7f00:1')).toBe('127.0.0.1');
    expect(rateLimitIpKey('1.2.3.4')).toBe('1.2.3.4');
    expect(rateLimitIpKey('not-an-ip')).toBe('not-an-ip');
    expect(rateLimitIpKey('1:2:3:4:5:6:7:8:9')).toBe('1:2:3:4:5:6:7:8:9');
  });
});

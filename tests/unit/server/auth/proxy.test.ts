import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const auth = vi.hoisted(() => ({ verifySessionCookie: vi.fn() }));
vi.mock('@/server/firebase/admin', () => ({ getAdminAuth: () => auth }));
// Locale routing is not under test here (and next-intl's ESM build does not load in Vitest).
vi.mock('next-intl/middleware', async () => {
  const { NextResponse } = await import('next/server');
  return { default: () => () => NextResponse.next() };
});
vi.mock('@/i18n/routing', () => ({ routing: { locales: ['es', 'en'], defaultLocale: 'es' } }));

import { __resetSessionCache } from '@/server/auth/session';
import { config, proxy } from '@/proxy';

const profile = (cookie?: string) =>
  new NextRequest('http://localhost:3000/es/profile', cookie ? { headers: { cookie } } : undefined);

const deletesSession = (res: Response) =>
  res.headers.getSetCookie().some((c) => c.startsWith('__session=') && /Max-Age=0|Expires=Thu, 01 Jan 1970/i.test(c));

beforeEach(() => {
  __resetSessionCache();
  auth.verifySessionCookie.mockReset();
});

describe('proxy auth gate', () => {
  it('redirects anonymous visitors to login without touching Firebase', async () => {
    const res = await proxy(profile());
    expect(res.status).toBe(307);
    expect(new URL(res.headers.get('location')!).pathname).toBe('/es/auth/login');
    expect(auth.verifySessionCookie).not.toHaveBeenCalled();
    expect(res.headers.getSetCookie()).toEqual([]);
  });

  it('lets a valid session through', async () => {
    auth.verifySessionCookie.mockResolvedValue({ uid: 'u1', firebase: { sign_in_provider: 'password' } });
    const res = await proxy(profile('__session=ok; creatix_signed_in=1'));
    expect(res.headers.get('location')).toBeNull();
    expect(deletesSession(res)).toBe(false);
  });

  it('deletes a revoked cookie', async () => {
    auth.verifySessionCookie.mockRejectedValue(Object.assign(new Error('revoked'), { code: 'auth/session-cookie-revoked' }));
    const res = await proxy(profile('__session=revoked; creatix_signed_in=1'));
    expect(new URL(res.headers.get('location')!).pathname).toBe('/es/auth/login');
    expect(deletesSession(res)).toBe(true);
  });

  it('keeps the cookies when verification fails transiently (Firebase/WIF outage)', async () => {
    auth.verifySessionCookie.mockRejectedValue(new TypeError('fetch failed'));
    const res = await proxy(profile('__session=maybe-valid; creatix_signed_in=1'));
    expect(new URL(res.headers.get('location')!).pathname).toBe('/es/auth/login');
    expect(res.headers.getSetCookie()).toEqual([]);
  });
});

describe('proxy matcher', () => {
  // Next compiles the matcher with path-to-regexp; the single group is a plain regex.
  const matcher = new RegExp(`^${config.matcher[0]}$`);

  it('skips the root metadata routes so next-intl does not prefix them with a locale', () => {
    for (const path of ['/manifest.webmanifest', '/icon', '/apple-icon', '/opengraph-image', '/twitter-image', '/favicon.ico', '/robots.txt', '/sitemap.xml', '/_vercel/insights/script.js']) {
      expect(matcher.test(path), path).toBe(false);
    }
  });

  it('still runs on pages, including ones whose names start like a metadata route', () => {
    for (const path of ['/', '/es', '/en/tools', '/es/profile', '/iconography', '/es/icon-pack']) {
      expect(matcher.test(path), path).toBe(true);
    }
  });
});

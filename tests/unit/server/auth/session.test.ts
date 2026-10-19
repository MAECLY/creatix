import { beforeEach, describe, expect, it, vi } from 'vitest';

const auth = vi.hoisted(() => ({
  verifySessionCookie: vi.fn(),
  getUser: vi.fn(),
}));

vi.mock('@/server/firebase/admin', () => ({ getAdminAuth: () => auth }));

import {
  VERIFY_CACHE_TTL_MS,
  __resetSessionCache,
  forgetSession,
  getCurrentUser,
  getCurrentUserFresh,
  mapDecodedToken,
  readCookie,
  revokeCachedSessions,
  verifySession,
  verifySessionDetailed,
} from '@/server/auth/session';

const decoded = {
  uid: 'u1',
  sub: 'u1',
  email: 'ana@example.com',
  email_verified: false,
  name: 'Ana',
  picture: 'https://example.com/a.png',
  auth_time: 1,
  firebase: { sign_in_provider: 'password' },
};

let clock = 1_000_000;

beforeEach(() => {
  clock = 1_000_000;
  __resetSessionCache(() => clock);
  auth.verifySessionCookie.mockReset();
  auth.getUser.mockReset();
});

const withCookie = (cookie: string) => new Request('http://localhost/api/x', { headers: { cookie } });

describe('readCookie', () => {
  it('finds a cookie among others and decodes it', () => {
    expect(readCookie('a=1; __session=abc%3D; b=2', '__session')).toBe('abc=');
    expect(readCookie('a=1', '__session')).toBeNull();
    expect(readCookie(null, '__session')).toBeNull();
    expect(readCookie('__session=', '__session')).toBeNull();
  });
});

describe('mapDecodedToken', () => {
  it('maps Firebase claims to AppUser', () => {
    expect(mapDecodedToken(decoded as never)).toEqual({
      uid: 'u1',
      email: 'ana@example.com',
      displayName: 'Ana',
      photoURL: 'https://example.com/a.png',
      emailVerified: false,
      providerIds: ['password'],
    });
  });
});

describe('getCurrentUser', () => {
  it('returns null without a cookie and never calls Firebase', async () => {
    await expect(getCurrentUser(new Request('http://localhost/'))).resolves.toBeNull();
    // Outside a Next request scope the next/headers fallback yields null too.
    await expect(getCurrentUser()).resolves.toBeNull();
    expect(auth.verifySessionCookie).not.toHaveBeenCalled();
  });

  it('verifies the __session cookie with revocation checks', async () => {
    auth.verifySessionCookie.mockResolvedValue(decoded);
    const user = await getCurrentUser(withCookie('__session=cookie-1'));
    expect(user?.uid).toBe('u1');
    expect(auth.verifySessionCookie).toHaveBeenCalledWith('cookie-1', true);
  });

  it('accepts Headers as the source', async () => {
    auth.verifySessionCookie.mockResolvedValue(decoded);
    const headers = new Headers({ cookie: '__session=cookie-h' });
    await expect(getCurrentUser(headers)).resolves.toMatchObject({ uid: 'u1' });
  });

  it('returns null for a revoked or forged cookie', async () => {
    auth.verifySessionCookie.mockRejectedValue(Object.assign(new Error('revoked'), { code: 'auth/session-cookie-revoked' }));
    await expect(getCurrentUser(withCookie('__session=forged'))).resolves.toBeNull();
  });
});

describe('verification cache', () => {
  it('caches a verification for the TTL, then verifies again', async () => {
    auth.verifySessionCookie.mockResolvedValue(decoded);
    await verifySession('c');
    await verifySession('c');
    expect(auth.verifySessionCookie).toHaveBeenCalledTimes(1);

    clock += VERIFY_CACHE_TTL_MS + 1;
    await verifySession('c');
    expect(auth.verifySessionCookie).toHaveBeenCalledTimes(2);
  });

  it('caches definitive rejections but not transient errors', async () => {
    auth.verifySessionCookie.mockRejectedValueOnce(Object.assign(new Error('bad'), { code: 'auth/argument-error' }));
    await verifySession('bad');
    await verifySession('bad');
    expect(auth.verifySessionCookie).toHaveBeenCalledTimes(1);

    auth.verifySessionCookie.mockRejectedValueOnce(Object.assign(new Error('net'), { code: 'app/network-error' }));
    auth.verifySessionCookie.mockResolvedValueOnce(decoded);
    await expect(verifySession('flaky')).resolves.toBeNull();
    await expect(verifySession('flaky')).resolves.toMatchObject({ uid: 'u1' });
  });

  it('forgetSession evicts a cookie', async () => {
    auth.verifySessionCookie.mockResolvedValue(decoded);
    await verifySession('c');
    forgetSession('c');
    await verifySession('c');
    expect(auth.verifySessionCookie).toHaveBeenCalledTimes(2);
  });
});

describe('revokeCachedSessions', () => {
  it('evicts cached entries of the uid', async () => {
    auth.verifySessionCookie.mockResolvedValue(decoded);
    await verifySession('c1');
    revokeCachedSessions('u1');
    clock += 1;
    await verifySession('c1');
    expect(auth.verifySessionCookie).toHaveBeenCalledTimes(2);
  });

  it('does not cache a verification that was in flight when the uid was revoked', async () => {
    let resolve!: (value: typeof decoded) => void;
    auth.verifySessionCookie.mockReturnValueOnce(new Promise((r) => (resolve = r)));
    const pending = verifySession('c1');
    await new Promise((r) => setTimeout(r, 0));
    expect(auth.verifySessionCookie).toHaveBeenCalledTimes(1);

    clock += 10;
    revokeCachedSessions('u1');
    clock += 10;
    resolve(decoded);
    expect(await pending).toMatchObject({ uid: 'u1' });

    auth.verifySessionCookie.mockRejectedValue(Object.assign(new Error('revoked'), { code: 'auth/session-cookie-revoked' }));
    await expect(verifySession('c1')).resolves.toBeNull();
    expect(auth.verifySessionCookie).toHaveBeenCalledTimes(2);
  });
});

describe('verifySessionDetailed', () => {
  it('tells a valid cookie, a definitive rejection and a transient error apart', async () => {
    auth.verifySessionCookie.mockResolvedValueOnce(decoded);
    await expect(verifySessionDetailed('ok')).resolves.toMatchObject({ status: 'valid', user: { uid: 'u1' } });

    auth.verifySessionCookie.mockRejectedValueOnce(Object.assign(new Error('revoked'), { code: 'auth/session-cookie-revoked' }));
    await expect(verifySessionDetailed('revoked')).resolves.toEqual({ status: 'rejected' });
    // Cached rejection stays a rejection.
    await expect(verifySessionDetailed('revoked')).resolves.toEqual({ status: 'rejected' });

    auth.verifySessionCookie.mockRejectedValueOnce(Object.assign(new Error('sts'), { code: 'app/invalid-credential' }));
    await expect(verifySessionDetailed('valid-but-unchecked')).resolves.toEqual({ status: 'error' });

    auth.verifySessionCookie.mockRejectedValueOnce(new TypeError('fetch failed'));
    await expect(verifySessionDetailed('network')).resolves.toEqual({ status: 'error' });
  });
});

describe('getCurrentUserFresh', () => {
  it('loads the user record for fresh fields', async () => {
    auth.verifySessionCookie.mockResolvedValue(decoded);
    auth.getUser.mockResolvedValue({
      uid: 'u1',
      email: 'ana@example.com',
      displayName: 'Ana B.',
      photoURL: undefined,
      emailVerified: true,
      providerData: [{ providerId: 'password' }, { providerId: 'google.com' }],
    });
    await expect(getCurrentUserFresh(withCookie('__session=c'))).resolves.toEqual({
      uid: 'u1',
      email: 'ana@example.com',
      displayName: 'Ana B.',
      photoURL: null,
      emailVerified: true,
      providerIds: ['password', 'google.com'],
    });
  });

  it('falls back to the cookie claims when the lookup fails', async () => {
    auth.verifySessionCookie.mockResolvedValue(decoded);
    auth.getUser.mockRejectedValue(new Error('down'));
    await expect(getCurrentUserFresh(withCookie('__session=c'))).resolves.toMatchObject({ displayName: 'Ana' });
  });
});

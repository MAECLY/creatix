import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  PASSWORD_RESET_DAILY_LIMIT_PER_EMAIL,
  PASSWORD_RESET_DAILY_LIMIT_PER_IP,
  PASSWORD_RESET_GLOBAL_DAILY_LIMIT,
  PASSWORD_RESET_LOOKUP_GLOBAL_DAILY_LIMIT,
} from '@/config/limits';

const auth = vi.hoisted(() => ({
  verifyIdToken: vi.fn(),
  createSessionCookie: vi.fn(),
  verifySessionCookie: vi.fn(),
  revokeRefreshTokens: vi.fn(),
  generatePasswordResetLink: vi.fn(),
  generateEmailVerificationLink: vi.fn(),
  getUser: vi.fn(),
  deleteUser: vi.fn(),
  updateUser: vi.fn(),
}));
const sent = vi.hoisted(() => ({ sendEmail: vi.fn() }));
// `after()` needs a Next request scope; collect the tasks and run them on demand.
const afterTasks = vi.hoisted(() => [] as Array<() => unknown>);

vi.mock('next/server', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/server')>()),
  after: (task: () => unknown) => {
    afterTasks.push(task);
  },
}));

async function flushAfter() {
  while (afterTasks.length) await afterTasks.shift()!();
}

vi.mock('@/server/firebase/admin', () => ({
  getAdminAuth: () => auth,
  isAdminConfigured: () => true,
}));
vi.mock('@/server/email/send', () => ({ sendEmail: sent.sendEmail }));

const ORIGIN = 'http://localhost:3000';
const CSRF = 'c'.repeat(43);

function post(path: string, body: unknown, headers: Record<string, string> = {}) {
  return new Request(`${ORIGIN}${path}`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      origin: ORIGIN,
      'x-csrf-token': CSRF,
      cookie: `creatix_csrf=${CSRF}`,
      ...headers,
    },
    body: JSON.stringify(body),
  });
}

const nowSeconds = () => Math.floor(Date.now() / 1000);

beforeEach(() => {
  vi.resetModules();
  for (const fn of Object.values(auth)) fn.mockReset();
  sent.sendEmail.mockReset().mockResolvedValue({ ok: true, id: 'x', transport: 'resend' });
  afterTasks.length = 0;
});

describe('GET /api/auth/csrf', () => {
  it('issues a token and the matching httpOnly cookie', async () => {
    const { GET } = await import('@/app/api/auth/csrf/route');
    const res = await GET(new Request(`${ORIGIN}/api/auth/csrf`));
    const { csrfToken } = await res.json();
    expect(csrfToken).toMatch(/^[A-Za-z0-9_-]{43}$/);
    const cookie = res.headers.get('set-cookie') ?? '';
    expect(cookie).toContain(`creatix_csrf=${csrfToken}`);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=strict/i);
    expect(res.headers.get('cache-control')).toBe('no-store');
  });
});

describe('POST /api/auth/session', () => {
  it('exchanges a recent ID token for an httpOnly, SameSite=Lax session cookie', async () => {
    auth.verifyIdToken.mockResolvedValue({ uid: 'u1', email: 'a@b.co', auth_time: nowSeconds(), firebase: { sign_in_provider: 'password' } });
    auth.createSessionCookie.mockResolvedValue('session-cookie-value');
    const { POST } = await import('@/app/api/auth/session/route');
    const res = await POST(post('/api/auth/session', { idToken: 'id-token' }));
    expect(res.status).toBe(200);
    expect((await res.json()).user).toMatchObject({ uid: 'u1', email: 'a@b.co' });
    expect(auth.verifyIdToken).toHaveBeenCalledWith('id-token', true);
    expect(auth.createSessionCookie).toHaveBeenCalledWith('id-token', { expiresIn: 7 * 24 * 60 * 60 * 1000 });
    const cookies = res.headers.getSetCookie();
    const session = cookies.find((c) => c.startsWith('__session='))!;
    expect(session).toContain('session-cookie-value');
    expect(session).toMatch(/HttpOnly/i);
    expect(session).toMatch(/SameSite=lax/i);
    expect(session).toMatch(/Max-Age=604800/);
    expect(cookies.some((c) => c.startsWith('creatix_signed_in=1'))).toBe(true);
  });

  it('rejects a stale sign-in', async () => {
    auth.verifyIdToken.mockResolvedValue({ uid: 'u1', auth_time: nowSeconds() - 3600 });
    const { POST } = await import('@/app/api/auth/session/route');
    const res = await POST(post('/api/auth/session', { idToken: 'id-token' }));
    expect(res.status).toBe(401);
    expect(auth.createSessionCookie).not.toHaveBeenCalled();
  });

  it('rejects a forged token', async () => {
    auth.verifyIdToken.mockRejectedValue(Object.assign(new Error('bad'), { code: 'auth/argument-error' }));
    const { POST } = await import('@/app/api/auth/session/route');
    expect((await POST(post('/api/auth/session', { idToken: 'forged' }))).status).toBe(401);
  });

  it('rejects cross-origin and token-less requests before touching Firebase', async () => {
    const { POST } = await import('@/app/api/auth/session/route');
    expect((await POST(post('/api/auth/session', { idToken: 't' }, { origin: 'https://evil.example' }))).status).toBe(403);
    expect((await POST(post('/api/auth/session', { idToken: 't' }, { 'x-csrf-token': '' }))).status).toBe(403);
    expect(auth.verifyIdToken).not.toHaveBeenCalled();
  });

  it('GET answers null without a cookie and clears a revoked one', async () => {
    const { GET } = await import('@/app/api/auth/session/route');
    expect(await (await GET(new Request(`${ORIGIN}/api/auth/session`))).json()).toEqual({ user: null });
    expect(auth.verifySessionCookie).not.toHaveBeenCalled();

    auth.verifySessionCookie.mockRejectedValue(Object.assign(new Error('revoked'), { code: 'auth/session-cookie-revoked' }));
    const res = await GET(new Request(`${ORIGIN}/api/auth/session`, { headers: { cookie: '__session=old' } }));
    expect(await res.json()).toEqual({ user: null });
    expect(res.headers.getSetCookie().some((c) => c.startsWith('__session=;') || /__session=.*Max-Age=0/.test(c))).toBe(true);
  });

  it('GET keeps the cookies when the check fails transiently (Firebase/WIF outage)', async () => {
    auth.verifySessionCookie.mockRejectedValue(new TypeError('fetch failed'));
    const { GET } = await import('@/app/api/auth/session/route');
    const res = await GET(new Request(`${ORIGIN}/api/auth/session`, { headers: { cookie: '__session=valid; creatix_signed_in=1' } }));
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ user: null, error: 'auth_unavailable' });
    expect(res.headers.getSetCookie()).toEqual([]);
  });
});

describe('POST /api/auth/logout', () => {
  it('revokes refresh tokens and clears the cookies', async () => {
    auth.verifySessionCookie.mockResolvedValue({ uid: 'u1' });
    const { POST } = await import('@/app/api/auth/logout/route');
    const res = await POST(post('/api/auth/logout', {}, { cookie: `creatix_csrf=${CSRF}; __session=s` }));
    expect(res.status).toBe(200);
    expect(auth.verifySessionCookie).toHaveBeenCalledWith('s', false);
    expect(auth.revokeRefreshTokens).toHaveBeenCalledWith('u1');
    expect(res.headers.getSetCookie().find((c) => c.startsWith('__session='))).toMatch(/Max-Age=0/);
  });

  it('still clears cookies for an invalid session', async () => {
    auth.verifySessionCookie.mockRejectedValue(new Error('bad'));
    const { POST } = await import('@/app/api/auth/logout/route');
    const res = await POST(post('/api/auth/logout', {}, { cookie: `creatix_csrf=${CSRF}; __session=bad` }));
    expect(res.status).toBe(200);
    expect(auth.revokeRefreshTokens).not.toHaveBeenCalled();
  });

  it('rejects cross-origin logout', async () => {
    const { POST } = await import('@/app/api/auth/logout/route');
    expect((await POST(post('/api/auth/logout', {}, { origin: 'https://evil.example' }))).status).toBe(403);
  });
});

describe('POST /api/auth/password-reset', () => {
  const link = 'https://analytics-profile.firebaseapp.com/__/auth/action?mode=resetPassword&oobCode=CODE&apiKey=k&lang=en';

  it('sends the branded email with a link to our own action handler', async () => {
    vi.stubEnv('APP_URL', 'https://creatix-yt.maecly.com');
    auth.generatePasswordResetLink.mockResolvedValue(link);
    const { POST } = await import('@/app/api/auth/password-reset/route');
    const res = await POST(post('/api/auth/password-reset', { email: 'Ana@Example.com', locale: 'en' }, { 'x-vercel-forwarded-for': '1.1.1.1' }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    await flushAfter();
    expect(auth.generatePasswordResetLink).toHaveBeenCalledWith('ana@example.com', {
      url: 'https://creatix-yt.maecly.com/en/auth/action',
      handleCodeInApp: false,
    });
    const email = sent.sendEmail.mock.calls[0][0];
    expect(email.to).toBe('ana@example.com');
    expect(email.text).toContain('https://creatix-yt.maecly.com/en/auth/action?mode=resetPassword&oobCode=CODE');
    expect(email.text).not.toContain('firebaseapp.com');
  });

  it('answers the same for an unknown email and sends nothing', async () => {
    auth.generatePasswordResetLink.mockRejectedValue(Object.assign(new Error('nope'), { code: 'auth/email-not-found' }));
    const { POST } = await import('@/app/api/auth/password-reset/route');
    const res = await POST(post('/api/auth/password-reset', { email: 'ghost@example.com' }, { 'x-vercel-forwarded-for': '1.1.1.2' }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    await flushAfter();
    expect(sent.sendEmail).not.toHaveBeenCalled();
  });

  it('responds before the account lookup and the email send (no timing oracle)', async () => {
    const pending = new Promise<never>(() => {});
    auth.generatePasswordResetLink.mockReturnValue(pending);
    sent.sendEmail.mockReturnValue(pending);
    const { POST } = await import('@/app/api/auth/password-reset/route');
    const res = await POST(post('/api/auth/password-reset', { email: 'slow@example.com' }, { 'x-vercel-forwarded-for': '1.1.1.3' }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    // The lookup and send are deferred until after the response.
    expect(auth.generatePasswordResetLink).not.toHaveBeenCalled();
    expect(afterTasks).toHaveLength(1);
  });

  it(`rate limits per address (${PASSWORD_RESET_DAILY_LIMIT_PER_EMAIL}/day) whether or not it exists`, async () => {
    auth.generatePasswordResetLink.mockRejectedValue(Object.assign(new Error('nope'), { code: 'auth/user-not-found' }));
    const { POST } = await import('@/app/api/auth/password-reset/route');
    for (let i = 0; i < PASSWORD_RESET_DAILY_LIMIT_PER_EMAIL; i++) {
      const res = await POST(post('/api/auth/password-reset', { email: 'x@example.com' }, { 'x-vercel-forwarded-for': `2.2.2.${i}` }));
      expect(res.status).toBe(200);
    }
    const limited = await POST(post('/api/auth/password-reset', { email: 'X@example.com' }, { 'x-vercel-forwarded-for': '2.2.2.99' }));
    expect(limited.status).toBe(429);
  });

  it(`rate limits per IP (${PASSWORD_RESET_DAILY_LIMIT_PER_IP}/day)`, async () => {
    auth.generatePasswordResetLink.mockRejectedValue(Object.assign(new Error('nope'), { code: 'auth/user-not-found' }));
    const { POST } = await import('@/app/api/auth/password-reset/route');
    for (let i = 0; i < PASSWORD_RESET_DAILY_LIMIT_PER_IP; i++) {
      const res = await POST(post('/api/auth/password-reset', { email: `u${i}@example.com` }, { 'x-vercel-forwarded-for': '3.3.3.3' }));
      expect(res.status).toBe(200);
    }
    const limited = await POST(post('/api/auth/password-reset', { email: 'other@example.com' }, { 'x-vercel-forwarded-for': '3.3.3.3' }));
    expect(limited.status).toBe(429);
  });

  it('fails closed with a generic 429 when there is no trusted client IP', async () => {
    const { POST } = await import('@/app/api/auth/password-reset/route');
    // X-Forwarded-For alone is client controlled and ignored.
    const res = await POST(post('/api/auth/password-reset', { email: 'a@b.co' }, { 'x-forwarded-for': '1.2.3.4' }));
    expect(res.status).toBe(429);
    expect(await res.json()).toEqual({ error: 'rate_limited' });
    await flushAfter();
    expect(auth.generatePasswordResetLink).not.toHaveBeenCalled();
  });

  it(`stops sending at the global daily cap (${PASSWORD_RESET_GLOBAL_DAILY_LIMIT} sends) across IPs and addresses`, async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    auth.generatePasswordResetLink.mockResolvedValue(link);
    const { POST } = await import('@/app/api/auth/password-reset/route');
    for (let i = 0; i < PASSWORD_RESET_GLOBAL_DAILY_LIMIT; i++) {
      const res = await POST(post('/api/auth/password-reset', { email: `g${i}@example.com` }, { 'x-vercel-forwarded-for': `10.0.${i}.1` }));
      expect(res.status).toBe(200);
    }
    await flushAfter();
    expect(sent.sendEmail).toHaveBeenCalledTimes(PASSWORD_RESET_GLOBAL_DAILY_LIMIT);

    // Same generic answer (no oracle), but nothing more is sent today.
    const capped = await POST(post('/api/auth/password-reset', { email: 'fresh@example.com' }, { 'x-vercel-forwarded-for': '10.9.9.9' }));
    expect(capped.status).toBe(200);
    await flushAfter();
    expect(sent.sendEmail).toHaveBeenCalledTimes(PASSWORD_RESET_GLOBAL_DAILY_LIMIT);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('global password reset cap'));
  });

  it('requests for unknown addresses never use the global cap', async () => {
    auth.generatePasswordResetLink.mockRejectedValue(Object.assign(new Error('nope'), { code: 'auth/user-not-found' }));
    const { POST } = await import('@/app/api/auth/password-reset/route');
    for (let i = 0; i < PASSWORD_RESET_GLOBAL_DAILY_LIMIT + 5; i++) {
      const res = await POST(post('/api/auth/password-reset', { email: `ghost${i}@example.com` }, { 'x-vercel-forwarded-for': `10.1.${i}.1` }));
      expect(res.status).toBe(200);
    }
    await flushAfter();

    // A real account still gets its email.
    auth.generatePasswordResetLink.mockResolvedValue(link);
    const res = await POST(post('/api/auth/password-reset', { email: 'real@example.com' }, { 'x-vercel-forwarded-for': '10.8.8.8' }));
    expect(res.status).toBe(200);
    await flushAfter();
    expect(sent.sendEmail).toHaveBeenCalledTimes(1);
    expect(sent.sendEmail.mock.calls[0][0].to).toBe('real@example.com');
  });

  it('gives the global unit back when the email is not sent', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    auth.generatePasswordResetLink.mockResolvedValue(link);
    sent.sendEmail.mockResolvedValue({ ok: false, reason: 'quota', definite: true });
    const data = await import('@/server/data');
    const release = vi.spyOn(data.usage, 'release');
    const { POST } = await import('@/app/api/auth/password-reset/route');
    await POST(post('/api/auth/password-reset', { email: 'a@example.com' }, { 'x-vercel-forwarded-for': '10.7.7.7' }));
    await flushAfter();
    expect(release).toHaveBeenCalledWith({ kind: 'global', id: 'password-reset' }, 'passwordReset');
  });

  it('keeps the global unit when the send threw or timed out (it may have been delivered)', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    auth.generatePasswordResetLink.mockResolvedValue(link);
    const data = await import('@/server/data');
    const release = vi.spyOn(data.usage, 'release');
    const { POST } = await import('@/app/api/auth/password-reset/route');

    sent.sendEmail.mockResolvedValueOnce({ ok: false, reason: 'error', error: 'send_failed', definite: false });
    await POST(post('/api/auth/password-reset', { email: 'a@example.com' }, { 'x-vercel-forwarded-for': '10.7.7.8' }));
    await flushAfter();
    sent.sendEmail.mockRejectedValueOnce(new Error('boom'));
    await POST(post('/api/auth/password-reset', { email: 'b@example.com' }, { 'x-vercel-forwarded-for': '10.7.7.9' }));
    await flushAfter();
    expect(release).not.toHaveBeenCalledWith({ kind: 'global', id: 'password-reset' }, 'passwordReset');
    const count = await data.usage.peek({ kind: 'global', id: 'password-reset' }, 'passwordReset');
    expect(count).toBe(2);
  });

  it('gives the global unit back on a Resend error response', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    auth.generatePasswordResetLink.mockResolvedValue(link);
    sent.sendEmail.mockResolvedValue({ ok: false, reason: 'error', error: 'validation_error', definite: true });
    const data = await import('@/server/data');
    const { POST } = await import('@/app/api/auth/password-reset/route');
    await POST(post('/api/auth/password-reset', { email: 'a@example.com' }, { 'x-vercel-forwarded-for': '10.7.7.10' }));
    await flushAfter();
    expect(await data.usage.peek({ kind: 'global', id: 'password-reset' }, 'passwordReset')).toBe(0);
  });

  it(`checks a global lookup ceiling (${PASSWORD_RESET_LOOKUP_GLOBAL_DAILY_LIMIT}/day) before generatePasswordResetLink`, async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    auth.generatePasswordResetLink.mockRejectedValue(Object.assign(new Error('nope'), { code: 'auth/user-not-found' }));
    const data = await import('@/server/data');
    const lookups = { kind: 'global', id: 'password-reset-lookup' } as const;
    for (let i = 0; i < PASSWORD_RESET_LOOKUP_GLOBAL_DAILY_LIMIT - 1; i++) {
      await data.usage.checkAndIncrement(lookups, PASSWORD_RESET_LOOKUP_GLOBAL_DAILY_LIMIT, 'passwordReset');
    }
    const { POST } = await import('@/app/api/auth/password-reset/route');
    await POST(post('/api/auth/password-reset', { email: 'last@example.com' }, { 'x-vercel-forwarded-for': '10.6.0.1' }));
    await flushAfter();
    expect(auth.generatePasswordResetLink).toHaveBeenCalledTimes(1);

    // Ceiling reached: same generic answer, but no more lookups (and no email) today.
    auth.generatePasswordResetLink.mockResolvedValue(link);
    const res = await POST(post('/api/auth/password-reset', { email: 'real@example.com' }, { 'x-vercel-forwarded-for': '10.6.0.2' }));
    expect(res.status).toBe(200);
    await flushAfter();
    expect(auth.generatePasswordResetLink).toHaveBeenCalledTimes(1);
    expect(sent.sendEmail).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('lookup ceiling'));
  });

  it('one IPv6 /64 cannot rotate addresses to get fresh per-IP allowances', async () => {
    auth.generatePasswordResetLink.mockRejectedValue(Object.assign(new Error('nope'), { code: 'auth/user-not-found' }));
    const { POST } = await import('@/app/api/auth/password-reset/route');
    const statuses: number[] = [];
    for (let i = 1; i <= 20; i++) {
      const res = await POST(
        post('/api/auth/password-reset', { email: `ghost${i}@example.com` }, { 'x-vercel-forwarded-for': `2001:db8:1:1::${i.toString(16)}` }),
      );
      statuses.push(res.status);
    }
    await flushAfter();
    expect(statuses.filter((s) => s === 200)).toHaveLength(PASSWORD_RESET_DAILY_LIMIT_PER_IP);
    expect(statuses.filter((s) => s === 429)).toHaveLength(20 - PASSWORD_RESET_DAILY_LIMIT_PER_IP);
    expect(auth.generatePasswordResetLink).toHaveBeenCalledTimes(PASSWORD_RESET_DAILY_LIMIT_PER_IP);
  });

  it('200 lookups for unknown addresses from many networks do not block a real account', async () => {
    auth.generatePasswordResetLink.mockImplementation(async (email: string) => {
      if (email === 'victim@example.com') return link;
      throw Object.assign(new Error('nope'), { code: 'auth/user-not-found' });
    });
    sent.sendEmail.mockResolvedValue({ ok: true, id: 'e1' });
    const { POST } = await import('@/app/api/auth/password-reset/route');
    for (let i = 0; i < 200; i++) {
      const res = await POST(
        post('/api/auth/password-reset', { email: `ghost${i}@example.com` }, { 'x-vercel-forwarded-for': `2001:db8:${i.toString(16)}:1::1` }),
      );
      expect(res.status).toBe(200);
    }
    await flushAfter();
    await POST(post('/api/auth/password-reset', { email: 'victim@example.com' }, { 'x-vercel-forwarded-for': '203.0.113.7' }));
    await flushAfter();
    expect(sent.sendEmail).toHaveBeenCalledTimes(1);
    expect(sent.sendEmail).toHaveBeenCalledWith(expect.objectContaining({ to: 'victim@example.com' }));
  });

  it('skips the lookup when the lookup counter is unavailable', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const data = await import('@/server/data');
    const { POST } = await import('@/app/api/auth/password-reset/route');
    const res = await POST(post('/api/auth/password-reset', { email: 'a@example.com' }, { 'x-vercel-forwarded-for': '10.6.1.1' }));
    expect(res.status).toBe(200);
    vi.spyOn(data.usage, 'checkAndIncrement').mockRejectedValue(new Error('firestore down'));
    await flushAfter();
    expect(auth.generatePasswordResetLink).not.toHaveBeenCalled();
  });

  it('fails closed when the counters are unavailable', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const data = await import('@/server/data');
    vi.spyOn(data.usage, 'checkAndIncrement').mockRejectedValue(new Error('firestore down'));
    const { POST } = await import('@/app/api/auth/password-reset/route');
    const res = await POST(post('/api/auth/password-reset', { email: 'a@b.co' }, { 'x-vercel-forwarded-for': '1.1.1.1' }));
    expect(res.status).toBe(429);
    expect(afterTasks).toHaveLength(0);
  });

  it('validates the email and requires CSRF', async () => {
    const { POST } = await import('@/app/api/auth/password-reset/route');
    expect((await POST(post('/api/auth/password-reset', { email: 'not-an-email' }))).status).toBe(400);
    expect((await POST(post('/api/auth/password-reset', { email: 'a@b.co' }, { origin: 'https://evil.example' }))).status).toBe(403);
  });
});

describe('POST /api/auth/verify-email', () => {
  it('requires a session', async () => {
    const { POST } = await import('@/app/api/auth/verify-email/route');
    expect((await POST(post('/api/auth/verify-email', { locale: 'es' }))).status).toBe(401);
  });

  it('sends a verification email to the signed-in user', async () => {
    auth.verifySessionCookie.mockResolvedValue({ uid: 'u9', email: 'v@example.com', firebase: {} });
    auth.getUser.mockResolvedValue({ uid: 'u9', email: 'v@example.com', emailVerified: false, displayName: 'Vi', providerData: [] });
    auth.generateEmailVerificationLink.mockResolvedValue(
      'https://analytics-profile.firebaseapp.com/__/auth/action?mode=verifyEmail&oobCode=V1',
    );
    const { POST } = await import('@/app/api/auth/verify-email/route');
    const res = await POST(post('/api/auth/verify-email', { locale: 'es' }, { cookie: `creatix_csrf=${CSRF}; __session=s9` }));
    expect(res.status).toBe(200);
    expect(sent.sendEmail.mock.calls[0][0].text).toContain('/es/auth/action?mode=verifyEmail&oobCode=V1');
  });
});

describe('CSRF parity on every state-changing route', () => {
  const routes = [
    ['/api/auth/session', () => import('@/app/api/auth/session/route'), 'POST'],
    ['/api/auth/logout', () => import('@/app/api/auth/logout/route'), 'POST'],
    ['/api/auth/delete', () => import('@/app/api/auth/delete/route'), 'POST'],
    ['/api/auth/profile', () => import('@/app/api/auth/profile/route'), 'POST'],
    ['/api/auth/password-reset', () => import('@/app/api/auth/password-reset/route'), 'POST'],
    ['/api/auth/verify-email', () => import('@/app/api/auth/verify-email/route'), 'POST'],
    ['/api/history', () => import('@/app/api/history/route'), 'POST'],
    ['/api/history', () => import('@/app/api/history/route'), 'PATCH'],
    ['/api/history', () => import('@/app/api/history/route'), 'DELETE'],
    ['/api/feedback', () => import('@/app/api/feedback/route'), 'POST'],
  ] as const;

  const call = async (path: string, load: () => Promise<unknown>, method: string, headers: Record<string, string>) => {
    const mod = (await load()) as Record<string, (r: Request) => Promise<Response>>;
    const base = {
      'content-type': 'application/json',
      origin: ORIGIN,
      'x-csrf-token': CSRF,
      cookie: `creatix_csrf=${CSRF}; __session=s`,
    };
    return mod[method](new Request(`${ORIGIN}${path}`, { method, headers: { ...base, ...headers }, body: '{}' }));
  };

  it.each(routes)('%s %s rejects cross-origin (403), non-JSON (415) and token-less (403) requests', async (path, load, method) => {
    auth.verifySessionCookie.mockResolvedValue({ uid: 'u1', firebase: {} });
    expect((await call(path, load, method, { origin: 'https://evil.example' })).status).toBe(403);
    expect((await call(path, load, method, { 'content-type': 'text/plain' })).status).toBe(415);
    expect((await call(path, load, method, { 'x-csrf-token': 'z'.repeat(43) })).status).toBe(403);
    expect(auth.revokeRefreshTokens).not.toHaveBeenCalled();
    expect(auth.deleteUser).not.toHaveBeenCalled();
    expect(auth.updateUser).not.toHaveBeenCalled();
  });

  it('issues the CSRF cookie for the whole site (path /)', async () => {
    const { GET } = await import('@/app/api/auth/csrf/route');
    const cookie = (await GET(new Request(`${ORIGIN}/api/auth/csrf`))).headers.get('set-cookie') ?? '';
    expect(cookie).toMatch(/Path=\/(;|$)/);
  });
});

describe('session verification cache and revocation', () => {
  const get = (cookie: string) => new Request(`${ORIGIN}/api/history`, { headers: { cookie: `__session=${cookie}` } });

  it('logout evicts every cached verification of the uid', async () => {
    auth.verifySessionCookie.mockResolvedValue({ uid: 'u1', firebase: {} });
    const session = await import('@/server/auth/session');
    session.__resetSessionCache();
    // Two cookies of the same user, cached by reads.
    expect(await session.getCurrentUser(get('phone'))).toMatchObject({ uid: 'u1' });
    expect(await session.getCurrentUser(get('laptop'))).toMatchObject({ uid: 'u1' });
    expect(auth.verifySessionCookie).toHaveBeenCalledTimes(2);

    const { POST } = await import('@/app/api/auth/logout/route');
    await POST(post('/api/auth/logout', {}, { cookie: `creatix_csrf=${CSRF}; __session=phone` }));
    expect(auth.revokeRefreshTokens).toHaveBeenCalledWith('u1');

    // Firebase now rejects the other cookie; the cache must not hide that.
    auth.verifySessionCookie.mockRejectedValue(Object.assign(new Error('revoked'), { code: 'auth/session-cookie-revoked' }));
    await expect(session.getCurrentUser(get('laptop'))).resolves.toBeNull();
  });

  it('rejects entries cached before a revocation, even on reads', async () => {
    let t = 1_000_000;
    const session = await import('@/server/auth/session');
    session.__resetSessionCache(() => t);
    auth.verifySessionCookie.mockResolvedValue({ uid: 'u2', firebase: {} });
    await session.getCurrentUser(get('c1'));
    t += 10;
    session.revokeCachedSessions('u2');
    t += 10;
    auth.verifySessionCookie.mockRejectedValue(Object.assign(new Error('revoked'), { code: 'auth/session-cookie-revoked' }));
    await expect(session.getCurrentUser(get('c1'))).resolves.toBeNull();
  });

  it('mutating requests always skip the cache', async () => {
    const session = await import('@/server/auth/session');
    session.__resetSessionCache();
    auth.verifySessionCookie.mockResolvedValue({ uid: 'u3', firebase: {} });
    await session.getCurrentUser(get('m'));
    await session.getCurrentUser(get('m'));
    expect(auth.verifySessionCookie).toHaveBeenCalledTimes(1);
    const mutation = new Request(`${ORIGIN}/api/history`, { method: 'DELETE', headers: { cookie: '__session=m' } });
    await session.getCurrentUser(mutation);
    await session.getCurrentUser(mutation);
    expect(auth.verifySessionCookie).toHaveBeenCalledTimes(3);
    expect(session.VERIFY_CACHE_TTL_MS).toBeLessThanOrEqual(60_000);
  });
});

describe('POST /api/auth/delete', () => {
  const recent = () => ({ uid: 'u1', auth_time: nowSeconds() });

  async function seed() {
    const data = await import('@/server/data');
    await data.history.upsert('u1', { channel_id: 'UCa', channel_title: 'A', search_url: 'u' });
    await data.history.upsert('u2', { channel_id: 'UCa', channel_title: 'A', search_url: 'u' });
    return data;
  }

  it('deletes the user data, then the Firebase user, and clears the cookies', async () => {
    auth.verifySessionCookie.mockResolvedValue({ uid: 'u1', firebase: {} });
    auth.verifyIdToken.mockResolvedValue(recent());
    const data = await seed();
    const { POST } = await import('@/app/api/auth/delete/route');
    const res = await POST(post('/api/auth/delete', { idToken: 't' }, { cookie: `creatix_csrf=${CSRF}; __session=s` }));
    expect(res.status).toBe(200);
    expect(auth.deleteUser).toHaveBeenCalledWith('u1');
    await expect(data.history.list('u1')).resolves.toEqual([]);
    expect(await data.history.list('u2')).toHaveLength(1);
    expect(res.headers.getSetCookie().find((c) => c.startsWith('__session='))).toMatch(/Max-Age=0/);
  });

  it('fails closed: keeps the Firebase user when the data cannot be deleted', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    auth.verifySessionCookie.mockResolvedValue({ uid: 'u1', firebase: {} });
    auth.verifyIdToken.mockResolvedValue(recent());
    const data = await seed();
    vi.spyOn(data.accountData, 'deleteUserData').mockRejectedValue(new Error('firestore down'));
    const { POST } = await import('@/app/api/auth/delete/route');
    const res = await POST(post('/api/auth/delete', { idToken: 't' }, { cookie: `creatix_csrf=${CSRF}; __session=s` }));
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: 'delete_failed' });
    expect(auth.deleteUser).not.toHaveBeenCalled();
    expect(res.headers.getSetCookie()).toEqual([]);
  });

  it('requires a recent sign-in of the same user', async () => {
    auth.verifySessionCookie.mockResolvedValue({ uid: 'u1', firebase: {} });
    auth.verifyIdToken.mockResolvedValue({ uid: 'other', auth_time: nowSeconds() });
    const { POST } = await import('@/app/api/auth/delete/route');
    const res = await POST(post('/api/auth/delete', { idToken: 't' }, { cookie: `creatix_csrf=${CSRF}; __session=s` }));
    expect(res.status).toBe(403);
    expect(auth.deleteUser).not.toHaveBeenCalled();
  });
});


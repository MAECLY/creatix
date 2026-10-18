import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PASSWORD_RESET_DAILY_LIMIT_PER_EMAIL, PASSWORD_RESET_DAILY_LIMIT_PER_IP } from '@/config/limits';

const auth = vi.hoisted(() => ({
  verifyIdToken: vi.fn(),
  createSessionCookie: vi.fn(),
  verifySessionCookie: vi.fn(),
  revokeRefreshTokens: vi.fn(),
  generatePasswordResetLink: vi.fn(),
  generateEmailVerificationLink: vi.fn(),
  getUser: vi.fn(),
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
    const res = await POST(post('/api/auth/password-reset', { email: 'Ana@Example.com', locale: 'en' }, { 'x-forwarded-for': '1.1.1.1' }));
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
    const res = await POST(post('/api/auth/password-reset', { email: 'ghost@example.com' }, { 'x-forwarded-for': '1.1.1.2' }));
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
    const res = await POST(post('/api/auth/password-reset', { email: 'slow@example.com' }, { 'x-forwarded-for': '1.1.1.3' }));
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
      const res = await POST(post('/api/auth/password-reset', { email: 'x@example.com' }, { 'x-forwarded-for': `2.2.2.${i}` }));
      expect(res.status).toBe(200);
    }
    const limited = await POST(post('/api/auth/password-reset', { email: 'X@example.com' }, { 'x-forwarded-for': '2.2.2.99' }));
    expect(limited.status).toBe(429);
  });

  it(`rate limits per IP (${PASSWORD_RESET_DAILY_LIMIT_PER_IP}/day)`, async () => {
    auth.generatePasswordResetLink.mockRejectedValue(Object.assign(new Error('nope'), { code: 'auth/user-not-found' }));
    const { POST } = await import('@/app/api/auth/password-reset/route');
    for (let i = 0; i < PASSWORD_RESET_DAILY_LIMIT_PER_IP; i++) {
      const res = await POST(post('/api/auth/password-reset', { email: `u${i}@example.com` }, { 'x-forwarded-for': '3.3.3.3' }));
      expect(res.status).toBe(200);
    }
    const limited = await POST(post('/api/auth/password-reset', { email: 'other@example.com' }, { 'x-forwarded-for': '3.3.3.3' }));
    expect(limited.status).toBe(429);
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

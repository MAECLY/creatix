import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { PASSWORD_RESET_DAILY_LIMIT_PER_EMAIL } from '@/config/limits';
import { applyOobCode, clearAccounts, listOobCodes, PROJECT_ID, signIn, signUp, sleep, uniqueEmail } from './emulator';

/**
 * The auth API routes against the real Firebase Auth emulator: real ID
 * tokens, real session cookies, real revocation. Route handlers are called
 * directly with `Request` objects.
 */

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

process.env.FIREBASE_PROJECT_ID = PROJECT_ID;
process.env.APP_URL = 'http://localhost:3000';

const ORIGIN = 'http://localhost:3000';
const CSRF = 'k'.repeat(43);
const PASSWORD = 'Sup3r-secret!';

type Routes = {
  session: typeof import('@/app/api/auth/session/route');
  logout: typeof import('@/app/api/auth/logout/route');
  reset: typeof import('@/app/api/auth/password-reset/route');
  verify: typeof import('@/app/api/auth/verify-email/route');
  profile: typeof import('@/app/api/auth/profile/route');
  remove: typeof import('@/app/api/auth/delete/route');
  history: typeof import('@/app/api/history/route');
};
let routes: Routes;

beforeAll(async () => {
  await clearAccounts();
  routes = {
    session: await import('@/app/api/auth/session/route'),
    logout: await import('@/app/api/auth/logout/route'),
    reset: await import('@/app/api/auth/password-reset/route'),
    verify: await import('@/app/api/auth/verify-email/route'),
    profile: await import('@/app/api/auth/profile/route'),
    remove: await import('@/app/api/auth/delete/route'),
    history: await import('@/app/api/history/route'),
  };
});

beforeEach(() => {
  // Email transport logs without RESEND_API_KEY; keep the output readable.
  vi.spyOn(console, 'info').mockImplementation(() => {});
});

function post(path: string, body: unknown, { cookie = '', origin = ORIGIN, ip }: { cookie?: string; origin?: string; ip?: string } = {}) {
  return new Request(`${ORIGIN}${path}`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      origin,
      'x-csrf-token': CSRF,
      cookie: [`creatix_csrf=${CSRF}`, cookie].filter(Boolean).join('; '),
      ...(ip ? { 'x-forwarded-for': ip } : {}),
    },
    body: JSON.stringify(body),
  });
}

function get(path: string, cookie = '') {
  return new Request(`${ORIGIN}${path}`, { headers: cookie ? { cookie } : {} });
}

function sessionCookieFrom(res: Response): string {
  const header = res.headers.getSetCookie().find((c) => c.startsWith('__session='));
  if (!header) throw new Error('no __session cookie set');
  return header.split(';')[0];
}

async function signedInUser(displayName?: string) {
  const email = uniqueEmail();
  const { idToken, localId } = await signUp(email, PASSWORD, displayName);
  const res = await routes.session.POST(post('/api/auth/session', { idToken }));
  expect(res.status).toBe(200);
  return { email, uid: localId, cookie: sessionCookieFrom(res) };
}

describe('/api/auth/session', () => {
  it('turns an emulator ID token into a session cookie that identifies the user', async () => {
    const { email, uid, cookie } = await signedInUser('Ana');
    const res = await routes.session.GET(get('/api/auth/session', cookie));
    expect(await res.json()).toEqual({
      user: expect.objectContaining({ uid, email, displayName: 'Ana', emailVerified: false, providerIds: ['password'] }),
    });
  });

  it('rejects a forged ID token', async () => {
    const res = await routes.session.POST(post('/api/auth/session', { idToken: 'eyJhbGciOiJub25lIn0.e30.' }));
    expect(res.status).toBe(401);
    expect(res.headers.getSetCookie().some((c) => c.startsWith('__session='))).toBe(false);
  });

  it('rejects a cross-origin POST even with a valid token', async () => {
    const { idToken } = await signUp(uniqueEmail(), PASSWORD);
    const res = await routes.session.POST(post('/api/auth/session', { idToken }, { origin: 'https://evil.example' }));
    expect(res.status).toBe(403);
  });

  it('treats a missing or forged cookie as anonymous', async () => {
    expect(await (await routes.session.GET(get('/api/auth/session'))).json()).toEqual({ user: null });
    expect(await (await routes.session.GET(get('/api/auth/session', '__session=forged.cookie.value'))).json()).toEqual({ user: null });
  });

  it('protects session-only APIs (history) from missing and forged cookies', async () => {
    const history = (cookie = '') => routes.history.GET(new NextRequest(get('/api/history', cookie)));
    expect((await history()).status).toBe(401);
    expect((await history('__session=forged')).status).toBe(401);
    const { cookie } = await signedInUser();
    expect((await history(cookie)).status).toBe(200);
  });
});

describe('/api/auth/logout', () => {
  it('clears the cookie and revokes every session of the user', async () => {
    const email = uniqueEmail();
    const { idToken } = await signUp(email, PASSWORD);
    const first = sessionCookieFrom(await routes.session.POST(post('/api/auth/session', { idToken })));
    const second = sessionCookieFrom(
      await routes.session.POST(post('/api/auth/session', { idToken: (await signIn(email, PASSWORD)).idToken })),
    );

    // Revocation has one-second granularity (tokensValidAfterTime).
    await sleep(1100);
    const res = await routes.logout.POST(post('/api/auth/logout', {}, { cookie: first }));
    expect(res.status).toBe(200);
    expect(res.headers.getSetCookie().find((c) => c.startsWith('__session='))).toMatch(/Max-Age=0/);

    expect(await (await routes.session.GET(get('/api/auth/session', first))).json()).toEqual({ user: null });
    expect(await (await routes.session.GET(get('/api/auth/session', second))).json()).toEqual({ user: null });
  });
});

describe('/api/auth/password-reset', () => {
  it('generates a reset code for an existing account and answers generically', async () => {
    const email = uniqueEmail('reset');
    await signUp(email, PASSWORD);
    const res = await routes.reset.POST(post('/api/auth/password-reset', { email, locale: 'en' }, { ip: '10.0.0.1' }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    await flushAfter();
    const codes = (await listOobCodes()).filter((c) => c.email === email && c.requestType === 'PASSWORD_RESET');
    expect(codes.length).toBeGreaterThan(0);
  });

  it('gives the same answer for an unknown address', async () => {
    const email = uniqueEmail('ghost');
    const res = await routes.reset.POST(post('/api/auth/password-reset', { email }, { ip: '10.0.0.2' }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    await flushAfter();
    expect((await listOobCodes()).some((c) => c.email === email)).toBe(false);
  });

  it('rate limits per address', async () => {
    const email = uniqueEmail('limited');
    for (let i = 0; i < PASSWORD_RESET_DAILY_LIMIT_PER_EMAIL; i++) {
      expect((await routes.reset.POST(post('/api/auth/password-reset', { email }, { ip: `10.1.0.${i}` }))).status).toBe(200);
    }
    expect((await routes.reset.POST(post('/api/auth/password-reset', { email }, { ip: '10.1.0.99' }))).status).toBe(429);
  });
});

describe('/api/auth/verify-email', () => {
  it('sends a verification code; applying it marks the account verified', async () => {
    const { email, cookie } = await signedInUser();
    const res = await routes.verify.POST(post('/api/auth/verify-email', { locale: 'es' }, { cookie }));
    expect(res.status).toBe(200);

    const code = (await listOobCodes()).reverse().find((c) => c.email === email && c.requestType === 'VERIFY_EMAIL');
    expect(code).toBeDefined();
    await applyOobCode(code!.oobCode);

    const session = await (await routes.session.GET(get('/api/auth/session', cookie))).json();
    expect(session.user.emailVerified).toBe(true);
  });

  it('requires a session', async () => {
    expect((await routes.verify.POST(post('/api/auth/verify-email', {}))).status).toBe(401);
  });
});

describe('/api/auth/profile and /api/auth/delete', () => {
  it('updates the display name', async () => {
    const { cookie } = await signedInUser('Old');
    const res = await routes.profile.POST(post('/api/auth/profile', { displayName: '  New   Name ' }, { cookie }));
    expect(res.status).toBe(200);
    expect((await res.json()).user.displayName).toBe('New Name');
  });

  it('deletes the account only with a fresh token for the same user', async () => {
    const { email, cookie } = await signedInUser();
    const other = await signUp(uniqueEmail(), PASSWORD);

    expect((await routes.remove.POST(post('/api/auth/delete', {}, { cookie }))).status).toBe(401);
    expect((await routes.remove.POST(post('/api/auth/delete', { idToken: other.idToken }, { cookie }))).status).toBe(403);

    const { idToken } = await signIn(email, PASSWORD);
    const res = await routes.remove.POST(post('/api/auth/delete', { idToken }, { cookie }));
    expect(res.status).toBe(200);
    await expect(signIn(email, PASSWORD)).rejects.toThrow(/EMAIL_NOT_FOUND|INVALID_LOGIN_CREDENTIALS/);
    expect(await (await routes.session.GET(get('/api/auth/session', cookie))).json()).toEqual({ user: null });
  });
});

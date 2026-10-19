import { test as base, expect, type Page } from '@playwright/test';
import en from '../../src/messages/en.json' with { type: 'json' };
import es from '../../src/messages/es.json' with { type: 'json' };

/**
 * Full auth journeys against the Firebase Auth emulator. Emails are not sent
 * (no RESEND_API_KEY); the action codes are read from the emulator's
 * `/emulator/v1/projects/{id}/oobCodes` endpoint instead.
 */

const PROJECT_ID = 'demo-creatix';
const EMULATOR = `http://${process.env.FIREBASE_AUTH_EMULATOR_HOST ?? '127.0.0.1:9099'}`;
const PASSWORD = 'Sup3r-secret!';
const NEW_PASSWORD = 'An0ther-secret!';

type OobCode = { email: string; requestType: string; oobCode: string };

async function latestOobCode(email: string, requestType: 'VERIFY_EMAIL' | 'PASSWORD_RESET'): Promise<string> {
  for (let attempt = 0; attempt < 20; attempt++) {
    const res = await fetch(`${EMULATOR}/emulator/v1/projects/${PROJECT_ID}/oobCodes`);
    const { oobCodes = [] } = (await res.json()) as { oobCodes?: OobCode[] };
    const match = oobCodes.filter((c) => c.email === email && c.requestType === requestType).pop();
    if (match) return match.oobCode;
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`no ${requestType} code for ${email}`);
}

const test = base.extend<{ errors: string[] }>({
  errors: async ({ page, baseURL }, provide) => {
    const errors: string[] = [];
    const allowed = new Set([new URL(baseURL!).origin, new URL(EMULATOR).origin]);
    // Hermetic: only the app and the Auth emulator.
    await page.route((url) => !allowed.has(url.origin), (route) => route.abort());
    page.on('pageerror', (err) => errors.push(err.message));
    await provide(errors);
  },
});

const uniqueEmail = (prefix: string) => `${prefix}.${Date.now()}.${Math.floor(Math.random() * 1e6)}@example.com`;

async function login(page: Page, email: string, password: string, redirectTo = '/profile/settings') {
  await page.goto(`/es/auth/login?redirectTo=${encodeURIComponent(redirectTo)}`);
  await page.locator('#email').fill(email);
  await page.locator('#password').fill(password);
  await page.getByRole('button', { name: es.auth.loginButton, exact: true }).click();
}

test.describe('auth with the Firebase emulator', () => {
  test('register -> verify email -> profile -> sign out -> sign in', async ({ page, errors }) => {
    const email = uniqueEmail('journey');

    // Register (password rules + terms).
    await page.goto('/es/auth/register');
    await page.locator('#fullName').fill('Ana Prueba');
    await page.locator('#email').fill(email);
    await page.locator('#password').fill('weak');
    await page.locator('#confirmPassword').fill('weak');
    await page.getByRole('button', { name: es.auth.registerButton, exact: true }).click();
    await expect(page.getByRole('alert').filter({ hasText: es.auth.passwordTooWeak })).toBeVisible();

    await page.locator('#password').fill(PASSWORD);
    await page.locator('#confirmPassword').fill(PASSWORD);
    await page.getByRole('button', { name: es.auth.registerButton, exact: true }).click();
    await expect(page.getByRole('alert').filter({ hasText: es.auth.mustAcceptTerms })).toBeVisible();

    await page.locator('input[name="acceptTerms"]').check();
    await page.getByRole('button', { name: es.auth.registerButton, exact: true }).click();

    // Verify-email notice, signed in but unverified.
    await expect(page).toHaveURL(/\/es\/auth\/verify-email/);
    await expect(page.getByTestId('verify-email-notice')).toContainText(email);
    const cookies = await page.context().cookies();
    const session = cookies.find((c) => c.name === '__session');
    expect(session?.httpOnly).toBe(true);
    expect(session?.sameSite).toBe('Lax');

    // Open the emailed link (code read from the emulator).
    const verifyCode = await latestOobCode(email, 'VERIFY_EMAIL');
    await page.goto(`/es/auth/action?mode=verifyEmail&oobCode=${verifyCode}`);
    await expect(page.getByTestId('auth-action')).toHaveAttribute('data-step', 'verified');

    // Profile shows the account, verified.
    await page.goto('/es/profile/settings');
    await expect(page.getByTestId('profile-email')).toHaveText(email);
    await expect(page.getByTestId('email-verified-status')).toHaveText(es.profile.account.verified);
    await expect(page.getByRole('button', { name: es.nav.userMenu })).toBeVisible();

    // Sign out everywhere -> profile is protected again.
    await page.getByRole('button', { name: es.profile.sessions.signOutEverywhere }).click();
    await expect(page).toHaveURL(/\/es\/?$/);
    expect((await page.context().cookies()).some((c) => c.name === '__session' && c.value)).toBe(false);
    await page.goto('/es/profile/settings');
    await expect(page).toHaveURL(/\/es\/auth\/login\?redirectTo=%2Fprofile%2Fsettings$/);

    // Sign in again and land on the requested page.
    await login(page, email, PASSWORD);
    await expect(page).toHaveURL(/\/es\/profile\/settings$/);
    await expect(page.getByTestId('profile-email')).toHaveText(email);
    expect(errors).toEqual([]);
  });

  test('wrong password shows an error and no session', async ({ page }) => {
    await login(page, uniqueEmail('nobody'), 'Wrong-pass1');
    await expect(page.getByRole('alert').filter({ hasText: es.auth.errors.invalidCredential })).toBeVisible();
    expect((await page.context().cookies()).some((c) => c.name === '__session')).toBe(false);
  });

  test('forgot password -> reset link -> sign in with the new password', async ({ page, request }) => {
    const email = uniqueEmail('reset');
    const signUp = await request.post(`${EMULATOR}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-api-key`, {
      data: { email, password: PASSWORD, returnSecureToken: true },
    });
    expect(signUp.ok()).toBe(true);

    await page.goto('/en/auth/forgot-password');
    await page.locator('#email').fill(email);
    await page.getByRole('button', { name: en.auth.forgotPassword.sendLink }).click();
    await expect(page.getByRole('status').filter({ hasText: en.auth.forgotPassword.success })).toBeVisible();

    const code = await latestOobCode(email, 'PASSWORD_RESET');
    await page.goto(`/en/auth/action?mode=resetPassword&oobCode=${code}`);
    await expect(page.getByTestId('auth-action')).toHaveAttribute('data-step', 'resetForm');
    await page.locator('#password').fill(NEW_PASSWORD);
    await page.locator('#confirmPassword').fill(NEW_PASSWORD);
    await page.getByRole('button', { name: en.auth.resetPassword.submit }).click();
    await expect(page.getByTestId('auth-action')).toHaveAttribute('data-step', 'resetDone');

    await login(page, email, NEW_PASSWORD);
    await expect(page).toHaveURL(/\/es\/profile\/settings$/);
  });
});

test.describe('permissions', () => {
  test('profile redirects anonymous visitors to the localized login', async ({ page }) => {
    await page.goto('/en/profile/settings?tab=x');
    await expect(page).toHaveURL(/\/en\/auth\/login\?redirectTo=%2Fprofile%2Fsettings%3Ftab%3Dx$/);
  });

  test('a forged session cookie does not open the profile', async ({ page, context, baseURL }) => {
    await context.addCookies([{ name: '__session', value: 'forged.session.cookie', url: baseURL! }]);
    await page.goto('/es/profile');
    await expect(page).toHaveURL(/\/es\/auth\/login\?redirectTo=%2Fprofile$/);
  });

  test('APIs reject missing and forged session cookies', async ({ request }) => {
    expect((await request.get('/api/history')).status()).toBe(401);
    expect((await request.get('/api/history', { headers: { cookie: '__session=forged' } })).status()).toBe(401);
    const session = await request.get('/api/auth/session', { headers: { cookie: '__session=forged' } });
    expect(await session.json()).toEqual({ user: null });
  });

  test('cross-origin session POSTs are rejected', async ({ request, baseURL }) => {
    const csrf = await request.get('/api/auth/csrf');
    const { csrfToken } = await csrf.json();
    const res = await request.post('/api/auth/session', {
      headers: { origin: 'https://evil.example', 'x-csrf-token': csrfToken },
      data: { idToken: 'whatever' },
    });
    expect(res.status()).toBe(403);

    // Same origin but no CSRF token: rejected too.
    const noToken = await request.post('/api/auth/session', {
      headers: { origin: baseURL! },
      data: { idToken: 'whatever' },
    });
    expect(noToken.status()).toBe(403);
  });
});

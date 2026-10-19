import { createHash, randomBytes } from 'node:crypto';
import { test as base, expect, type Page } from '@playwright/test';
import es from '../../src/messages/es.json' with { type: 'json' };

/**
 * Report subscriptions against the Auth + Firestore emulators: profile ->
 * add a report -> listed -> remove, and the one-click unsubscribe page. The
 * channel lookup goes to the YouTube fixture server.
 */

const PROJECT_ID = 'demo-creatix';
const AUTH_EMULATOR = `http://${process.env.FIREBASE_AUTH_EMULATOR_HOST ?? '127.0.0.1:9099'}`;
const FIRESTORE = `http://${process.env.FIRESTORE_EMULATOR_HOST ?? '127.0.0.1:8080'}`;
const DOCS = `${FIRESTORE}/v1/projects/${PROJECT_ID}/databases/(default)/documents`;
const ADMIN = { Authorization: 'Bearer owner', 'content-type': 'application/json' };
const PASSWORD = 'Sup3r-secret!';
const FIXTURE_ID = 'UCcreatixFixture000000001';
const FIXTURE_TITLE = 'Creatix Fixture Channel';

const test = base.extend<{ errors: string[] }>({
  errors: async ({ page, baseURL }, provide) => {
    const errors: string[] = [];
    const allowed = new Set([new URL(baseURL!).origin, new URL(AUTH_EMULATOR).origin]);
    await page.route((url) => !allowed.has(url.origin), (route) => route.abort());
    page.on('pageerror', (err) => errors.push(err.message));
    await provide(errors);
  },
});

const uniqueEmail = (prefix: string) => `${prefix}.${Date.now()}.${Math.floor(Math.random() * 1e6)}@example.com`;

async function createUser(email: string, verified: boolean): Promise<string> {
  const res = await fetch(`${AUTH_EMULATOR}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-api-key`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password: PASSWORD, returnSecureToken: true }),
  });
  const { localId } = (await res.json()) as { localId: string };
  if (verified) {
    const update = await fetch(`${AUTH_EMULATOR}/identitytoolkit.googleapis.com/v1/projects/${PROJECT_ID}/accounts:update`, {
      method: 'POST',
      headers: ADMIN,
      body: JSON.stringify({ localId, emailVerified: true }),
    });
    expect(update.ok).toBe(true);
  }
  return localId;
}

async function login(page: Page, email: string) {
  await page.goto(`/es/auth/login?redirectTo=${encodeURIComponent('/profile/reports')}`);
  await page.locator('#email').fill(email);
  await page.locator('#password').fill(PASSWORD);
  await page.getByRole('button', { name: es.auth.loginButton, exact: true }).click();
  await expect(page).toHaveURL(/\/es\/profile\/reports$/);
}

async function readDoc(path: string) {
  const res = await fetch(`${DOCS}/${path}`, { headers: ADMIN });
  if (res.status === 404) return null;
  return (await res.json()) as { fields?: Record<string, Record<string, unknown>> };
}

test.describe('email reports', () => {
  test('profile -> add a report -> listed -> remove', async ({ page, errors }) => {
    const email = uniqueEmail('reports');
    const uid = await createUser(email, true);
    await login(page, email);

    await expect(page.getByRole('heading', { name: es.profile.reports.title })).toBeVisible();
    await expect(page.getByTestId('reports-empty')).toHaveText(es.profile.reports.empty);

    await page.getByLabel(es.profile.reports.channelLabel).fill('https://www.youtube.com/@CreatixFixture');
    await page.locator('#reportFrequency').selectOption('monthly');
    const added = page.waitForResponse((r) => r.url().endsWith('/api/reports') && r.request().method() === 'POST');
    await page.getByRole('button', { name: es.profile.reports.add, exact: true }).click();
    expect((await added).status()).toBe(201);
    await expect(page.getByTestId('report-status')).toHaveText(es.profile.reports.added);

    const item = page.getByTestId('report-item');
    await expect(item).toHaveCount(1);
    await expect(item).toContainText(FIXTURE_TITLE);
    await expect(item.getByRole('combobox')).toHaveValue('monthly');

    const doc = await readDoc(`reports/${uid}/channels/${FIXTURE_ID}`);
    expect(doc?.fields?.frequency).toEqual({ stringValue: 'monthly' });
    expect(doc?.fields?.locale).toEqual({ stringValue: 'es' });
    expect(doc?.fields?.snapshot).toEqual({ nullValue: null });

    // Survives a reload (read back from Firestore).
    await page.reload();
    await expect(page.getByTestId('report-item')).toContainText(FIXTURE_TITLE);

    page.once('dialog', (dialog) => dialog.accept());
    const removed = page.waitForResponse((r) => r.url().includes('/api/reports?channelId=') && r.request().method() === 'DELETE');
    await page.getByTestId('report-item').getByRole('button', { name: es.profile.reports.remove }).click();
    expect((await removed).status()).toBe(200);
    await expect(page.getByTestId('reports-empty')).toBeVisible();
    await expect.poll(() => readDoc(`reports/${uid}/channels/${FIXTURE_ID}`)).toBeNull();
    expect(errors).toEqual([]);
  });

  test('an unverified account is asked to verify first', async ({ page }) => {
    const email = uniqueEmail('reports-unverified');
    await createUser(email, false);
    await login(page, email);
    await expect(page.getByText(es.profile.reports.verifyRequired)).toBeVisible();
    await expect(page.getByRole('button', { name: es.profile.reports.add, exact: true })).toBeDisabled();
  });

  test('one-click unsubscribe page works without login', async ({ page }) => {
    const token = randomBytes(32).toString('base64url');
    const hash = createHash('sha256').update(token).digest('hex');
    const path = `reports/someone/channels/${FIXTURE_ID}`;
    const seeded = await fetch(`${DOCS}/${path}`, {
      method: 'PATCH',
      headers: ADMIN,
      body: JSON.stringify({
        fields: {
          channelId: { stringValue: FIXTURE_ID },
          title: { stringValue: FIXTURE_TITLE },
          frequency: { stringValue: 'weekly' },
          locale: { stringValue: 'es' },
          nextSendAt: { timestampValue: '2030-01-01T00:00:00Z' },
          unsubscribeTokenHashes: { arrayValue: { values: [{ stringValue: hash }] } },
        },
      }),
    });
    expect(seeded.ok).toBe(true);

    await page.goto(`/api/reports/unsubscribe?token=${token}&lang=es`);
    await expect(page.getByTestId('unsubscribe-title')).toHaveText(es.emails.unsubscribe.title);
    await expect(page.getByText(FIXTURE_TITLE)).toBeVisible();
    // Opening the link changes nothing.
    expect(await readDoc(path)).not.toBeNull();

    await page.getByTestId('unsubscribe-confirm').click();
    await expect(page.getByTestId('unsubscribe-title')).toHaveText(es.emails.unsubscribe.doneTitle);
    await expect.poll(() => readDoc(path)).toBeNull();

    // The link is single use.
    await page.goto(`/api/reports/unsubscribe?token=${token}&lang=es`);
    await expect(page.getByTestId('unsubscribe-title')).toHaveText(es.emails.unsubscribe.invalidTitle);
  });
});

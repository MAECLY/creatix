import { createHmac } from 'node:crypto';
import { test as base, expect, type Page } from '@playwright/test';
import es from '../../src/messages/es.json' with { type: 'json' };

/**
 * Data journeys against the Auth + Firestore emulators. The YouTube Data API
 * is the local fixture server (`youtube-fixture.mjs`), so the analyzer runs
 * end to end: SSE route -> handle cache -> history in Firestore.
 */

const PROJECT_ID = 'demo-creatix';
const AUTH_EMULATOR = `http://${process.env.FIREBASE_AUTH_EMULATOR_HOST ?? '127.0.0.1:9099'}`;
const FIRESTORE = `http://${process.env.FIRESTORE_EMULATOR_HOST ?? '127.0.0.1:8080'}`;
const DOCS = `${FIRESTORE}/v1/projects/${PROJECT_ID}/databases/(default)/documents`;
// Emulator-only admin bypass for the REST API.
const ADMIN = { Authorization: 'Bearer owner', 'content-type': 'application/json' };
const PASSWORD = 'Sup3r-secret!';
const FIXTURE_URL = 'https://www.youtube.com/@CreatixFixture';
const FIXTURE_TITLE = 'Creatix Fixture Channel';
const FIXTURE_ID = 'UCcreatixFixture000000001';
/** Same salt as playwright.auth.config.ts passes to the server. */
const USAGE_HASH_SECRET = 'e2e-usage-secret';
const AUTHENTICATED_DAILY_ANALYSIS_LIMIT = 25;

const test = base.extend<{ errors: string[] }>({
  errors: async ({ page, baseURL }, provide) => {
    const errors: string[] = [];
    const allowed = new Set([new URL(baseURL!).origin, new URL(AUTH_EMULATOR).origin]);
    // Hermetic: only the app and the Auth emulator (the fixture API is server side).
    await page.route((url) => !allowed.has(url.origin), (route) => route.abort());
    page.on('pageerror', (err) => errors.push(err.message));
    await provide(errors);
  },
});

const uniqueEmail = (prefix: string) => `${prefix}.${Date.now()}.${Math.floor(Math.random() * 1e6)}@example.com`;

async function createUser(email: string): Promise<string> {
  const res = await fetch(`${AUTH_EMULATOR}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-api-key`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password: PASSWORD, returnSecureToken: true }),
  });
  const data = (await res.json()) as { localId: string };
  return data.localId;
}

async function login(page: Page, email: string) {
  await page.goto(`/es/auth/login?redirectTo=${encodeURIComponent('/')}`);
  await page.locator('#email').fill(email);
  await page.locator('#password').fill(PASSWORD);
  await page.getByRole('button', { name: es.auth.loginButton, exact: true }).click();
  await expect(page).toHaveURL(/\/es$/);
}

async function readDoc(path: string): Promise<{ fields?: Record<string, Record<string, unknown>> } | null> {
  const res = await fetch(`${DOCS}/${path}`, { headers: ADMIN });
  if (res.status === 404) return null;
  return res.json();
}

function usageDocId(uid: string): string {
  const hash = createHmac('sha256', USAGE_HASH_SECRET).update(`uid:${uid}`).digest('hex').slice(0, 32);
  const day = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  return `analysis_uid_${hash}_${day}`;
}

async function analyze(page: Page, url: string) {
  const input = page.getByRole('textbox', { name: es.home.placeholder });
  await input.fill(url);
  await page.getByRole('button', { name: es.home.analyze, exact: true }).click();
}

test.describe('history and limits on Firestore', () => {
  test('signed-in user analyzes a channel -> history -> bookmark -> delete', async ({ page, errors }) => {
    const email = uniqueEmail('history');
    const uid = await createUser(email);
    await login(page, email);

    // Analyze: the history entry is saved, then the list is refreshed.
    const saved = page.waitForResponse((r) => r.url().endsWith('/api/history') && r.request().method() === 'POST');
    const refreshed = page.waitForResponse(
      (r) => r.url().includes('/api/history') && r.request().method() === 'GET' && r.status() === 200,
    );
    await analyze(page, FIXTURE_URL);
    await expect(page.getByRole('heading', { name: FIXTURE_TITLE })).toBeVisible();
    expect((await saved).status()).toBe(200);
    await refreshed;

    // Stored in users/{uid}/history/{channelId}, identity only.
    const doc = await readDoc(`users/${uid}/history/${FIXTURE_ID}`);
    expect(doc?.fields?.title).toEqual({ stringValue: FIXTURE_TITLE });
    expect(Object.keys(doc?.fields ?? {}).sort()).toEqual(['bookmarked', 'channelId', 'lastSearchedAt', 'searchUrl', 'thumbnail', 'title']);
    // The handle was cached as handle -> id only.
    const cached = await readDoc('channelHandleCache/creatixfixture');
    expect(cached?.fields?.channelId).toEqual({ stringValue: FIXTURE_ID });

    // Bookmark from the channel banner.
    const bookmarked = page.waitForResponse((r) => r.url().endsWith('/api/history') && r.request().method() === 'PATCH');
    await page.getByRole('button', { name: 'Guardar', exact: true }).click();
    expect((await bookmarked).status()).toBe(200);
    await expect(page.getByRole('button', { name: 'Guardado', exact: true })).toBeVisible();
    expect((await readDoc(`users/${uid}/history/${FIXTURE_ID}`))?.fields?.bookmarked).toEqual({ booleanValue: true });

    // Back to the form: the recent searches list shows the channel.
    await page.getByRole('button', { name: es.common.clear }).click();
    await expect(page.getByRole('button', { name: new RegExp(FIXTURE_TITLE) }).first()).toBeVisible();

    // Delete it from the full history modal.
    await page.getByRole('button', { name: /Ver historial completo/ }).click();
    const deleted = page.waitForResponse((r) => r.url().includes('/api/history?id=') && r.request().method() === 'DELETE');
    await page.getByTitle('Eliminar del historial').first().click();
    expect((await deleted).status()).toBe(200);
    await expect.poll(async () => readDoc(`users/${uid}/history/${FIXTURE_ID}`)).toBeNull();

    const api = await page.request.get('/api/history');
    expect(await api.json()).toEqual({ history: [] });
    expect(errors).toEqual([]);
  });

  test('shows the daily limit message once the Firestore counter is used up', async ({ page }) => {
    const email = uniqueEmail('limit');
    const uid = await createUser(email);
    await login(page, email);

    // Use up today's allowance directly in the emulator (same doc id the server computes).
    const res = await fetch(`${DOCS}/usage/${usageDocId(uid)}`, {
      method: 'PATCH',
      headers: ADMIN,
      body: JSON.stringify({ fields: { count: { integerValue: String(AUTHENTICATED_DAILY_ANALYSIS_LIMIT) } } }),
    });
    expect(res.ok).toBe(true);

    const analysis = page.waitForResponse((r) => r.url().endsWith('/api/youtube') && r.request().method() === 'POST');
    await analyze(page, FIXTURE_URL);
    expect((await analysis).status()).toBe(429);
    await expect(page.getByTestId('daily-limit-message')).toHaveText(es.errors.dailyLimitReached);
    await expect(page.getByRole('heading', { name: FIXTURE_TITLE })).toHaveCount(0);
  });

  test('history and feedback mutations need the CSRF token', async ({ page, baseURL }) => {
    const email = uniqueEmail('csrf');
    await createUser(email);
    await login(page, email);

    // Signed in, same origin, but without the token: rejected.
    const noToken = await page.request.post('/api/history', {
      headers: { origin: baseURL!, 'content-type': 'application/json' },
      data: { channel_id: FIXTURE_ID, channel_title: 'x', search_url: FIXTURE_URL },
    });
    expect(noToken.status()).toBe(403);

    const crossOrigin = await page.request.post('/api/feedback', {
      headers: { origin: 'https://evil.example', 'content-type': 'application/json' },
      data: { feature_category: 'other', desired_features: 'x'.repeat(30), channel_goals: 'y'.repeat(30) },
    });
    expect(crossOrigin.status()).toBe(403);
  });
});

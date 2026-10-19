import { defineConfig, devices } from '@playwright/test';

/**
 * Auth and data E2E against the Firebase Auth and Firestore emulators (no real
 * project, no Resend, no YouTube quota). Run with `npm run test:e2e:auth`,
 * which wraps this in `firebase emulators:exec --only auth,firestore
 * --project demo-creatix` and so sets FIREBASE_AUTH_EMULATOR_HOST and
 * FIRESTORE_EMULATOR_HOST. The YouTube Data API is replaced by
 * `tests/e2e-auth/youtube-fixture.mjs` (YOUTUBE_API_BASE_URL).
 * See docs/relaunch/TESTING.md.
 */
const PORT = Number(process.env.E2E_AUTH_PORT ?? 3200);
const baseURL = `http://localhost:${PORT}`;
const emulatorHost = process.env.FIREBASE_AUTH_EMULATOR_HOST ?? '127.0.0.1:9099';
const firestoreHost = process.env.FIRESTORE_EMULATOR_HOST ?? '127.0.0.1:8080';
const YT_PORT = Number(process.env.E2E_YT_PORT ?? 3299);
/** Known salt so the specs can compute usage document ids (emulator only). */
const E2E_USAGE_HASH_SECRET = 'e2e-usage-secret';

export default defineConfig({
  testDir: './tests/e2e-auth',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never', outputFolder: 'playwright-report-auth' }]] : [['list']],
  timeout: 90_000,
  expect: { timeout: 15_000 },
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    // Locally there is no Vercel edge to set the client IP; send one so the
    // IP-keyed limits (password reset fails closed without it) behave as on Vercel.
    extraHTTPHeaders: { 'x-real-ip': '127.0.0.1' },
  },
  projects: [{ name: 'desktop-chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: `node tests/e2e-auth/youtube-fixture.mjs`,
      url: `http://127.0.0.1:${YT_PORT}/health`,
      reuseExistingServer: false,
      timeout: 30_000,
      env: { E2E_YT_PORT: String(YT_PORT) },
    },
    {
      // `next dev` reads NEXT_PUBLIC_* at compile time, so the client talks to the emulator.
      command: `npx next dev -p ${PORT}`,
      url: `${baseURL}/es`,
      reuseExistingServer: false,
      timeout: 180_000,
      stdout: 'ignore',
      stderr: process.env.E2E_DEBUG ? 'pipe' : 'ignore',
      env: {
        NEXT_TELEMETRY_DISABLED: '1',
        APP_URL: baseURL,
        FIREBASE_PROJECT_ID: 'demo-creatix',
        FIREBASE_AUTH_EMULATOR_HOST: emulatorHost,
        FIRESTORE_EMULATOR_HOST: firestoreHost,
        USAGE_HASH_SECRET: E2E_USAGE_HASH_SECRET,
        YOUTUBE_API_KEY: 'fixture-key',
        YOUTUBE_API_BASE_URL: `http://127.0.0.1:${YT_PORT}`,
        NEXT_PUBLIC_FIREBASE_API_KEY: 'demo-api-key',
        NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: 'demo-creatix.firebaseapp.com',
        NEXT_PUBLIC_FIREBASE_PROJECT_ID: 'demo-creatix',
        NEXT_PUBLIC_FIREBASE_APP_ID: '1:000000000000:web:demo',
        NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST: emulatorHost,
      },
    },
  ],
});

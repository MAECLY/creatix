import { defineConfig, devices } from '@playwright/test';

/**
 * Auth E2E against the Firebase Auth emulator (no real project, no Resend).
 * Run with `npm run test:e2e:auth`, which wraps this in
 * `firebase emulators:exec --only auth --project demo-creatix` and so sets
 * FIREBASE_AUTH_EMULATOR_HOST. See docs/relaunch/TESTING.md.
 */
const PORT = Number(process.env.E2E_AUTH_PORT ?? 3200);
const baseURL = `http://localhost:${PORT}`;
const emulatorHost = process.env.FIREBASE_AUTH_EMULATOR_HOST ?? '127.0.0.1:9099';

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
  },
  projects: [{ name: 'desktop-chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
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
      NEXT_PUBLIC_FIREBASE_API_KEY: 'demo-api-key',
      NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: 'demo-creatix.firebaseapp.com',
      NEXT_PUBLIC_FIREBASE_PROJECT_ID: 'demo-creatix',
      NEXT_PUBLIC_FIREBASE_APP_ID: '1:000000000000:web:demo',
      NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST: emulatorHost,
    },
  },
});

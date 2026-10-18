import { defineConfig, devices } from '@playwright/test';

/**
 * Smoke E2E tests that run without any backend (no Supabase/Firebase, no
 * YouTube API key). See docs/relaunch/TESTING.md.
 *
 * - Local default: starts `next dev` on E2E_PORT (3100).
 * - E2E_SERVER=start: serves an existing production build with `next start`
 *   (run `npm run build` first). CI uses this mode.
 * - E2E_BASE_URL: test an already running server or a Vercel preview instead
 *   (no local server is started).
 */
const PORT = Number(process.env.E2E_PORT ?? 3100);
const externalBaseURL = process.env.E2E_BASE_URL;
const baseURL = externalBaseURL ?? `http://localhost:${PORT}`;
const useBuild = process.env.E2E_SERVER === 'start';

// The app boots without any backend credentials since P2 (no Supabase).
const placeholderEnv = {
  NEXT_TELEMETRY_DISABLED: '1',
};

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // `next dev` compiles routes on first hit, which can be slow on cold starts.
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list'], ['html', { open: 'never' }]],
  timeout: 60_000,
  expect: { timeout: 15_000 },
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile-chromium', use: { ...devices['Pixel 7'] } },
  ],
  webServer: externalBaseURL
    ? undefined
    : {
        command: useBuild ? `npx next start -p ${PORT}` : `npx next dev -p ${PORT}`,
        url: `${baseURL}/es`,
        reuseExistingServer: !process.env.CI,
        timeout: 180_000,
        env: placeholderEnv,
        stdout: 'ignore',
        // Server logs are noisy without a backend; E2E_DEBUG=1 shows them.
        stderr: process.env.E2E_DEBUG ? 'pipe' : 'ignore',
      },
});

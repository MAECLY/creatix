import { test as base, expect, type ConsoleMessage } from '@playwright/test';
import en from '../../src/messages/en.json' with { type: 'json' };
import es from '../../src/messages/es.json' with { type: 'json' };

export const messages = { es, en } as const;
export type Locale = keyof typeof messages;
export const locales: Locale[] = ['es', 'en'];

/**
 * Console errors that are expected while running without a backend
 * (placeholder Supabase URL, blocked third-party scripts). Anything else
 * fails the test.
 */
const KNOWN_BACKEND_ERRORS: RegExp[] = [
  /Failed to load resource/i, // blocked third-party / unreachable backend
  /net::ERR_/i,
  /127\.0\.0\.1:54399/, // placeholder Supabase URL from playwright.config.ts
  /supabase/i,
  /AuthRetryableFetchError|Failed to fetch|fetch failed/i,
];

const isKnownError = (text: string) => KNOWN_BACKEND_ERRORS.some((re) => re.test(text));

type Fixtures = {
  /** Unexpected console errors / page errors collected during the test. */
  consoleErrors: string[];
};

export const test = base.extend<Fixtures>({
  consoleErrors: async ({ page, baseURL }, provide) => {
    const errors: string[] = [];
    const origin = new URL(baseURL ?? 'http://localhost').origin;

    // Keep the smoke suite hermetic: analytics, fonts CDNs, ads, YouTube
    // images... are not needed to verify that our pages render.
    await page.route(
      (url) => url.origin !== origin,
      (route) => route.abort(),
    );

    page.on('console', (msg: ConsoleMessage) => {
      if (msg.type() === 'error' && !isKnownError(msg.text())) {
        errors.push(`[console] ${msg.text()}`);
      }
    });
    page.on('pageerror', (err) => {
      if (!isKnownError(err.message)) errors.push(`[pageerror] ${err.message}`);
    });

    await provide(errors);
  },
});

export { expect };

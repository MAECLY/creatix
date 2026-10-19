import { test as base, expect, type ConsoleMessage } from '@playwright/test';
import en from '../../src/messages/en.json' with { type: 'json' };
import es from '../../src/messages/es.json' with { type: 'json' };

export const messages = { es, en } as const;
export type Locale = keyof typeof messages;
export const locales: Locale[] = ['es', 'en'];

/**
 * Console errors that are expected while running without a backend
 * (blocked third-party scripts, no YouTube API key). Anything else fails
 * the test.
 */
const KNOWN_BACKEND_ERRORS: RegExp[] = [
  /Failed to load resource/i, // blocked third-party resources
  /net::ERR_/i,
  /Failed to fetch|fetch failed/i,
  // Vercel Analytics / Speed Insights scripts only exist on Vercel; locally they
  // are 404 HTML, which X-Content-Type-Options: nosniff refuses to execute.
  /Refused to execute script from '[^']*\/_vercel\//,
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

import { expect, locales, messages, test } from './fixtures';
import { SECURITY_HEADERS } from '../../src/config/security-headers';

test.describe('404 page', () => {
  for (const locale of locales) {
    test(`unknown paths render the localized, branded 404 in /${locale}`, async ({ page, consoleErrors }) => {
      const response = await page.goto(`/${locale}/this-page-does-not-exist-qa/nested`);
      expect(response?.status()).toBe(404);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(messages[locale].notFoundPage.title);
      await expect(page.getByRole('link', { name: messages[locale].notFoundPage.home })).toBeVisible();
      // Inside the locale layout: footer with the AGPL source link.
      await expect(page.locator('footer')).toBeVisible();
      expect(consoleErrors.filter((e) => !/404/.test(e))).toEqual([]);
    });
  }
});

test.describe('HTTP: headers and metadata routes', () => {
  // Plain HTTP checks: one browser project is enough.
  test.skip(({ isMobile }) => isMobile, 'HTTP-only checks run once');

  for (const path of ['/es', '/en/auth/login', '/es/profile/settings', '/api/auth/csrf']) {
    test(`security headers (anti-framing, nosniff, referrer) on ${path}`, async ({ request }) => {
      const response = await request.get(path, { maxRedirects: 0 });
      const headers = response.headers();
      for (const { key, value } of SECURITY_HEADERS) {
        expect(headers[key.toLowerCase()], key).toBe(value);
      }
    });
  }

  test('the unsubscribe page (token in the URL) keeps Referrer-Policy: no-referrer', async ({ request }) => {
    const response = await request.get('/api/reports/unsubscribe?token=x');
    expect(response.headers()['referrer-policy']).toBe('no-referrer');
    expect(response.headers()['x-frame-options']).toBe('DENY');
  });

  const metadataRoutes: Array<[string, RegExp]> = [
    ['/manifest.webmanifest', /application\/manifest\+json/],
    ['/icon', /image\/png/],
    ['/apple-icon', /image\/png/],
    ['/opengraph-image', /image\/png/],
  ];

  for (const [path, contentType] of metadataRoutes) {
    test(`${path} is served at the root (no locale redirect)`, async ({ request }) => {
      const response = await request.get(path, { maxRedirects: 0 });
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toMatch(contentType);
    });
  }
});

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
      expect(consoleErrors).toEqual([]);
    });
  }

  // Root paths the locale proxy skips (file extensions, metadata route names)
  // reach `[locale]` with an invalid locale: they must answer 404, never 500.
  for (const path of ['/missing-file-qa.png', '/missing-file-qa.ico', '/twitter-image']) {
    test(`${path} answers 404, not 500`, async ({ request, isMobile }) => {
      test.skip(isMobile, 'HTTP-only checks run once');
      const response = await request.get(path, { maxRedirects: 0 });
      expect(response.status()).toBe(404);
    });
  }
});

test.describe('SEO: tool pages ship their heading in the server HTML (no JS)', () => {
  test.skip(({ isMobile }) => isMobile, 'HTTP-only checks run once');

  const tools: Array<[string, keyof (typeof messages)['en']['tools']]> = [
    ['ads-analyzer', 'adsAnalyzer'],
    ['channel-analyzer', 'channelAnalyzer'],
    ['description-analyzer', 'descriptionAnalyzer'],
    ['revenue-calculator', 'revenueCalculator'],
    ['tags-extractor', 'tagsExtractor'],
    ['thumbnail-previewer', 'thumbnailPreviewer'],
    ['title-generator', 'titleGenerator'],
  ];

  for (const locale of locales) {
    for (const [slug, key] of tools) {
      test(`/${locale}/tools/${slug} has an <h1> before hydration`, async ({ request }) => {
        const html = await (await request.get(`/${locale}/tools/${slug}`)).text();
        const h1 = /<h1[^>]*>([^<]*)<\/h1>/.exec(html);
        const title = (messages[locale].tools[key] as { title: string }).title;
        expect(h1?.[1], 'server-rendered h1').toBe(title.replace(/&/g, '&amp;'));
      });
    }
  }
});

test.describe('SEO: internal links carry the locale prefix', () => {
  test.skip(({ isMobile }) => isMobile, 'HTTP-only checks run once');

  for (const locale of locales) {
    test(`/${locale}/tools links every tool under /${locale}/`, async ({ request }) => {
      const html = await (await request.get(`/${locale}/tools`)).text();
      const hrefs = [...html.matchAll(/href="(\/[^"]*)"/g)].map((m) => m[1]);
      const toolLinks = hrefs.filter((h) => /\/(tools\/[a-z-]+|compare)$/.test(h));
      expect(toolLinks.length).toBeGreaterThanOrEqual(10);
      expect(toolLinks.filter((h) => !h.startsWith(`/${locale}/`))).toEqual([]);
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
    // PWA icons referenced by the manifest.
    ['/api/icon/192', /image\/png/],
    ['/api/icon/512', /image\/png/],
  ];

  test('/api/icon rejects sizes other than 192 and 512', async ({ request }) => {
    expect((await request.get('/api/icon/100')).status()).toBe(400);
  });

  for (const [path, contentType] of metadataRoutes) {
    test(`${path} is served at the root (no locale redirect)`, async ({ request }) => {
      const response = await request.get(path, { maxRedirects: 0 });
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toMatch(contentType);
    });
  }
});

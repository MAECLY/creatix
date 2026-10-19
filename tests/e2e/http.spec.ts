import { expect, test } from './fixtures';
import { SECURITY_HEADERS } from '../../src/config/security-headers';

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

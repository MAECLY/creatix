import { expect, locales, messages, test } from './fixtures';

const TOOL_SLUGS = [
  'channel-analyzer',
  'thumbnail-previewer',
  'trending-thumbnails',
  'tags-extractor',
  'description-analyzer',
  'title-generator',
  'revenue-calculator',
  'ads-analyzer',
  'comments-analyzer',
];

test.describe('smoke: no backend required', () => {
  test.describe('locale negotiation', () => {
    test.describe('Spanish browser', () => {
      test.use({ locale: 'es-ES' });
      test('/ redirects to /es', async ({ page, consoleErrors }) => {
        await page.goto('/');
        await expect(page).toHaveURL(/\/es\/?$/);
        expect(consoleErrors).toEqual([]);
      });
    });

    test.describe('English browser', () => {
      test.use({ locale: 'en-US' });
      test('/ redirects to /en', async ({ page }) => {
        await page.goto('/');
        await expect(page).toHaveURL(/\/en\/?$/);
      });
    });

    test.describe('unsupported language', () => {
      test.use({ locale: 'de-DE' });
      test('/ falls back to the default locale (es)', async ({ page }) => {
        await page.goto('/');
        await expect(page).toHaveURL(/\/es\/?$/);
      });
    });
  });

  for (const locale of locales) {
    test(`home renders in /${locale}`, async ({ page, consoleErrors }) => {
      const response = await page.goto(`/${locale}`);
      expect(response?.status()).toBe(200);

      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await expect(page.getByRole('heading', { level: 1 })).toContainText(messages[locale].hero.title);
      await expect(page).toHaveTitle(/Creatix/);
      expect(consoleErrors).toEqual([]);
    });

    test(`tools index lists every tool in /${locale}`, async ({ page, consoleErrors }) => {
      await page.goto(`/${locale}/tools`);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(messages[locale].tools.title);

      for (const slug of TOOL_SLUGS) {
        await expect(
          page.locator(`main a[href$="/tools/${slug}"]`).first(),
          `link to ${slug}`,
        ).toBeVisible();
      }
      expect(consoleErrors).toEqual([]);
    });

    test(`thumbnail previewer page renders in /${locale}`, async ({ page, consoleErrors }) => {
      // The anonymous redirect happens server-side, so the navigation response
      // can be the 307 itself: assert on the final URL and content instead.
      await page.goto(`/${locale}/tools/thumbnail-previewer`);

      // Anonymous users currently land on the tool's about page; after the
      // relaunch (P2) the tool itself is public. Both show the tool title.
      await expect(page).toHaveURL(new RegExp(`/${locale}/tools/thumbnail-previewer(/about)?$`));
      await expect(page.getByRole('heading', { level: 1 })).toContainText(
        messages[locale].tools.thumbnailPreviewer.title,
      );
      expect(consoleErrors).toEqual([]);
    });
  }

  test('language switcher toggles es <-> en and keeps the path', async ({ page, consoleErrors, isMobile }) => {
    test.skip(isMobile, 'The switcher lives in the desktop header; mobile is covered by render tests.');

    await page.goto('/es/tools');
    await page.getByTitle('Switch to English').first().click();
    await expect(page).toHaveURL(/\/en\/tools\/?$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(messages.en.tools.title);

    await page.getByTitle('Cambiar a Español').first().click();
    await expect(page).toHaveURL(/\/es\/tools\/?$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(messages.es.tools.title);
    expect(consoleErrors).toEqual([]);
  });

  test('pages fit the viewport without horizontal scroll', async ({ page }) => {
    for (const path of ['/es', '/en/tools']) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `horizontal overflow on ${path}`).toBeLessThanOrEqual(1);
    }
  });
});

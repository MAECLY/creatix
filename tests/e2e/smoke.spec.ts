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

    test(`thumbnail previewer is public in /${locale}`, async ({ page, consoleErrors }) => {
      // Every tool is free since P2: no redirect to the about page or pricing.
      const response = await page.goto(`/${locale}/tools/thumbnail-previewer`);
      expect(response?.status()).toBe(200);
      await expect(page).toHaveURL(new RegExp(`/${locale}/tools/thumbnail-previewer$`));
      await expect(page.getByRole('heading', { level: 1 })).toContainText(
        messages[locale].tools.thumbnailPreviewer.title,
      );
      expect(consoleErrors).toEqual([]);
    });

    test(`paid-only tools are public in /${locale}`, async ({ page, consoleErrors }) => {
      for (const slug of ['revenue-calculator', 'comments-analyzer', 'tags-extractor']) {
        await page.goto(`/${locale}/tools/${slug}`);
        await expect(page, slug).toHaveURL(new RegExp(`/${locale}/tools/${slug}$`));
      }
      await page.goto(`/${locale}/compare`);
      await expect(page).toHaveURL(new RegExp(`/${locale}/compare$`));
      expect(consoleErrors).toEqual([]);
    });

    test(`open-source page replaces pricing in /${locale}`, async ({ page, consoleErrors }) => {
      await page.goto(`/${locale}/support`);
      await expect(page).toHaveURL(new RegExp(`/${locale}/open-source$`));
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(messages[locale].openSource.title);
      expect(consoleErrors).toEqual([]);
    });

    test(`FAQ renders static entries in /${locale}`, async ({ page, consoleErrors }) => {
      await page.goto(`/${locale}/faq`);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(messages[locale].faqPage.title);
      await expect(page.getByRole('button', { name: locale === 'es' ? '¿Qué es Creatix YT?' : 'What is Creatix YT?' })).toBeVisible();
      expect(consoleErrors).toEqual([]);
    });

    test(`auth screens render working forms in /${locale}`, async ({ page, consoleErrors }) => {
      for (const path of ['auth/login', 'auth/register', 'auth/forgot-password']) {
        await page.goto(`/${locale}/${path}`);
        await expect(page.locator('input[type="email"]'), path).toBeEnabled();
      }
      await page.goto(`/${locale}/auth/login`);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(messages[locale].auth.loginTitle);
      await expect(page.getByRole('button', { name: messages[locale].auth.continueWithGoogle })).toBeEnabled();
      expect(consoleErrors).toEqual([]);
    });

    test(`auth action handler rejects a link without a code in /${locale}`, async ({ page, consoleErrors }) => {
      await page.goto(`/${locale}/auth/action?mode=resetPassword`);
      await expect(page.getByTestId('auth-action')).toHaveAttribute('data-step', 'invalid');
      await expect(page.getByTestId('auth-action').getByRole('alert')).toHaveText(messages[locale].auth.action.invalidLink);
      expect(consoleErrors).toEqual([]);
    });

    test(`profile redirects anonymous visitors to login in /${locale}`, async ({ page }) => {
      await page.goto(`/${locale}/profile/settings`);
      await expect(page).toHaveURL(new RegExp(`/${locale}/auth/login\\?redirectTo=%2Fprofile%2Fsettings$`));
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
    for (const path of ['/es', '/en/tools', '/es/tools/comments-analyzer', '/en/tools/comments-analyzer']) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `horizontal overflow on ${path}`).toBeLessThanOrEqual(1);
    }
  });
});

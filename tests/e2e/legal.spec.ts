import { expect, locales, messages, test } from './fixtures';

const SOURCE_REPO_URL = 'https://github.com/MAECLY/creatix';

const LEGAL_PAGES = [
  { path: 'privacy', title: (l: (typeof locales)[number]) => messages[l].privacy.title },
  { path: 'terms', title: (l: (typeof locales)[number]) => messages[l].terms.title },
  { path: 'cookies', title: (l: (typeof locales)[number]) => messages[l].cookiesPage.title },
] as const;

test.describe('open source and legal pages', () => {
  for (const locale of locales) {
    test(`footer links the source code (AGPL §13) in /${locale}`, async ({ page, consoleErrors }) => {
      await page.goto(`/${locale}`);
      const link = page.getByTestId('footer-source-link');
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('href', SOURCE_REPO_URL);
      await expect(link).toContainText(messages[locale].footer.sourceCode);
      expect(consoleErrors).toEqual([]);
    });

    for (const { path, title } of LEGAL_PAGES) {
      test(`/${locale}/${path} renders with a fixed revision date`, async ({ page, consoleErrors }) => {
        const response = await page.goto(`/${locale}/${path}`);
        expect(response?.status()).toBe(200);
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(title(locale));
        await expect(page.getByText(locale === 'es' ? '18 de octubre de 2026' : 'October 18, 2026')).toBeVisible();
        await expect(page.locator('main a[href="mailto:creatix@maecly.com"]')).toBeVisible();
        expect(consoleErrors).toEqual([]);
      });
    }

    test(`privacy and terms link the YouTube ToS and Google Privacy Policy in /${locale}`, async ({ page }) => {
      for (const path of ['privacy', 'terms']) {
        await page.goto(`/${locale}/${path}`);
        await expect(page.locator('main a[href="https://www.youtube.com/t/terms"]'), path).toBeVisible();
        await expect(page.locator('main a[href="https://policies.google.com/privacy"]').first(), path).toBeVisible();
      }
    });

    test(`privacy states the 30-day YouTube data rule in /${locale}`, async ({ page }) => {
      await page.goto(`/${locale}/privacy`);
      await expect(page.locator('#youtube')).toContainText(messages[locale].privacy.youtubeRetention);
      await expect(page.locator('#ccpa')).toBeVisible();
    });

    test(`open-source page links the repository and licence in /${locale}`, async ({ page, consoleErrors }) => {
      await page.goto(`/${locale}/open-source`);
      await expect(page.getByTestId('open-source-repo-link')).toHaveAttribute('href', SOURCE_REPO_URL);
      await expect(page.getByTestId('open-source-license-link')).toHaveAttribute(
        'href',
        `${SOURCE_REPO_URL}/blob/main/LICENSE`,
      );
      await expect(page.getByRole('heading', { name: messages[locale].openSource.selfHostTitle })).toBeVisible();
      expect(consoleErrors).toEqual([]);
    });

    test(`home shows project facts, not invented usage numbers, in /${locale}`, async ({ page }) => {
      await page.goto(`/${locale}`);
      const facts = page.getByTestId('project-facts');
      await facts.scrollIntoViewIfNeeded();
      await expect(facts).toContainText(messages[locale].socialProof.openSource);
      await expect(facts).not.toContainText('500+');
      await expect(facts).not.toContainText('100+');
    });
  }

  test('legal and open-source pages fit the viewport without horizontal scroll', async ({ page }) => {
    for (const path of ['/es/privacy', '/en/terms', '/es/cookies', '/en/open-source']) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `horizontal overflow on ${path}`).toBeLessThanOrEqual(1);
    }
  });
});

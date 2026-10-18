import { expect, locales, messages, test } from './fixtures';

const GOOGLE_TAG_HOSTS = /googletagmanager\.com|google-analytics\.com|analytics\.google\.com|doubleclick\.net/;

test.describe('privacy: no trackers, essential-only notice', () => {
  for (const locale of locales) {
    test(`no Google Analytics or Tag Manager request and no _ga cookie in /${locale}`, async ({
      page,
      context,
      consoleErrors,
    }) => {
      const trackerRequests: string[] = [];
      page.on('request', (request) => {
        if (GOOGLE_TAG_HOSTS.test(request.url())) trackerRequests.push(request.url());
      });

      await page.goto(`/${locale}`);
      await page.waitForLoadState('load');

      const notice = page.getByTestId('cookie-notice');
      await expect(notice).toBeVisible();
      await expect(notice).toContainText(messages[locale].cookieBanner.title);
      await notice.getByRole('button', { name: messages[locale].cookieBanner.dismiss }).click();
      await expect(notice).toBeHidden();

      // Navigate again after dismissing: still nothing optional loads.
      await page.goto(`/${locale}/privacy`);
      await page.waitForLoadState('load');
      await expect(page.getByTestId('cookie-notice')).toHaveCount(0);

      const stored = await page.evaluate(() => localStorage.getItem('cookie-consent'));
      expect(JSON.parse(stored ?? 'null')).toMatchObject({ essential: true });

      const cookies = await context.cookies();
      expect(cookies.filter((c) => c.name.startsWith('_ga') || c.name.startsWith('_gid'))).toEqual([]);
      expect(trackerRequests).toEqual([]);
      expect(await page.locator('script[src*="googletagmanager"], iframe[src*="googletagmanager"]').count()).toBe(0);
      expect(consoleErrors).toEqual([]);
    });

    test(`cookie policy lists local storage keys and no Google Analytics cookies in /${locale}`, async ({ page }) => {
      await page.goto(`/${locale}/cookies`);
      const section = page.locator('#cookies');
      await expect(section).toContainText('cookie-consent');
      await expect(section).toContainText('feedback-button-seen');
      await expect(section).not.toContainText('_ga');
    });
  }
});

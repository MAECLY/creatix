import { expect, locales, messages, test } from './fixtures';

for (const locale of locales) {
  test(`about names the maker and the studio in /${locale}`, async ({ page, consoleErrors }) => {
    await page.goto(`/${locale}/about`);
    const main = page.getByRole('main');
    const copy = messages[locale].about;

    await expect(main.getByRole('heading', { level: 1 })).toHaveText(copy.title);
    await expect(main.getByRole('img', { name: copy.photoAlt })).toBeVisible();
    await expect(main.getByRole('img', { name: 'MAECLY', exact: true })).toBeVisible();
    await expect(main.locator('a[href="https://miguel.maecly.com"]').first()).toBeVisible();
    await expect(main.locator(`a[href="https://maecly.com/${locale}"]`).first()).toBeVisible();

    // Every brand image really loads (they are lazy below the fold).
    for (const image of await main.locator('img').all()) {
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
    }

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(consoleErrors).toEqual([]);
  });
}

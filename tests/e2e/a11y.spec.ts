import { expect, messages, test } from './fixtures';

test.describe('a11y: mobile menu drawer', () => {
  test.skip(({ isMobile }) => !isMobile, 'the drawer only exists below md');

  test('closed drawer is out of the tab order; open drawer is a dialog that Escape closes', async ({ page, consoleErrors }) => {
    await page.goto('/es/faq');
    const drawer = page.locator('#mobile-menu');
    const burger = page.locator('button[aria-controls="mobile-menu"]');
    await expect(burger).toHaveAccessibleName(messages.es.nav.openMenu);

    // Closed: inert, so Tab never lands on an off-screen item.
    await expect(drawer).toHaveAttribute('inert', '');
    for (let i = 0; i < 25; i++) {
      await page.keyboard.press('Tab');
      const insideDrawer = await page.evaluate(() => !!document.activeElement?.closest('#mobile-menu'));
      expect(insideDrawer, `tab stop ${i + 1}`).toBe(false);
    }

    // Open: a labelled modal dialog with focus inside.
    await burger.click();
    await expect(burger).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('dialog', { name: messages.es.nav.menu })).toBeVisible();
    await expect(drawer).not.toHaveAttribute('inert', '');
    expect(await page.evaluate(() => !!document.activeElement?.closest('#mobile-menu'))).toBe(true);

    // Escape closes it and gives focus back to the burger.
    await page.keyboard.press('Escape');
    await expect(drawer).toHaveAttribute('inert', '');
    await expect(page.getByRole('button', { name: messages.es.nav.openMenu })).toBeFocused();
    expect(consoleErrors).toEqual([]);
  });

  test('accessible names are translated in /es', async ({ page }) => {
    await page.goto('/es/faq');
    await expect(page.getByRole('button', { name: messages.es.nav.openMenu })).toBeVisible();
    await expect(page.getByRole('navigation', { name: messages.es.nav.breadcrumb })).toBeVisible();
    await expect(page.getByRole('link', { name: messages.es.breadcrumbs.home }).first()).toBeVisible();
    await expect(page.getByRole('navigation', { name: messages.es.footer.navLegal })).toBeAttached();
  });
});

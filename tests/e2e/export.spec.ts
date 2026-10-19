import { join } from 'node:path';
import { expect, test } from './fixtures';

const LIB = join(process.cwd(), 'node_modules/html2canvas-pro/dist/html2canvas-pro.min.js');

/**
 * P7 QA: the PDF/XLSX exports lost their charts because html2canvas 1.x
 * threw "unsupported color function oklab" on Tailwind 4 colors. The chart
 * capture now uses html2canvas-pro; this renders an oklab/oklch element in a
 * real browser with the same library build the app bundles.
 */
test.describe('export: chart capture', () => {
  test.skip(({ isMobile }) => isMobile, 'library check runs once');

  test('captures elements styled with oklab/oklch colors (Tailwind 4)', async ({ page }) => {
    await page.goto('/es/faq');
    await page.addScriptTag({ path: LIB });
    const result = await page.evaluate(async () => {
      const el = document.createElement('div');
      el.style.cssText = 'width:120px;height:60px;background:oklab(0.6 0.1 -0.1);color:oklch(0.7 0.2 200);border:2px solid oklch(0.5 0.1 30)';
      el.textContent = 'chart';
      document.body.appendChild(el);
      const capture = (window as unknown as { html2canvas: (e: HTMLElement, o?: object) => Promise<HTMLCanvasElement> }).html2canvas;
      try {
        const canvas = await capture(el, { logging: false, scale: 1 });
        return { ok: true, width: canvas.width, png: canvas.toDataURL('image/png').startsWith('data:image/png') };
      } catch (error) {
        return { ok: false, error: String(error) };
      }
    });
    expect(result).toMatchObject({ ok: true, width: 120, png: true });
  });
});

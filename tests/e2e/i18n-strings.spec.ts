import type { Page } from '@playwright/test';
import { generateAnalytics, type YouTubeVideo } from '../../src/lib/youtube';
import { expect, messages, test, type Locale } from './fixtures';

/**
 * Regression checks for hardcoded / duplicated UI strings (P8 screenshots):
 * the analyzer header printed Spanish suffixes on /en, and the thumbnail
 * mockup cards said "views views" / "ago ago". No backend: the analyzer's
 * SSE response is fulfilled from a fixture built with the real
 * generateAnalytics().
 */

// Intl may use (narrow) no-break spaces between a number and its unit.
const plain = (s: string | null) => (s ?? '').replace(/[  ]/g, ' ').trim();

const videos: YouTubeVideo[] = [1, 2].map((n) => ({
  id: `vid${n}`,
  title: `Fixture video ${n}`,
  description: 'Fixture',
  publishedAt: `2026-0${n}-15T12:00:00Z`,
  thumbnailUrl: '',
  duration: 'PT8M30S',
  durationSeconds: 510,
  viewCount: 1000 * n,
  likeCount: 50 * n,
  commentCount: 5 * n,
  tags: ['fixture'],
  categoryId: '28',
}));

const analytics = generateAnalytics(
  {
    id: 'UCcreatixFixture000000001',
    title: 'Creatix Fixture Channel',
    description: 'A channel served by the E2E fixture.',
    subscriberCount: 12345,
    videoCount: 2,
    viewCount: 1234567,
    thumbnailUrl: '',
    customUrl: '@creatixfixture',
  },
  videos,
);

const sse = [
  { type: 'progress', step: 4, progress: 60, current: 1, total: 2 },
  { type: 'complete', data: analytics },
]
  .map((event) => `data: ${JSON.stringify(event)}\n\n`)
  .join('');

async function mockAnalyzer(page: Page) {
  await page.route('**/api/youtube', async (route) => {
    if (route.request().method() !== 'POST') return route.fallback();
    await route.fulfill({ status: 200, headers: { 'content-type': 'text/event-stream' }, body: sse });
  });
  // Secondary insight requests (related channels, comments) are not under test.
  await page.route('**/api/youtube/**', (route) =>
    route.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"youtube_unavailable"}' }),
  );
}

const expectedHeader: Record<Locale, string> = {
  en: '12.3K subscribers • 2 videos • 1.23M total views',
  es: '12,3 mil suscriptores • 2 videos • 1,23 M vistas totales',
};
const otherLocaleWords: Record<Locale, RegExp> = {
  en: /suscriptores|vistas|Guardar/,
  es: /subscribers|total views/,
};

for (const locale of ['en', 'es'] as const) {
  test.describe(`analyzer header on /${locale}`, () => {
    for (const path of ['', '/tools/channel-analyzer']) {
      test(`${path || '/'} shows ${locale} suffixes and number format`, async ({ page, consoleErrors }) => {
        void consoleErrors; // installs the hermetic network guard
        await mockAnalyzer(page);
        await page.goto(`/${locale}${path}`);
        const input = page.getByRole('textbox', { name: messages[locale].home.placeholder });
        await input.fill('https://www.youtube.com/@creatixfixture');
        await input.press('Enter');

        const summary = page.getByTestId('channel-summary');
        await expect(summary).toBeVisible();
        expect(plain(await summary.textContent())).toBe(expectedHeader[locale]);
        expect(plain(await summary.textContent())).not.toMatch(otherLocaleWords[locale]);
      });
    }
  });
}

// 1x1 transparent PNG.
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
);

const expectedMeta: Record<Locale, { views: string; ago: string; doubled: RegExp }> = {
  en: { views: '1.2M views', ago: '2 days ago', doubled: /\b(views views|ago ago)\b/ },
  es: { views: '1,2 M vistas', ago: 'hace 2 días', doubled: /\b(vistas vistas|hace hace)\b/ },
};

for (const locale of ['en', 'es'] as const) {
  test(`thumbnail previewer default cards on /${locale} add each suffix once`, async ({ page, consoleErrors }) => {
    await page.goto(`/${locale}/tools/thumbnail-previewer`);
    await page.locator('input[type="file"]').first().setInputFiles({ name: 'thumb.png', mimeType: 'image/png', buffer: PNG });

    const ids = ['mockup-meta-mobile', 'mockup-meta-desktop', 'mockup-meta-feed'];
    await expect(page.getByTestId(ids[0])).toBeVisible();
    const { views, ago, doubled } = expectedMeta[locale];
    for (const id of ids) {
      const text = plain(await page.getByTestId(id).textContent());
      expect(text, id).toContain(`${views} • ${ago}`);
      expect(text, id).not.toMatch(doubled);
    }

    // Custom raw values: every card gets the same localized suffix.
    const m = messages[locale].tools.thumbnailPreviewer.mockup;
    await page.getByLabel(m.viewsLabel).fill('45000');
    await page.getByLabel(m.uploadedAgoLabel).fill(locale === 'en' ? '3 weeks' : '3 semanas');
    const custom = locale === 'en' ? '45K views • 3 weeks ago' : '45 mil vistas • hace 3 semanas';
    for (const id of ids) {
      await expect.poll(async () => plain(await page.getByTestId(id).textContent()), { message: id }).toContain(custom);
    }
    expect(consoleErrors).toEqual([]);
  });
}

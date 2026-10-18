import { beforeEach, describe, expect, it, vi } from 'vitest';

const BASE = 'https://creatix.example';

// seo.ts reads NEXT_PUBLIC_BASE_URL at import time.
async function loadSeo() {
  vi.resetModules();
  vi.stubEnv('NEXT_PUBLIC_BASE_URL', BASE);
  return import('@/lib/seo');
}

let seo: Awaited<ReturnType<typeof loadSeo>>;

beforeEach(async () => {
  seo = await loadSeo();
});

describe('generatePageMetadata', () => {
  it('builds canonical, hreflang alternates and social cards', () => {
    const meta = seo.generatePageMetadata({
      title: 'Tools',
      description: 'All tools',
      locale: 'en',
      path: '/tools',
    });

    expect(meta.alternates).toEqual({
      canonical: `${BASE}/en/tools`,
      languages: {
        es: `${BASE}/es/tools`,
        en: `${BASE}/en/tools`,
        'x-default': `${BASE}/es/tools`,
      },
    });
    expect(meta.metadataBase?.toString()).toBe(`${BASE}/`);
    expect(meta.openGraph).toMatchObject({
      url: `${BASE}/en/tools`,
      locale: 'en_US',
      alternateLocale: 'es_ES',
      siteName: 'Creatix YT',
      images: [{ url: `${BASE}/opengraph-image`, width: 1200, height: 630, alt: 'Tools' }],
    });
    expect(meta.twitter).toMatchObject({ card: 'summary_large_image', title: 'Tools' });
    expect(meta.robots).toEqual({ index: true, follow: true });
  });

  it('uses Spanish OG locale and a custom image when given', () => {
    const meta = seo.generatePageMetadata({
      title: 'Inicio',
      description: 'd',
      locale: 'es',
      ogImage: 'https://cdn.example/og.png',
    });
    expect(meta.alternates?.canonical).toBe(`${BASE}/es`);
    expect(meta.openGraph).toMatchObject({ locale: 'es_ES', alternateLocale: 'en_US' });
    expect(JSON.stringify(meta.openGraph)).toContain('https://cdn.example/og.png');
  });
});

describe('JSON-LD builders', () => {
  it('describes the web app as free and bilingual', () => {
    const ld = seo.generateJsonLd('es');
    expect(ld).toMatchObject({
      '@type': 'WebApplication',
      url: `${BASE}/es`,
      offers: { price: '0', priceCurrency: 'USD' },
      availableLanguage: ['es', 'en'],
    });
  });

  it('numbers breadcrumb, how-to and video list items from 1', () => {
    const crumbs = seo.generateBreadcrumbJsonLd([
      { name: 'Home', url: `${BASE}/en` },
      { name: 'Tools', url: `${BASE}/en/tools` },
    ]);
    expect(crumbs.itemListElement.map((i) => i.position)).toEqual([1, 2]);

    const howTo = seo.generateHowToJsonLd({
      name: 'n',
      description: 'd',
      locale: 'en',
      steps: [{ name: 'a', text: 'A' }, { name: 'b', text: 'B', image: 'https://x/b.png' }],
    });
    expect(howTo.totalTime).toBe('PT5M');
    expect(howTo.step[0]).not.toHaveProperty('image');
    expect(howTo.step[1]).toMatchObject({ position: 2, image: 'https://x/b.png' });

    const list = seo.generateVideoListJsonLd([
      { name: 'v1', description: '', thumbnailUrl: 't', uploadDate: '2024-01-01' },
      { name: 'v2', description: '', thumbnailUrl: 't', uploadDate: '2024-01-02', viewCount: 10, channelName: 'C' },
    ]);
    expect(list.itemListElement[1]).toMatchObject({
      position: 2,
      item: {
        interactionStatistic: { userInteractionCount: 10 },
        author: { '@type': 'Person', name: 'C' },
      },
    });
    expect(list.itemListElement[0].item).not.toHaveProperty('interactionStatistic');
  });

  it('maps FAQs to Question/Answer pairs', () => {
    expect(seo.generateFAQJsonLd([{ question: 'Q?', answer: 'A.' }]).mainEntity).toEqual([
      { '@type': 'Question', name: 'Q?', acceptedAnswer: { '@type': 'Answer', text: 'A.' } },
    ]);
  });
});

describe('toolsHowToData', () => {
  it('has bilingual, non-empty guides for every tool page', () => {
    const tools = Object.keys(seo.toolsHowToData);
    expect(tools).toEqual(
      expect.arrayContaining([
        'channel-analyzer',
        'thumbnail-previewer',
        'title-generator',
        'tags-extractor',
        'trending-thumbnails',
        'comments-analyzer',
        'revenue-calculator',
        'ads-analyzer',
        'description-analyzer',
      ]),
    );
    for (const tool of tools) {
      for (const locale of ['es', 'en'] as const) {
        const guide = seo.toolsHowToData[tool][locale];
        expect(guide.name, `${tool}.${locale}`).not.toBe('');
        expect(guide.steps.length, `${tool}.${locale}`).toBeGreaterThan(0);
      }
      expect(seo.toolsHowToData[tool].es.steps).toHaveLength(seo.toolsHowToData[tool].en.steps.length);
    }
  });
});

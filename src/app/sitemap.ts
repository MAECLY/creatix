import { MetadataRoute } from 'next';
import { routing } from '@/i18n/routing';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://creatix-yt.vercel.app';
  const locales = routing.locales;

  const staticPages = [
    // Main pages
    { path: '', priority: 1.0, changeFrequency: 'daily' as const },
    { path: '/support', priority: 0.8, changeFrequency: 'weekly' as const },
    { path: '/faq', priority: 0.7, changeFrequency: 'weekly' as const },

    // Features
    { path: '/compare', priority: 0.7, changeFrequency: 'weekly' as const },
    { path: '/compare/about', priority: 0.5, changeFrequency: 'monthly' as const },
    { path: '/historical', priority: 0.7, changeFrequency: 'weekly' as const },
    { path: '/historical/about', priority: 0.5, changeFrequency: 'monthly' as const },
    { path: '/feedback', priority: 0.6, changeFrequency: 'monthly' as const },

    // Tools hub
    { path: '/tools', priority: 0.9, changeFrequency: 'weekly' as const },

    // Individual tools
    { path: '/tools/channel-analyzer', priority: 0.8, changeFrequency: 'weekly' as const },
    { path: '/tools/channel-analyzer/about', priority: 0.6, changeFrequency: 'monthly' as const },
    { path: '/tools/thumbnail-previewer', priority: 0.8, changeFrequency: 'weekly' as const },
    { path: '/tools/thumbnail-previewer/about', priority: 0.6, changeFrequency: 'monthly' as const },
    { path: '/tools/title-generator', priority: 0.8, changeFrequency: 'weekly' as const },
    { path: '/tools/title-generator/about', priority: 0.6, changeFrequency: 'monthly' as const },
    { path: '/tools/tags-extractor', priority: 0.8, changeFrequency: 'weekly' as const },
    { path: '/tools/tags-extractor/about', priority: 0.6, changeFrequency: 'monthly' as const },
    { path: '/tools/trending-thumbnails', priority: 0.8, changeFrequency: 'weekly' as const },
    { path: '/tools/trending-thumbnails/about', priority: 0.6, changeFrequency: 'monthly' as const },
    { path: '/tools/comments-analyzer', priority: 0.8, changeFrequency: 'weekly' as const },
    { path: '/tools/comments-analyzer/about', priority: 0.6, changeFrequency: 'monthly' as const },
    { path: '/tools/revenue-calculator', priority: 0.8, changeFrequency: 'weekly' as const },
    { path: '/tools/revenue-calculator/about', priority: 0.6, changeFrequency: 'monthly' as const },
    { path: '/tools/ads-analyzer', priority: 0.8, changeFrequency: 'weekly' as const },
    { path: '/tools/ads-analyzer/about', priority: 0.6, changeFrequency: 'monthly' as const },
    { path: '/tools/description-analyzer', priority: 0.8, changeFrequency: 'weekly' as const },
    { path: '/tools/description-analyzer/about', priority: 0.6, changeFrequency: 'monthly' as const },

    // Info pages
    { path: '/about', priority: 0.5, changeFrequency: 'monthly' as const },
    { path: '/partners', priority: 0.4, changeFrequency: 'monthly' as const },
    { path: '/privacy', priority: 0.3, changeFrequency: 'monthly' as const },
    { path: '/cookies', priority: 0.3, changeFrequency: 'monthly' as const },
    { path: '/terms', priority: 0.3, changeFrequency: 'monthly' as const },
  ];

  const sitemapEntries: MetadataRoute.Sitemap = [];

  staticPages.forEach(page => {
    locales.forEach(locale => {
      sitemapEntries.push({
        url: `${baseUrl}/${locale}${page.path}`,
        lastModified: new Date(),
        changeFrequency: page.changeFrequency,
        priority: page.priority,
        alternates: {
          languages: Object.fromEntries(
            locales.map(l => [l, `${baseUrl}/${l}${page.path}`])
          ),
        },
      });
    });
  });

  return sitemapEntries;
}

import { getTranslations, setRequestLocale } from 'next-intl/server';
import Link from 'next/link';
import { generatePageMetadata } from '@/lib/seo';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'tools' });

  return generatePageMetadata({
    title: `${t('title')} - Creatix YT`,
    description: locale === 'es'
      ? 'Herramientas premium para creadores de YouTube. Previsualizador de miniaturas y más.'
      : 'Premium tools for YouTube creators. Thumbnail previewer and more.',
    locale,
    path: '/tools',
  });
}

type BadgeType = 'FREE' | 'SUPPORTER' | 'PRO' | 'VIP';

const badgeStyles: Record<BadgeType, string> = {
  FREE: 'from-emerald-600/20 to-green-600/20 border-emerald-500/30 text-emerald-400',
  SUPPORTER: 'from-cyan-600/20 to-blue-600/20 border-cyan-500/30 text-cyan-400',
  PRO: 'from-purple-600/20 to-pink-600/20 border-purple-500/30 text-purple-400',
  VIP: 'from-amber-600/20 to-orange-600/20 border-amber-500/30 text-amber-400',
};

export default async function ToolsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('tools');

  const tools: { id: string; translationKey: string; href: string; icon: React.ReactNode; badge: BadgeType }[] = [
    {
      id: 'channel-analyzer',
      translationKey: 'channelAnalyzer',
      href: '/tools/channel-analyzer',
      icon: (
        <svg
          className="w-8 h-8"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
          />
        </svg>
      ),
      badge: 'FREE',
    },
    {
      id: 'description-analyzer',
      translationKey: 'descriptionAnalyzer',
      href: '/tools/description-analyzer',
      icon: (
        <svg
          className="w-8 h-8"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
      ),
      badge: 'FREE',
    },
    {
      id: 'comments-analyzer',
      translationKey: 'commentsAnalyzer',
      href: '/tools/comments-analyzer',
      icon: (
        <svg
          className="w-8 h-8"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
          />
        </svg>
      ),
      badge: 'PRO',
    },
    {
      id: 'thumbnail-previewer',
      translationKey: 'thumbnailPreviewer',
      href: '/tools/thumbnail-previewer',
      icon: (
        <svg
          className="w-8 h-8"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
      ),
      badge: 'SUPPORTER',
    },
    {
      id: 'trending-thumbnails',
      translationKey: 'trendingThumbnails',
      href: '/tools/trending-thumbnails',
      icon: (
        <svg
          className="w-8 h-8"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
          />
        </svg>
      ),
      badge: 'SUPPORTER',
    },
    {
      id: 'title-generator',
      translationKey: 'titleGenerator',
      href: '/tools/title-generator',
      icon: (
        <svg
          className="w-8 h-8"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
          />
        </svg>
      ),
      badge: 'SUPPORTER',
    },
    {
      id: 'tags-extractor',
      translationKey: 'tagsExtractor',
      href: '/tools/tags-extractor',
      icon: (
        <svg
          className="w-8 h-8"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
          />
        </svg>
      ),
      badge: 'PRO',
    },
    {
      id: 'ads-analyzer',
      translationKey: 'adsAnalyzer',
      href: '/tools/ads-analyzer',
      icon: (
        <svg
          className="w-8 h-8"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"
          />
        </svg>
      ),
      badge: 'PRO',
    },
    {
      id: 'revenue-calculator',
      translationKey: 'revenueCalculator',
      href: '/tools/revenue-calculator',
      icon: (
        <svg
          className="w-8 h-8"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
      badge: 'VIP',
    },
    {
      id: 'channel-compare',
      translationKey: 'channelCompare',
      href: '/compare',
      icon: (
        <svg
          className="w-8 h-8"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
          />
        </svg>
      ),
      badge: 'SUPPORTER',
    },
  ];

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header */}
      <div className="mb-12">
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
          {t('title')}
        </h1>
        <p className="text-zinc-400 text-lg">{t('subtitle')}</p>
      </div>

      {/* Tools Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tools.map((tool) => (
          <Link
            key={tool.id}
            href={tool.href}
            className="group p-6 bg-zinc-900 rounded-xl border border-zinc-800 hover:border-cyan-500/50 transition-all hover:shadow-lg hover:shadow-cyan-500/10"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-zinc-800 rounded-lg text-cyan-500 group-hover:bg-cyan-500/20 transition-colors">
                {tool.icon}
              </div>
              <span className={`px-2 py-1 bg-gradient-to-r border rounded text-xs font-medium ${badgeStyles[tool.badge]}`}>
                {tool.badge}
              </span>
            </div>
            <h2 className="text-xl font-semibold text-white mb-2 group-hover:text-cyan-400 transition-colors">
              {t(`${tool.translationKey}.title`)}
            </h2>
            <p className="text-zinc-400 text-sm">
              {t(`${tool.translationKey}.description`)}
            </p>
            <div className="mt-4 flex items-center gap-2 text-sm text-cyan-500">
              <span>{t('openTool')}</span>
              <svg
                className="w-4 h-4 group-hover:translate-x-1 transition-transform"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </div>
          </Link>
        ))}

        {/* Coming Soon Card */}
        <div className="p-6 bg-zinc-900/50 rounded-xl border border-zinc-800 border-dashed opacity-60">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 bg-zinc-800/50 rounded-lg text-zinc-600">
              <svg
                className="w-8 h-8"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                />
              </svg>
            </div>
          </div>
          <h2 className="text-xl font-semibold text-zinc-500 mb-2">
            {t('comingSoon')}
          </h2>
          <p className="text-zinc-600 text-sm">
            {t('comingSoonDesc')}
          </p>
        </div>
      </div>
    </div>
  );
}

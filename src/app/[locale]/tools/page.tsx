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
    title: `${t('title')} - YouTube Analytics`,
    description: locale === 'es'
      ? 'Herramientas premium para creadores de YouTube. Previsualizador de miniaturas y más.'
      : 'Premium tools for YouTube creators. Thumbnail previewer and more.',
    locale,
    path: '/tools',
  });
}

export default async function ToolsPage() {
  const t = await getTranslations('tools');

  const tools = [
    {
      id: 'thumbnail-previewer',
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
  ];

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Back Link */}
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-zinc-400 hover:text-cyan-400 transition-colors mb-8"
      >
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 19l-7-7 7-7"
          />
        </svg>
        Back
      </Link>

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
              <span className="px-2 py-1 bg-gradient-to-r from-cyan-600/20 to-blue-600/20 border border-cyan-500/30 rounded text-xs font-medium text-cyan-400">
                {tool.badge}
              </span>
            </div>
            <h2 className="text-xl font-semibold text-white mb-2 group-hover:text-cyan-400 transition-colors">
              {t(`thumbnailPreviewer.title`)}
            </h2>
            <p className="text-zinc-400 text-sm">
              {t(`thumbnailPreviewer.description`)}
            </p>
            <div className="mt-4 flex items-center gap-2 text-sm text-cyan-500">
              <span>Open tool</span>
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
            More tools coming soon
          </h2>
          <p className="text-zinc-600 text-sm">
            We&apos;re working on more tools to help YouTube creators.
          </p>
        </div>
      </div>
    </div>
  );
}

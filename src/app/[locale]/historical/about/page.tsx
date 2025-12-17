import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { generatePageMetadata } from '@/lib/seo';
import Header from '@/components/shared/layout/Header';
import { ArrowLeft, Calendar, TrendingUp, BarChart3, FileDown } from 'lucide-react';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;

  return generatePageMetadata({
    title: locale === 'es'
      ? 'Comparación Histórica Mensual - YouTube Analytics'
      : 'Historical Monthly Comparison - YouTube Analytics',
    description: locale === 'es'
      ? 'Compara estadísticas de tu canal de YouTube mes a mes para identificar tendencias de crecimiento.'
      : 'Compare your YouTube channel statistics month by month to identify growth trends.',
    locale,
    path: '/historical/about',
  });
}

export default async function HistoricalAboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'historical' });
  const tCommon = await getTranslations({ locale, namespace: 'common' });

  const features = [
    {
      icon: Calendar,
      title: t('about.features.monthlyComparison.title'),
      description: t('about.features.monthlyComparison.description'),
    },
    {
      icon: TrendingUp,
      title: t('about.features.trendAnalysis.title'),
      description: t('about.features.trendAnalysis.description'),
    },
    {
      icon: BarChart3,
      title: t('about.features.detailedMetrics.title'),
      description: t('about.features.detailedMetrics.description'),
    },
    {
      icon: FileDown,
      title: t('about.features.exportData.title'),
      description: t('about.features.exportData.description'),
    },
  ];

  return (
    <div className="min-h-screen bg-zinc-900">
      <Header />

      <main className="container mx-auto px-4 py-12 max-w-4xl">
        {/* Back link */}
        <Link
          href="/"
          className="inline-flex items-center text-zinc-400 hover:text-cyan-400 transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          {tCommon('back')}
        </Link>

        {/* Hero */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-violet-500/20 text-violet-300 rounded-full text-sm mb-4">
            <Calendar className="w-4 h-4" />
            Pro+
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-zinc-100 mb-4">
            {t('about.title')}
          </h1>
          <p className="text-xl text-zinc-400 max-w-2xl mx-auto">
            {t('about.subtitle')}
          </p>
        </div>

        {/* Features grid */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="bg-zinc-800/50 rounded-2xl p-6 border border-zinc-700"
            >
              <feature.icon className="w-10 h-10 text-cyan-400 mb-4" />
              <h3 className="text-lg font-semibold text-zinc-100 mb-2">
                {feature.title}
              </h3>
              <p className="text-zinc-400">{feature.description}</p>
            </div>
          ))}
        </div>

        {/* Tier comparison */}
        <div className="bg-zinc-800/50 rounded-2xl p-8 border border-zinc-700 mb-12">
          <h2 className="text-2xl font-bold text-zinc-100 mb-6 text-center">
            {t('about.tierComparison.title')}
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            {/* Pro */}
            <div className="bg-violet-500/10 rounded-xl p-6 border border-violet-500/20">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xs bg-violet-500/20 text-violet-300 px-2 py-0.5 rounded-full">
                  PRO
                </span>
                <span className="text-zinc-400 text-sm">$10+</span>
              </div>
              <ul className="space-y-3">
                <li className="flex items-center gap-2 text-zinc-300">
                  <span className="w-1.5 h-1.5 bg-violet-400 rounded-full" />
                  {t('about.tierComparison.pro.months')}
                </li>
                <li className="flex items-center gap-2 text-zinc-300">
                  <span className="w-1.5 h-1.5 bg-violet-400 rounded-full" />
                  {t('about.tierComparison.pro.metrics')}
                </li>
                <li className="flex items-center gap-2 text-zinc-300">
                  <span className="w-1.5 h-1.5 bg-violet-400 rounded-full" />
                  {t('about.tierComparison.pro.export')}
                </li>
              </ul>
            </div>

            {/* VIP */}
            <div className="bg-amber-500/10 rounded-xl p-6 border border-amber-500/20">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xs bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full">
                  VIP
                </span>
                <span className="text-zinc-400 text-sm">$25+</span>
              </div>
              <ul className="space-y-3">
                <li className="flex items-center gap-2 text-zinc-300">
                  <span className="w-1.5 h-1.5 bg-amber-400 rounded-full" />
                  {t('about.tierComparison.vip.months')}
                </li>
                <li className="flex items-center gap-2 text-zinc-300">
                  <span className="w-1.5 h-1.5 bg-amber-400 rounded-full" />
                  {t('about.tierComparison.vip.metrics')}
                </li>
                <li className="flex items-center gap-2 text-zinc-300">
                  <span className="w-1.5 h-1.5 bg-amber-400 rounded-full" />
                  {t('about.tierComparison.vip.crossChannel')}
                </li>
                <li className="flex items-center gap-2 text-zinc-300">
                  <span className="w-1.5 h-1.5 bg-amber-400 rounded-full" />
                  {t('about.tierComparison.vip.export')}
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <Link
            href="/support"
            className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-medium rounded-xl transition-all"
          >
            {t('about.cta')}
          </Link>
        </div>
      </main>
    </div>
  );
}

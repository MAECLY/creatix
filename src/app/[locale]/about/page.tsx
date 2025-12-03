import { getTranslations, setRequestLocale } from 'next-intl/server';
import { generatePageMetadata } from '@/lib/seo';
import { Link } from '@/i18n/routing';
import Header from '@/components/shared/layout/Header';
import {
  Target,
  Eye,
  BarChart3,
  Activity,
  LineChart,
  Clock,
  Bookmark,
  Languages,
  Shield,
  Server,
  Sparkles,
  Zap,
  Heart,
  Check,
} from 'lucide-react';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'about' });

  return generatePageMetadata({
    title: `${t('title')} - YouTube Analytics`,
    description: locale === 'es'
      ? 'Conoce más sobre YouTube Analytics, una herramienta gratuita para analizar canales de YouTube.'
      : 'Learn more about YouTube Analytics, a free tool to analyze YouTube channels.',
    locale,
    path: '/about',
  });
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('about');
  const tCommon = await getTranslations('common');

  const features = [
    { key: 'feature1', icon: BarChart3, color: 'from-cyan-500 to-blue-600' },
    { key: 'feature2', icon: Activity, color: 'from-green-500 to-emerald-600' },
    { key: 'feature3', icon: LineChart, color: 'from-purple-500 to-pink-600' },
    { key: 'feature4', icon: Clock, color: 'from-orange-500 to-red-600' },
    { key: 'feature5', icon: Bookmark, color: 'from-yellow-500 to-amber-600' },
    { key: 'feature6', icon: Languages, color: 'from-indigo-500 to-violet-600' },
  ];

  const whySupportReasons = [
    { key: 'whySupport1', icon: Server },
    { key: 'whySupport2', icon: Sparkles },
    { key: 'whySupport3', icon: Zap },
    { key: 'whySupport4', icon: Heart },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-800">
      <Header />

      <main className="max-w-4xl mx-auto px-4 py-12">
        {/* Back link */}
        <Link
          href="/"
          className="inline-flex items-center text-zinc-400 hover:text-cyan-400 transition-colors mb-8"
        >
          <svg
            className="w-4 h-4 mr-2"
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
          {tCommon('back')}
        </Link>

        {/* Hero Section */}
        <section className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-500/10 border border-cyan-500/20 rounded-full text-cyan-400 text-sm font-medium mb-6">
            <BarChart3 className="w-4 h-4" />
            YouTube Analytics
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-zinc-100 mb-4">
            {t('title')}
          </h1>
          <p className="text-2xl md:text-3xl font-light text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 mb-6">
            {t('slogan')}
          </p>
          <p className="text-lg text-zinc-400 max-w-2xl mx-auto">
            {t('description')}
          </p>
        </section>

        {/* Mission & Vision */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
          {/* Mission Card */}
          <div className="relative overflow-hidden bg-gradient-to-br from-cyan-500/10 to-blue-600/10 border border-cyan-500/20 rounded-2xl p-8">
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="relative">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center mb-6">
                <Target className="w-7 h-7 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-zinc-100 mb-4">
                {t('missionTitle')}
              </h2>
              <p className="text-zinc-400 leading-relaxed">
                {t('missionDesc')}
              </p>
            </div>
          </div>

          {/* Vision Card */}
          <div className="relative overflow-hidden bg-gradient-to-br from-purple-500/10 to-pink-600/10 border border-purple-500/20 rounded-2xl p-8">
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="relative">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-r from-purple-500 to-pink-600 flex items-center justify-center mb-6">
                <Eye className="w-7 h-7 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-zinc-100 mb-4">
                {t('visionTitle')}
              </h2>
              <p className="text-zinc-400 leading-relaxed">
                {t('visionDesc')}
              </p>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="mb-16">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-zinc-100 mb-3">
              {t('featuresTitle')}
            </h2>
            <p className="text-zinc-400">
              {t('featuresSubtitle')}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.key}
                  className="group bg-zinc-800/50 border border-zinc-700/50 rounded-xl p-6 hover:border-zinc-600/50 transition-all hover:scale-[1.02]"
                >
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-zinc-100 mb-2">
                    {t(`${feature.key}.title`)}
                  </h3>
                  <p className="text-zinc-400 text-sm">
                    {t(`${feature.key}.description`)}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Privacy Banner */}
        <section className="mb-16">
          <div className="relative overflow-hidden bg-gradient-to-r from-green-500/10 via-emerald-500/10 to-green-500/10 border border-green-500/20 rounded-2xl p-8">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMtOS45NDEgMC0xOCA4LjA1OS0xOCAxOHM4LjA1OSAxOCAxOCAxOCAxOC04LjA1OSAxOC0xOC04LjA1OS0xOC0xOC0xOHptMCAzMmMtNy43MzIgMC0xNC02LjI2OC0xNC0xNHM2LjI2OC0xNCAxNC0xNCAxNCA2LjI2OCAxNCAxNC02LjI2OCAxNC0xNCAxNHoiIGZpbGw9IiMyMkM1NUUiIGZpbGwtb3BhY2l0eT0iLjA1Ii8+PC9nPjwvc3ZnPg==')] opacity-30" />
            <div className="relative flex flex-col md:flex-row items-center gap-6">
              <div className="flex-shrink-0">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-r from-green-500 to-emerald-600 flex items-center justify-center">
                  <Shield className="w-10 h-10 text-white" />
                </div>
              </div>
              <div className="flex-grow text-center md:text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-500/20 rounded-full text-green-400 text-xs font-semibold mb-3">
                  <Check className="w-3 h-3" />
                  {t('privacyBadge')}
                </div>
                <h3 className="text-2xl font-bold text-zinc-100 mb-2">
                  {t('privacyTitle')}
                </h3>
                <p className="text-zinc-400">
                  {t('privacyDesc')}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Why Support Us */}
        <section className="mb-16">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-zinc-100 mb-3">
              {t('whySupportTitle')}
            </h2>
            <p className="text-zinc-400 max-w-xl mx-auto">
              {t('whySupportDesc')}
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {whySupportReasons.map((reason) => {
              const Icon = reason.icon;
              return (
                <div
                  key={reason.key}
                  className="bg-zinc-800/50 border border-zinc-700/50 rounded-xl p-5 text-center"
                >
                  <div className="w-12 h-12 rounded-full bg-cyan-500/10 flex items-center justify-center mx-auto mb-3">
                    <Icon className="w-6 h-6 text-cyan-400" />
                  </div>
                  <p className="text-zinc-300 text-sm font-medium">
                    {t(reason.key)}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Support Section */}
        <section className="mb-16">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-zinc-100 mb-3">
              {t('supportTitle')}
            </h2>
            <p className="text-zinc-400">
              {t('supportDesc')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Premium Plans Card */}
            <Link
              href="/support"
              className="group block p-6 bg-gradient-to-br from-cyan-500/10 to-blue-600/10 border border-cyan-500/20 rounded-2xl hover:border-cyan-500/50 transition-all"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Heart className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-zinc-100 group-hover:text-cyan-400 transition-colors">
                    {t('supportPremium')}
                  </h3>
                  <p className="text-sm text-zinc-500">Ko-fi</p>
                </div>
              </div>
              <p className="text-zinc-400 mb-4">{t('supportPremiumDesc')}</p>
              <div className="flex items-center text-cyan-400 text-sm font-semibold">
                {t('viewPlans')}
                <svg className="w-4 h-4 ml-2 group-hover:translate-x-2 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Link>

            {/* Partners Card */}
            <Link
              href="/partners"
              className="group block p-6 bg-gradient-to-br from-green-500/10 to-emerald-600/10 border border-green-500/20 rounded-2xl hover:border-green-500/50 transition-all"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-zinc-100 group-hover:text-green-400 transition-colors">
                    {t('supportPartners')}
                  </h3>
                  <p className="text-sm text-zinc-500">{t('supportPartnersLabel')}</p>
                </div>
              </div>
              <p className="text-zinc-400 mb-4">{t('supportPartnersDesc')}</p>
              <div className="flex items-center text-green-400 text-sm font-semibold">
                {t('viewPartners')}
                <svg className="w-4 h-4 ml-2 group-hover:translate-x-2 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Link>
          </div>
        </section>

        {/* Contact */}
        <section className="text-center">
          <div className="bg-zinc-800/50 border border-zinc-700/50 rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-zinc-100 mb-4">
              {t('contactTitle')}
            </h2>
            <p className="text-zinc-400 mb-6">{t('contactDesc')}</p>
            <a
              href="mailto:contact@youtube-analytics.com"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl hover:from-cyan-600 hover:to-blue-700 transition-all hover:scale-105"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              contact@youtube-analytics.com
            </a>
          </div>
        </section>
      </main>
    </div>
  );
}

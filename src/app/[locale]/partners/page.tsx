import { getTranslations, setRequestLocale } from 'next-intl/server';
import { generatePageMetadata } from '@/lib/seo';
import { Link } from '@/i18n/routing';
import Header from '@/components/shared/layout/Header';
import { Coffee, Globe, ExternalLink, Gamepad2 } from 'lucide-react';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'partners' });

  return generatePageMetadata({
    title: `${t('title')} - YouTube Analytics`,
    description: t('subtitle'),
    locale,
    path: '/partners',
  });
}

export default async function PartnersPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('partners');
  const tCommon = await getTranslations('common');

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
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
          {tCommon('back')}
        </Link>

        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-zinc-100 mb-4">{t('title')}</h1>
          <p className="text-xl text-zinc-400 max-w-2xl mx-auto">{t('subtitle')}</p>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Ko-fi Card */}
          <div className="flex flex-col bg-zinc-800/50 rounded-2xl border border-zinc-700/50 p-6 text-center hover:border-cyan-500/50 transition-all h-full">
            <div className="flex-shrink-0 flex justify-center mb-4">
              <div className="w-14 h-14 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center">
                <Coffee className="w-7 h-7 text-white" />
              </div>
            </div>
            <h2 className="flex-shrink-0 text-lg font-bold text-zinc-100 mb-2">
              {t('coffee.title')}
            </h2>
            <p className="flex-grow text-zinc-400 text-sm mb-4 min-h-[60px]">
              {t('coffee.description')}
            </p>
            <div className="flex-shrink-0">
              <a
                href="https://ko-fi.com/migelangelec"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center w-full px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-sm font-semibold rounded-xl hover:from-cyan-600 hover:to-blue-700 transition-all hover:scale-105"
              >
                {t('coffee.button')}
                <ExternalLink className="w-4 h-4 ml-2" />
              </a>
            </div>
          </div>

          {/* Adsterra Card */}
          <div className="flex flex-col bg-zinc-800/50 rounded-2xl border border-zinc-700/50 p-6 text-center hover:border-green-500/50 transition-all h-full">
            <div className="flex-shrink-0 flex justify-center mb-4">
              <div className="w-14 h-14 rounded-full bg-gradient-to-r from-green-500 to-emerald-600 flex items-center justify-center">
                <Globe className="w-7 h-7 text-white" />
              </div>
            </div>
            <h2 className="flex-shrink-0 text-lg font-bold text-zinc-100 mb-2">
              {t('adsterra.title')}
            </h2>
            <p className="flex-grow text-zinc-400 text-sm mb-4 min-h-[60px]">
              {t('adsterra.description')}
            </p>
            <div className="flex-shrink-0">
              <a
                href="https://beta.publishers.adsterra.com/referral/cCgNeF6xha"
                target="_blank"
                rel="nofollow noopener"
                className="inline-flex items-center justify-center w-full px-4 py-2.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white text-sm font-semibold rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all hover:scale-105"
              >
                {t('adsterra.button')}
                <ExternalLink className="w-4 h-4 ml-2" />
              </a>
            </div>
          </div>

          {/* Lootbar Card */}
          <div className="flex flex-col bg-zinc-800/50 rounded-2xl border border-zinc-700/50 p-6 text-center hover:border-purple-500/50 transition-all h-full">
            <div className="flex-shrink-0 flex justify-center mb-4">
              <div className="w-14 h-14 rounded-full bg-gradient-to-r from-purple-500 to-pink-600 flex items-center justify-center">
                <Gamepad2 className="w-7 h-7 text-white" />
              </div>
            </div>
            <h2 className="flex-shrink-0 text-lg font-bold text-zinc-100 mb-2">
              {t('lootbar.title')}
            </h2>
            <p className="flex-grow text-zinc-400 text-sm mb-4 min-h-[60px]">
              {t('lootbar.description')}
            </p>
            <div className="flex-shrink-0">
              <a
                href="https://lootbar.gg/a/QyqZ0G"
                target="_blank"
                rel="nofollow noopener"
                className="inline-flex items-center justify-center w-full px-4 py-2.5 bg-gradient-to-r from-purple-500 to-pink-600 text-white text-sm font-semibold rounded-xl hover:from-purple-600 hover:to-pink-700 transition-all hover:scale-105"
              >
                {t('lootbar.button')}
                <ExternalLink className="w-4 h-4 ml-2" />
              </a>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

import { Suspense } from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { generatePageMetadata } from '@/lib/seo';
import { Link } from '@/i18n/routing';
import Header from '@/components/shared/layout/Header';
import SupportContent from './SupportContent';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'support' });

  return generatePageMetadata({
    title: `${t('title')} - YouTube Analytics`,
    description: locale === 'es'
      ? 'Apoya YouTube Analytics y desbloquea features premium con una donación única.'
      : 'Support YouTube Analytics and unlock premium features with a one-time donation.',
    locale,
    path: '/support',
  });
}

export default async function SupportPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('support');
  const tCommon = await getTranslations('common');

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-800">
      <Header />

      <main className="max-w-6xl mx-auto px-4 py-12">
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
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 mb-6">
            <svg
              className="w-8 h-8 text-white"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold text-zinc-100 mb-4">{t('title')}</h1>
          <p className="text-xl text-zinc-400 max-w-2xl mx-auto">{t('subtitle')}</p>
          <p className="text-zinc-500 mt-4 max-w-xl mx-auto">{t('description')}</p>
        </div>

        {/* Pricing Cards */}
        <Suspense fallback={
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-2 border-cyan-500 border-t-transparent" />
          </div>
        }>
          <SupportContent />
        </Suspense>
      </main>
    </div>
  );
}

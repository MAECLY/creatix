import { getTranslations, setRequestLocale } from 'next-intl/server';
import { generatePageMetadata } from '@/lib/seo';
import { Link } from '@/i18n/routing';
import Header from '@/components/shared/layout/Header';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'privacy' });

  return generatePageMetadata({
    title: `${t('title')} - YouTube Analytics`,
    description: locale === 'es'
      ? 'Política de privacidad de YouTube Analytics. Conoce cómo protegemos tus datos.'
      : 'YouTube Analytics privacy policy. Learn how we protect your data.',
    locale,
    path: '/privacy',
  });
}

export default async function PrivacyPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('privacy');
  const tCommon = await getTranslations('common');

  const currentDate = new Date().toLocaleDateString(locale === 'es' ? 'es-ES' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="min-h-screen bg-zinc-900">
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

        {/* Title */}
        <h1 className="text-3xl md:text-4xl font-bold text-zinc-100 mb-2">
          {t('title')}
        </h1>
        <p className="text-zinc-500 mb-8">
          {t('lastUpdated', { date: currentDate })}
        </p>

        {/* Content */}
        <div className="prose prose-invert prose-zinc max-w-none">
          {/* Introduction */}
          <p className="text-zinc-300 text-lg leading-relaxed mb-8">
            {t('intro')}
          </p>

          {/* Data Collected */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-zinc-100 mb-4">
              {t('dataCollectedTitle')}
            </h2>
            <p className="text-zinc-400 mb-4">{t('dataCollectedIntro')}</p>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">•</span>
                <span className="text-zinc-300">{t('dataAuth')}</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">•</span>
                <span className="text-zinc-300">{t('dataUsage')}</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">•</span>
                <span className="text-zinc-300">{t('dataSession')}</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">•</span>
                <span className="text-zinc-300">{t('dataPremium')}</span>
              </li>
            </ul>
          </section>

          {/* How We Use */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-zinc-100 mb-4">
              {t('howWeUseTitle')}
            </h2>
            <p className="text-zinc-400 mb-4">{t('howWeUseIntro')}</p>
            <ul className="space-y-3 mb-4">
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">•</span>
                <span className="text-zinc-300">{t('howWeUse1')}</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">•</span>
                <span className="text-zinc-300">{t('howWeUse2')}</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">•</span>
                <span className="text-zinc-300">{t('howWeUse3')}</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">•</span>
                <span className="text-zinc-300">{t('howWeUse4')}</span>
              </li>
            </ul>
            <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-xl p-4">
              <p className="text-cyan-300 font-medium">{t('howWeUseNoSell')}</p>
            </div>
          </section>

          {/* Third Party Services */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-zinc-100 mb-4">
              {t('thirdPartyTitle')}
            </h2>
            <p className="text-zinc-400 mb-4">{t('thirdPartyIntro')}</p>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">•</span>
                <span className="text-zinc-300">{t('thirdPartyAds')}</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">•</span>
                <span className="text-zinc-300">{t('thirdPartyKofi')}</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">•</span>
                <span className="text-zinc-300">{t('thirdPartySupabase')}</span>
              </li>
            </ul>
          </section>

          {/* Affiliate Links */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-zinc-100 mb-4">
              {t('affiliateTitle')}
            </h2>
            <p className="text-zinc-300">{t('affiliateDesc')}</p>
          </section>

          {/* Storage */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-zinc-100 mb-4">
              {t('storageTitle')}
            </h2>
            <p className="text-zinc-300">{t('storageDesc')}</p>
          </section>

          {/* Rights */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-zinc-100 mb-4">
              {t('rightsTitle')}
            </h2>
            <p className="text-zinc-400 mb-4">{t('rightsIntro')}</p>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">✓</span>
                <span className="text-zinc-300">{t('rights1')}</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">✓</span>
                <span className="text-zinc-300">{t('rights2')}</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">✓</span>
                <span className="text-zinc-300">{t('rights3')}</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">✓</span>
                <span className="text-zinc-300">{t('rights4')}</span>
              </li>
            </ul>
          </section>

          {/* Contact */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-zinc-100 mb-4">
              {t('contactTitle')}
            </h2>
            <p className="text-zinc-300 mb-4">{t('contactDesc')}</p>
            <a
              href="mailto:contact@youtube-analytics.com"
              className="text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              contact@youtube-analytics.com
            </a>
          </section>
        </div>
      </main>
    </div>
  );
}

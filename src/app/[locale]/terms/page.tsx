import { getTranslations, setRequestLocale } from 'next-intl/server';
import { generatePageMetadata } from '@/lib/seo';
import Header from '@/components/shared/layout/Header';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'terms' });

  return generatePageMetadata({
    title: `${t('title')} - Creatix YT`,
    description: locale === 'es'
      ? 'Términos y condiciones de uso de Creatix YT.'
      : 'Creatix YT terms and conditions of use.',
    locale,
    path: '/terms',
  });
}

export default async function TermsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('terms');

  const currentDate = new Date().toLocaleDateString(locale === 'es' ? 'es-ES' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="min-h-screen bg-zinc-900">
      <Header />

      <main className="max-w-4xl mx-auto px-4 py-12">
        {/* Title */}
        <h1 className="text-3xl md:text-4xl font-bold text-zinc-100 mb-2">
          {t('title')}
        </h1>
        <p className="text-zinc-500 mb-8">
          {t('lastUpdated', { date: currentDate })}
        </p>

        {/* Content */}
        <div className="prose prose-invert prose-zinc max-w-none">
          {/* Acceptance */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-zinc-100 mb-4">
              {t('acceptanceTitle')}
            </h2>
            <p className="text-zinc-300">{t('acceptanceDesc')}</p>
          </section>

          {/* Service description */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-zinc-100 mb-4">
              {t('serviceTitle')}
            </h2>
            <p className="text-zinc-300 mb-4">{t('serviceDesc')}</p>
            <p className="text-zinc-400 mb-6">{t('serviceTools')}</p>

            {/* Subscription Tiers */}
            <h3 className="text-lg font-semibold text-zinc-100 mb-3">
              {t('serviceTiersTitle')}
            </h3>
            <p className="text-zinc-400 mb-4">{t('serviceTiersIntro')}</p>
            <div className="bg-zinc-800/50 rounded-xl p-4 border border-zinc-700/50">
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <span className="text-zinc-400 mt-1">•</span>
                  <span className="text-zinc-300">{t('serviceTierFree')}</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-cyan-400 mt-1">•</span>
                  <span className="text-zinc-300">{t('serviceTierSupporter')}</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-purple-400 mt-1">•</span>
                  <span className="text-zinc-300">{t('serviceTierPro')}</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-amber-400 mt-1">•</span>
                  <span className="text-zinc-300">{t('serviceTierVip')}</span>
                </li>
              </ul>
            </div>
          </section>

          {/* Acceptable use */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-zinc-100 mb-4">
              {t('useTitle')}
            </h2>
            <p className="text-zinc-400 mb-4">{t('useIntro')}</p>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">•</span>
                <span className="text-zinc-300">{t('use1')}</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">•</span>
                <span className="text-zinc-300">{t('use2')}</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">•</span>
                <span className="text-zinc-300">{t('use3')}</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">•</span>
                <span className="text-zinc-300">{t('use4')}</span>
              </li>
            </ul>
          </section>

          {/* Advertising */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-zinc-100 mb-4">
              {t('adsTitle')}
            </h2>
            <p className="text-zinc-300 mb-4">{t('adsDesc')}</p>
            <p className="text-zinc-400">{t('adsDisclaimer')}</p>
          </section>

          {/* Donations and Premium */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-zinc-100 mb-4">
              {t('donationsTitle')}
            </h2>
            <p className="text-zinc-300 mb-4">{t('donationsDesc')}</p>
            <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-xl p-4 mb-4">
              <p className="text-cyan-300">{t('donationsProductsNote')}</p>
            </div>
            <p className="text-zinc-300 mb-4">{t('donationsBenefits')}</p>
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4">
              <p className="text-amber-300 font-medium">{t('donationsNoRefund')}</p>
            </div>
          </section>

          {/* Affiliate links */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-zinc-100 mb-4">
              {t('affiliateTitle')}
            </h2>
            <p className="text-zinc-300 mb-4">{t('affiliateDesc')}</p>
            <p className="text-zinc-400">{t('affiliateTransparency')}</p>
          </section>

          {/* Intellectual property */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-zinc-100 mb-4">
              {t('ipTitle')}
            </h2>
            <p className="text-zinc-300">{t('ipDesc')}</p>
          </section>

          {/* Limitations */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-zinc-100 mb-4">
              {t('limitationsTitle')}
            </h2>
            <p className="text-zinc-400 mb-4">{t('limitationsIntro')}</p>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <span className="text-zinc-500 mt-1">•</span>
                <span className="text-zinc-300">{t('limitation1')}</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-zinc-500 mt-1">•</span>
                <span className="text-zinc-300">{t('limitation2')}</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-zinc-500 mt-1">•</span>
                <span className="text-zinc-300">{t('limitation3')}</span>
              </li>
            </ul>
          </section>

          {/* YouTube API */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-zinc-100 mb-4">
              {t('youtubeTitle')}
            </h2>
            <p className="text-zinc-300 mb-4">{t('youtubeDesc')}</p>
            <ul className="space-y-2">
              <li>
                <a
                  href="https://www.youtube.com/t/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  {t('youtubeTos')}
                </a>
              </li>
              <li>
                <a
                  href="https://policies.google.com/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  {t('googlePrivacy')}
                </a>
              </li>
            </ul>
          </section>

          {/* Jurisdiction */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-zinc-100 mb-4">
              {t('jurisdictionTitle')}
            </h2>
            <p className="text-zinc-300 mb-4">{t('jurisdictionDesc')}</p>
            <p className="text-zinc-300 mb-4">{t('jurisdictionVenue')}</p>
            <p className="text-zinc-400">{t('jurisdictionInternational')}</p>
          </section>

          {/* Dispute Resolution */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-zinc-100 mb-4">
              {t('disputeTitle')}
            </h2>
            <p className="text-zinc-300 mb-4">{t('disputeIntro')}</p>
            <div className="bg-zinc-800/30 rounded-xl p-6 border border-zinc-700/30 space-y-4">
              <p className="text-zinc-300">{t('disputeArbitration')}</p>
              <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-3">
                <p className="text-amber-300 text-sm font-medium">{t('disputeClassWaiver')}</p>
              </div>
              <p className="text-zinc-400 text-sm">{t('disputeOptOut')}</p>
            </div>
          </section>

          {/* Changes */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-zinc-100 mb-4">
              {t('changesTitle')}
            </h2>
            <p className="text-zinc-300">{t('changesDesc')}</p>
          </section>

          {/* Contact */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-zinc-100 mb-4">
              {t('contactTitle')}
            </h2>
            <p className="text-zinc-300 mb-2">{t('contactDesc')}</p>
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

import { getTranslations, setRequestLocale } from 'next-intl/server';
import { generatePageMetadata } from '@/lib/seo';
import Header from '@/components/shared/layout/Header';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'privacy' });

  return generatePageMetadata({
    title: `${t('title')} - Creatix YT`,
    description: locale === 'es'
      ? 'Política de privacidad de Creatix YT. Conoce cómo protegemos tus datos.'
      : 'Creatix YT privacy policy. Learn how we protect your data.',
    locale,
    path: '/privacy',
  });
}

export default async function PrivacyPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('privacy');

  const currentDate = new Date().toLocaleDateString(locale === 'es' ? 'es-ES' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const thirdPartyLinks = {
    supabase: 'https://supabase.com/privacy',
    kofi: 'https://ko-fi.com/privacy',
    adsterra: 'https://adsterra.com/privacy-policy/',
    resend: 'https://resend.com/legal/privacy-policy',
    youtube: 'https://policies.google.com/privacy',
  };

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
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">•</span>
                <span className="text-zinc-300">{t('dataIp')}</span>
              </li>
            </ul>
          </section>

          {/* Tool-specific Data Processing */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-zinc-100 mb-4">
              {t('toolDataTitle')}
            </h2>
            <p className="text-zinc-400 mb-4">{t('toolDataIntro')}</p>
            <div className="bg-zinc-800/50 rounded-xl p-4 border border-zinc-700/50">
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <span className="text-cyan-400 mt-1">•</span>
                  <span className="text-zinc-300">{t('toolDataChannel')}</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-cyan-400 mt-1">•</span>
                  <span className="text-zinc-300">{t('toolDataDescription')}</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-cyan-400 mt-1">•</span>
                  <span className="text-zinc-300">{t('toolDataComments')}</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-cyan-400 mt-1">•</span>
                  <span className="text-zinc-300">{t('toolDataTags')}</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-cyan-400 mt-1">•</span>
                  <span className="text-zinc-300">{t('toolDataTitle2')}</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-cyan-400 mt-1">•</span>
                  <span className="text-zinc-300">{t('toolDataRevenue')}</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-cyan-400 mt-1">•</span>
                  <span className="text-zinc-300">{t('toolDataThumbnail')}</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-cyan-400 mt-1">•</span>
                  <span className="text-zinc-300">{t('toolDataTrending')}</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-cyan-400 mt-1">•</span>
                  <span className="text-zinc-300">{t('toolDataAds')}</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-cyan-400 mt-1">•</span>
                  <span className="text-zinc-300">{t('toolDataCompare')}</span>
                </li>
              </ul>
            </div>
          </section>

          {/* Legal Basis (GDPR) */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-zinc-100 mb-4">
              {t('legalBasisTitle')}
            </h2>
            <p className="text-zinc-400 mb-4">{t('legalBasisIntro')}</p>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">•</span>
                <span className="text-zinc-300">{t('legalBasisConsent')}</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">•</span>
                <span className="text-zinc-300">{t('legalBasisContract')}</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">•</span>
                <span className="text-zinc-300">{t('legalBasisLegitimate')}</span>
              </li>
            </ul>
          </section>

          {/* Data Retention */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-zinc-100 mb-4">
              {t('retentionTitle')}
            </h2>
            <p className="text-zinc-400 mb-4">{t('retentionIntro')}</p>
            <div className="bg-zinc-800/50 rounded-xl p-4 border border-zinc-700/50">
              <table className="w-full text-sm">
                <tbody className="divide-y divide-zinc-700/50">
                  <tr>
                    <td className="py-2 text-zinc-400">{t('retentionAccount')}</td>
                  </tr>
                  <tr>
                    <td className="py-2 text-zinc-400">{t('retentionHistory')}</td>
                  </tr>
                  <tr>
                    <td className="py-2 text-zinc-400">{t('retentionIp')}</td>
                  </tr>
                  <tr>
                    <td className="py-2 text-zinc-400">{t('retentionVerification')}</td>
                  </tr>
                  <tr>
                    <td className="py-2 text-zinc-400">{t('retentionLogs')}</td>
                  </tr>
                  <tr>
                    <td className="py-2 text-zinc-400">{t('retentionDonations')}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* International Transfers */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-zinc-100 mb-4">
              {t('transfersTitle')}
            </h2>
            <p className="text-zinc-400 mb-4">{t('transfersIntro')}</p>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">•</span>
                <span className="text-zinc-300">{t('transfersSupabase')}</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">•</span>
                <span className="text-zinc-300">{t('transfersResend')}</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">•</span>
                <span className="text-zinc-300">{t('transfersKofi')}</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">•</span>
                <span className="text-zinc-300">{t('transfersAdsterra')}</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">•</span>
                <span className="text-zinc-300">{t('transfersYoutube')}</span>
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
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">•</span>
                <div>
                  <span className="text-zinc-300">{t('thirdPartyAds')}</span>
                  <a
                    href={thirdPartyLinks.adsterra}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-2 text-cyan-400 hover:text-cyan-300 text-sm"
                  >
                    {t('thirdPartyLinks.adsterra')} →
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">•</span>
                <div>
                  <span className="text-zinc-300">{t('thirdPartyKofi')}</span>
                  <a
                    href={thirdPartyLinks.kofi}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-2 text-cyan-400 hover:text-cyan-300 text-sm"
                  >
                    {t('thirdPartyLinks.kofi')} →
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">•</span>
                <div>
                  <span className="text-zinc-300">{t('thirdPartySupabase')}</span>
                  <a
                    href={thirdPartyLinks.supabase}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-2 text-cyan-400 hover:text-cyan-300 text-sm"
                  >
                    {t('thirdPartyLinks.supabase')} →
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">•</span>
                <div>
                  <span className="text-zinc-300">{t('thirdPartyResend')}</span>
                  <a
                    href={thirdPartyLinks.resend}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-2 text-cyan-400 hover:text-cyan-300 text-sm"
                  >
                    {t('thirdPartyLinks.resend')} →
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">•</span>
                <div>
                  <span className="text-zinc-300">{t('thirdPartyYoutube')}</span>
                  <a
                    href={thirdPartyLinks.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-2 text-cyan-400 hover:text-cyan-300 text-sm"
                  >
                    {t('thirdPartyLinks.youtube')} →
                  </a>
                </div>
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

          {/* General Rights */}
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
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">✓</span>
                <span className="text-zinc-300">{t('rights5')}</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">✓</span>
                <span className="text-zinc-300">{t('rights6')}</span>
              </li>
            </ul>
          </section>

          {/* Regional Rights */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-zinc-100 mb-6">
              {t('regionalRightsTitle')}
            </h2>

            {/* GDPR */}
            <div className="bg-zinc-800/30 rounded-xl p-6 border border-zinc-700/30 mb-4">
              <h3 className="text-lg font-semibold text-cyan-400 mb-3">
                {t('gdprTitle')}
              </h3>
              <p className="text-zinc-400 mb-3">{t('gdprIntro')}</p>
              <ul className="space-y-2 mb-4">
                <li className="flex items-start gap-3">
                  <span className="text-cyan-400 mt-1">•</span>
                  <span className="text-zinc-300">{t('gdprRight1')}</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-cyan-400 mt-1">•</span>
                  <span className="text-zinc-300">{t('gdprRight2')}</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-cyan-400 mt-1">•</span>
                  <span className="text-zinc-300">{t('gdprRight3')}</span>
                </li>
              </ul>
              <p className="text-zinc-500 text-sm">{t('gdprAuthority')}</p>
            </div>

            {/* CCPA */}
            <div id="ccpa" className="bg-zinc-800/30 rounded-xl p-6 border border-zinc-700/30 mb-4 scroll-mt-20">
              <h3 className="text-lg font-semibold text-cyan-400 mb-3">
                {t('ccpaTitle')}
              </h3>
              <p className="text-zinc-400 mb-3">{t('ccpaIntro')}</p>
              <ul className="space-y-2 mb-4">
                <li className="flex items-start gap-3">
                  <span className="text-cyan-400 mt-1">•</span>
                  <span className="text-zinc-300">{t('ccpaRight1')}</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-cyan-400 mt-1">•</span>
                  <span className="text-zinc-300">{t('ccpaRight2')}</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-cyan-400 mt-1">•</span>
                  <span className="text-zinc-300">{t('ccpaRight3')}</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-cyan-400 mt-1">•</span>
                  <span className="text-zinc-300">{t('ccpaRight4')}</span>
                </li>
              </ul>
              <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-lg p-3">
                <p className="text-cyan-300 text-sm">{t('ccpaNoSell')}</p>
              </div>
            </div>

            {/* PIPEDA */}
            <div className="bg-zinc-800/30 rounded-xl p-6 border border-zinc-700/30">
              <h3 className="text-lg font-semibold text-cyan-400 mb-3">
                {t('pipedaTitle')}
              </h3>
              <p className="text-zinc-400 mb-3">{t('pipedaIntro')}</p>
              <ul className="space-y-2 mb-4">
                <li className="flex items-start gap-3">
                  <span className="text-cyan-400 mt-1">•</span>
                  <span className="text-zinc-300">{t('pipedaRight1')}</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-cyan-400 mt-1">•</span>
                  <span className="text-zinc-300">{t('pipedaRight2')}</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-cyan-400 mt-1">•</span>
                  <span className="text-zinc-300">{t('pipedaRight3')}</span>
                </li>
              </ul>
              <p className="text-zinc-500 text-sm">{t('pipedaAuthority')}</p>
            </div>
          </section>

          {/* Data Breach */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-zinc-100 mb-4">
              {t('breachTitle')}
            </h2>
            <p className="text-zinc-300">{t('breachDesc')}</p>
          </section>

          {/* Children's Privacy */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-zinc-100 mb-4">
              {t('childrenTitle')}
            </h2>
            <p className="text-zinc-300">{t('childrenDesc')}</p>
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
            <p className="text-zinc-500 text-sm mt-4">{t('contactDpo')}</p>
          </section>
        </div>
      </main>
    </div>
  );
}

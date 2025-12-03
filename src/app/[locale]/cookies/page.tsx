import { getTranslations, setRequestLocale } from 'next-intl/server';
import { generatePageMetadata } from '@/lib/seo';
import { Link } from '@/i18n/routing';
import Header from '@/components/shared/layout/Header';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'cookiesPage' });

  return generatePageMetadata({
    title: `${t('title')} - YouTube Analytics`,
    description: locale === 'es'
      ? 'Política de cookies de YouTube Analytics. Conoce qué cookies utilizamos.'
      : 'YouTube Analytics cookie policy. Learn what cookies we use.',
    locale,
    path: '/cookies',
  });
}

export default async function CookiesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('cookiesPage');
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
          {/* What are cookies */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-zinc-100 mb-4">
              {t('whatAreTitle')}
            </h2>
            <p className="text-zinc-300">{t('whatAreDesc')}</p>
          </section>

          {/* Cookies we use */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-zinc-100 mb-4">
              {t('cookiesWeUseTitle')}
            </h2>
            <p className="text-zinc-400 mb-6">{t('cookiesWeUseIntro')}</p>

            {/* Essential cookies */}
            <div className="bg-zinc-800/50 border border-zinc-700/50 rounded-xl p-6 mb-4">
              <h3 className="text-lg font-medium text-zinc-100 mb-2">
                {t('essentialTitle')}
              </h3>
              <p className="text-zinc-400 mb-4">{t('essentialDesc')}</p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-zinc-700">
                      <th className="text-left py-2 text-zinc-300 font-medium">
                        {t('tableHeader')}
                      </th>
                      <th className="text-left py-2 text-zinc-300 font-medium">
                        {t('tablePurpose')}
                      </th>
                      <th className="text-left py-2 text-zinc-300 font-medium">
                        {t('tableDuration')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-zinc-700/50">
                      <td className="py-3 text-zinc-100">{t('cookieSession')}</td>
                      <td className="py-3 text-zinc-400">{t('cookieSessionPurpose')}</td>
                      <td className="py-3 text-zinc-400">{t('cookieSessionDuration')}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Functional cookies */}
            <div className="bg-zinc-800/50 border border-zinc-700/50 rounded-xl p-6 mb-4">
              <h3 className="text-lg font-medium text-zinc-100 mb-2">
                {t('functionalTitle')}
              </h3>
              <p className="text-zinc-400 mb-4">{t('functionalDesc')}</p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-zinc-700">
                      <th className="text-left py-2 text-zinc-300 font-medium">
                        {t('tableHeader')}
                      </th>
                      <th className="text-left py-2 text-zinc-300 font-medium">
                        {t('tablePurpose')}
                      </th>
                      <th className="text-left py-2 text-zinc-300 font-medium">
                        {t('tableDuration')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-zinc-700/50">
                      <td className="py-3 text-zinc-100">{t('cookieConsent')}</td>
                      <td className="py-3 text-zinc-400">{t('cookieConsentPurpose')}</td>
                      <td className="py-3 text-zinc-400">{t('cookieConsentDuration')}</td>
                    </tr>
                    <tr className="border-b border-zinc-700/50">
                      <td className="py-3 text-zinc-100">{t('cookieTheme')}</td>
                      <td className="py-3 text-zinc-400">{t('cookieThemePurpose')}</td>
                      <td className="py-3 text-zinc-400">{t('cookieThemeDuration')}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Advertising cookies */}
            <div className="bg-zinc-800/50 border border-zinc-700/50 rounded-xl p-6">
              <h3 className="text-lg font-medium text-zinc-100 mb-2">
                {t('advertisingTitle')}
              </h3>
              <p className="text-zinc-400 mb-4">{t('advertisingDesc')}</p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-zinc-700">
                      <th className="text-left py-2 text-zinc-300 font-medium">
                        {t('tableHeader')}
                      </th>
                      <th className="text-left py-2 text-zinc-300 font-medium">
                        {t('tablePurpose')}
                      </th>
                      <th className="text-left py-2 text-zinc-300 font-medium">
                        {t('tableDuration')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-zinc-700/50">
                      <td className="py-3 text-zinc-100">{t('cookieAdsterra')}</td>
                      <td className="py-3 text-zinc-400">{t('cookieAdsterraPurpose')}</td>
                      <td className="py-3 text-zinc-400">{t('cookieAdsterraDuration')}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-zinc-500 text-sm mt-4 italic">{t('advertisingNote')}</p>
            </div>
          </section>

          {/* How to manage */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-zinc-100 mb-4">
              {t('manageTitle')}
            </h2>
            <p className="text-zinc-400 mb-4">{t('manageDesc')}</p>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">•</span>
                <span className="text-zinc-300">{t('manageOption1')}</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 mt-1">•</span>
                <span className="text-zinc-300">{t('manageOption2')}</span>
              </li>
            </ul>
          </section>

          {/* Browser settings */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-zinc-100 mb-4">
              {t('browserSettingsTitle')}
            </h2>
            <p className="text-zinc-400 mb-4">{t('browserSettingsDesc')}</p>
            <ul className="space-y-2">
              <li>
                <a
                  href="https://support.google.com/chrome/answer/95647"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  Google Chrome
                </a>
              </li>
              <li>
                <a
                  href="https://support.mozilla.org/kb/enhanced-tracking-protection-firefox-desktop"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  Mozilla Firefox
                </a>
              </li>
              <li>
                <a
                  href="https://support.apple.com/guide/safari/manage-cookies-sfri11471/mac"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  Safari
                </a>
              </li>
              <li>
                <a
                  href="https://support.microsoft.com/microsoft-edge/delete-cookies-in-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  Microsoft Edge
                </a>
              </li>
            </ul>
          </section>
        </div>
      </main>
    </div>
  );
}

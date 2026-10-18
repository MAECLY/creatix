import { getTranslations, setRequestLocale } from 'next-intl/server';
import { generatePageMetadata } from '@/lib/seo';
import {
  ExternalLink,
  GOOGLE_PRIVACY_URL,
  LegalCallout,
  LegalContact,
  LegalList,
  LegalPage,
  LegalSection,
  LegalText,
  formatLegalDate,
} from '@/components/legal/LegalPage';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'cookiesPage' });

  return generatePageMetadata({
    title: `${t('title')} - Creatix YT`,
    description: t('whatAreDesc'),
    locale,
    path: '/cookies',
  });
}

const BROWSERS = [
  { name: 'Chrome', href: 'https://support.google.com/chrome/answer/95647' },
  { name: 'Firefox', href: 'https://support.mozilla.org/kb/enhanced-tracking-protection-firefox-desktop' },
  { name: 'Safari', href: 'https://support.apple.com/guide/safari/manage-cookies-sfri11471/mac' },
  {
    name: 'Edge',
    href: 'https://support.microsoft.com/microsoft-edge/delete-cookies-in-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09',
  },
] as const;

type CookieRow = { name: string; purpose: string; duration: string };

function CookieTable({ rows, headers }: { rows: CookieRow[]; headers: [string, string, string] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-zinc-700">
            {headers.map((header) => (
              <th key={header} scope="col" className="text-left py-2 pr-4 text-zinc-300 font-medium">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-700/50">
          {rows.map((row) => (
            <tr key={row.name}>
              <td className="py-3 pr-4 text-zinc-100 font-mono text-xs sm:text-sm">{row.name}</td>
              <td className="py-3 pr-4 text-zinc-400">{row.purpose}</td>
              <td className="py-3 text-zinc-400">{row.duration}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function CookiesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('cookiesPage');

  const headers: [string, string, string] = [t('tableHeader'), t('tablePurpose'), t('tableDuration')];
  const row = (key: 'cookieSession' | 'cookieLocale' | 'cookieConsent' | 'cookieGa'): CookieRow => ({
    name: t(key),
    purpose: t(`${key}Purpose`),
    duration: t(`${key}Duration`),
  });

  return (
    <LegalPage title={t('title')} lastUpdated={t('lastUpdated', { date: formatLegalDate(locale) })}>
      <LegalSection id="what" title={t('whatAreTitle')}>
        <LegalText>{t('whatAreDesc')}</LegalText>
      </LegalSection>

      <LegalSection id="cookies" title={t('cookiesWeUseTitle')}>
        <LegalText muted>{t('cookiesWeUseIntro')}</LegalText>

        <div className="bg-zinc-800/50 border border-zinc-700/50 rounded-xl p-6 mb-4">
          <h3 className="text-lg font-medium text-zinc-100 mb-2">{t('essentialTitle')}</h3>
          <p className="text-zinc-400 mb-4">{t('essentialDesc')}</p>
          <CookieTable headers={headers} rows={[row('cookieSession'), row('cookieLocale'), row('cookieConsent')]} />
        </div>

        <div className="bg-zinc-800/50 border border-zinc-700/50 rounded-xl p-6 mb-4">
          <h3 className="text-lg font-medium text-zinc-100 mb-2">{t('analyticsTitle')}</h3>
          <p className="text-zinc-400 mb-4">{t('analyticsDesc')}</p>
          <CookieTable headers={headers} rows={[row('cookieGa')]} />
        </div>
      </LegalSection>

      <LegalSection id="no-ads" title={t('noAdsTitle')}>
        <LegalCallout>{t('noAdsDesc')}</LegalCallout>
      </LegalSection>

      <LegalSection id="third-party" title={t('thirdPartyCookies')}>
        <LegalText muted>{t('thirdPartyCookiesDesc')}</LegalText>
        <LegalList
          items={[
            <span key="google">
              {t('thirdPartyGoogle')} <ExternalLink href={GOOGLE_PRIVACY_URL}>policies.google.com/privacy</ExternalLink>
            </span>,
          ]}
        />
      </LegalSection>

      <LegalSection id="manage" title={t('manageTitle')}>
        <LegalText muted>{t('manageDesc')}</LegalText>
        <LegalList items={[t('manageOption1'), t('manageOption2'), t('manageOption3')]} />
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-3">
          <p className="text-amber-300 text-sm">{t('rejectWarning')}</p>
        </div>
      </LegalSection>

      <LegalSection id="browsers" title={t('browserSettingsTitle')}>
        <LegalText muted>{t('browserSettingsDesc')}</LegalText>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {BROWSERS.map((browser) => (
            <a
              key={browser.name}
              href={browser.href}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-zinc-800/50 border border-zinc-700/50 rounded-lg p-4 text-center hover:border-cyan-500/50 transition-colors"
            >
              <span className="text-cyan-400">{browser.name}</span>
            </a>
          ))}
        </div>
      </LegalSection>

      <LegalContact title={t('contactTitle')} description={t('contactDesc')} />
    </LegalPage>
  );
}

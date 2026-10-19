import { getTranslations, setRequestLocale } from 'next-intl/server';
import { generatePageMetadata } from '@/lib/seo';
import { SOURCE_REPO_URL, TRADEMARKS_URL } from '@/config/site';
import {
  ExternalLink,
  GOOGLE_PRIVACY_URL,
  LegalContact,
  LegalList,
  LegalPage,
  LegalSection,
  LegalText,
  YOUTUBE_TOS_URL,
  formatLegalDate,
} from '@/components/legal/LegalPage';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'terms' });

  return generatePageMetadata({
    title: `${t('title')} - Creatix YT`,
    description: t('acceptanceDesc'),
    locale,
    path: '/terms',
  });
}

export default async function TermsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('terms');

  return (
    <LegalPage title={t('title')} lastUpdated={t('lastUpdated', { date: formatLegalDate(locale) })}>
      <LegalSection id="acceptance" title={t('acceptanceTitle')}>
        <LegalText>{t('acceptanceDesc')}</LegalText>
      </LegalSection>

      <LegalSection id="service" title={t('serviceTitle')}>
        <LegalText>{t('serviceDesc')}</LegalText>
        <LegalText muted>{t('serviceTools')}</LegalText>
        <h3 className="text-lg font-semibold text-zinc-100 mb-3">{t('serviceFreeTitle')}</h3>
        <LegalText muted>{t('serviceFreeDesc')}</LegalText>
      </LegalSection>

      <LegalSection id="accounts" title={t('accountTitle')}>
        <LegalText>{t('accountDesc')}</LegalText>
      </LegalSection>

      <LegalSection id="acceptable-use" title={t('useTitle')}>
        <LegalText muted>{t('useIntro')}</LegalText>
        <LegalList items={[t('use1'), t('use2'), t('use3'), t('use4')]} />
      </LegalSection>

      <LegalSection id="youtube" title={t('youtubeTitle')}>
        <LegalText>{t('youtubeDesc')}</LegalText>
        <LegalList
          items={[
            <ExternalLink key="tos" href={YOUTUBE_TOS_URL}>
              {t('youtubeTos')}
            </ExternalLink>,
            <ExternalLink key="privacy" href={GOOGLE_PRIVACY_URL}>
              {t('googlePrivacy')}
            </ExternalLink>,
          ]}
        />
        <LegalText>{t('youtubeEstimates')}</LegalText>
        <LegalText muted>{t('youtubeAffiliation')}</LegalText>
      </LegalSection>

      <LegalSection id="license" title={t('licenseTitle')}>
        <LegalText>{t('licenseDesc')}</LegalText>
        <LegalText>{t('trademarkDesc')}</LegalText>
        <LegalList
          items={[
            <ExternalLink key="source" href={SOURCE_REPO_URL}>
              {t('licenseLink')}
            </ExternalLink>,
            <ExternalLink key="trademarks" href={TRADEMARKS_URL}>
              {t('trademarkLink')}
            </ExternalLink>,
          ]}
        />
      </LegalSection>

      <LegalSection id="content" title={t('contentTitle')}>
        <LegalText>{t('contentDesc')}</LegalText>
      </LegalSection>

      <LegalSection id="warranty" title={t('limitationsTitle')}>
        <LegalText muted>{t('limitationsIntro')}</LegalText>
        <LegalList items={[t('limitation1'), t('limitation2'), t('limitation3')]} />
        <LegalText>{t('liabilityDesc')}</LegalText>
      </LegalSection>

      <LegalSection id="suspension" title={t('terminationTitle')}>
        <LegalText>{t('terminationDesc')}</LegalText>
      </LegalSection>

      <LegalSection id="law" title={t('jurisdictionTitle')}>
        <LegalText>{t('jurisdictionDesc')}</LegalText>
        <LegalText muted>{t('jurisdictionInternational')}</LegalText>
      </LegalSection>

      <LegalSection id="changes" title={t('changesTitle')}>
        <LegalText>{t('changesDesc')}</LegalText>
      </LegalSection>

      <LegalContact title={t('contactTitle')} description={t('contactDesc')} />
    </LegalPage>
  );
}

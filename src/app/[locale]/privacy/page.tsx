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
  YOUTUBE_TOS_URL,
  formatLegalDate,
} from '@/components/legal/LegalPage';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'privacy' });

  return generatePageMetadata({
    title: `${t('title')} - Creatix YT`,
    description: t('intro'),
    locale,
    path: '/privacy',
  });
}

const PROCESSORS = [
  { key: 'Firebase', link: 'firebase', href: 'https://firebase.google.com/support/privacy' },
  { key: 'Vercel', link: 'vercel', href: 'https://vercel.com/legal/privacy-policy' },
  { key: 'Resend', link: 'resend', href: 'https://resend.com/legal/privacy-policy' },
  { key: 'Google', link: 'google', href: GOOGLE_PRIVACY_URL },
] as const;

export default async function PrivacyPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('privacy');

  return (
    <LegalPage title={t('title')} lastUpdated={t('lastUpdated', { date: formatLegalDate(locale) })} intro={t('intro')}>
      <LegalSection id="summary" title={t('summaryTitle')}>
        <LegalList marker="✓" items={[t('summary1'), t('summary2'), t('summary3'), t('summary4')]} />
      </LegalSection>

      <LegalSection id="controller" title={t('controllerTitle')}>
        <LegalText>{t('controllerDesc')}</LegalText>
      </LegalSection>

      <LegalSection id="data" title={t('dataTitle')}>
        <LegalText muted>{t('dataIntro')}</LegalText>
        <LegalList
          items={[
            t('dataAccount'),
            t('dataHistory'),
            t('dataUsage'),
            t('dataFeedback'),
            t('dataReports'),
            t('dataAnalytics'),
            t('dataLogs'),
          ]}
        />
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
        <LegalText>{t('youtubeRetention')}</LegalText>
        <LegalText muted>{t('youtubeEstimates')}</LegalText>
      </LegalSection>

      <LegalSection id="tools" title={t('toolsTitle')}>
        <LegalText>{t('toolsDesc')}</LegalText>
      </LegalSection>

      <LegalSection id="use" title={t('howWeUseTitle')}>
        <LegalText muted>{t('howWeUseIntro')}</LegalText>
        <LegalList items={[t('howWeUse1'), t('howWeUse2'), t('howWeUse3'), t('howWeUse4')]} />
        <LegalCallout>{t('howWeUseNoSell')}</LegalCallout>
      </LegalSection>

      <LegalSection id="legal-basis" title={t('legalBasisTitle')}>
        <LegalText muted>{t('legalBasisIntro')}</LegalText>
        <LegalList items={[t('legalBasisContract'), t('legalBasisLegitimate'), t('legalBasisConsent')]} />
      </LegalSection>

      <LegalSection id="processors" title={t('processorsTitle')}>
        <LegalText muted>{t('processorsIntro')}</LegalText>
        <LegalList
          items={PROCESSORS.map(({ key, link, href }) => (
            <span key={key}>
              {t(`processor${key}`)}{' '}
              <ExternalLink href={href}>{t(`processorLinks.${link}`)} →</ExternalLink>
            </span>
          ))}
        />
      </LegalSection>

      <LegalSection id="retention" title={t('retentionTitle')}>
        <LegalList
          items={[
            t('retentionAccount'),
            t('retentionYoutube'),
            t('retentionUsage'),
            t('retentionFeedback'),
            t('retentionReports'),
            t('retentionLogs'),
          ]}
        />
      </LegalSection>

      <LegalSection id="deletion" title={t('deletionTitle')}>
        <LegalText>{t('deletionDesc')}</LegalText>
      </LegalSection>

      <LegalSection id="security" title={t('securityTitle')}>
        <LegalText>{t('securityDesc')}</LegalText>
      </LegalSection>

      <LegalSection id="rights" title={t('rightsTitle')}>
        <LegalText muted>{t('rightsIntro')}</LegalText>
        <LegalList
          marker="✓"
          items={[t('rights1'), t('rights2'), t('rights3'), t('rights4'), t('rights5'), t('rights6')]}
        />
        <LegalText>{t('rightsHow')}</LegalText>
      </LegalSection>

      <LegalSection id="regional-rights" title={t('regionalRightsTitle')}>
        {(['gdpr', 'ccpa', 'pipeda'] as const).map((region) => (
          <div
            key={region}
            id={region}
            className="bg-zinc-800/30 rounded-xl p-6 border border-zinc-700/30 mb-4 scroll-mt-20"
          >
            <h3 className="text-lg font-semibold text-cyan-400 mb-3">{t(`${region}Title`)}</h3>
            <p className="text-zinc-300">{t(`${region}Desc`)}</p>
          </div>
        ))}
      </LegalSection>

      <LegalSection id="children" title={t('childrenTitle')}>
        <LegalText>{t('childrenDesc')}</LegalText>
      </LegalSection>

      <LegalSection id="changes" title={t('changesTitle')}>
        <LegalText>{t('changesDesc')}</LegalText>
      </LegalSection>

      <LegalContact title={t('contactTitle')} description={t('contactDesc')} />
    </LegalPage>
  );
}

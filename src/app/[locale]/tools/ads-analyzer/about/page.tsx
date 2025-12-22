import { getTranslations, setRequestLocale } from 'next-intl/server';
import { generatePageMetadata, generateHowToJsonLd, toolsHowToData } from '@/lib/seo';
import ToolAboutPage from '@/components/tools/ToolAboutPage';

type Props = {
  params: Promise<{ locale: string }>;
};

const TOOL_SLUG = 'ads-analyzer';

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'toolsAbout.adsAnalyzer' });

  return generatePageMetadata({
    title: `${t('title')} - Creatix YT`,
    description: t('description'),
    locale,
    path: `/tools/${TOOL_SLUG}/about`,
  });
}

const AdsIcon = (
  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"
    />
  </svg>
);

export default async function AdsAnalyzerAboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const howToData = toolsHowToData[TOOL_SLUG]?.[locale as 'es' | 'en'];
  const howToJsonLd = howToData
    ? generateHowToJsonLd({
        name: howToData.name,
        description: howToData.description,
        steps: howToData.steps,
        locale,
      })
    : null;

  return (
    <>
      {howToJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(howToJsonLd) }}
        />
      )}
      <ToolAboutPage
        toolKey="adsAnalyzer"
        requiredTier="PRO"
        icon={AdsIcon}
      />
    </>
  );
}

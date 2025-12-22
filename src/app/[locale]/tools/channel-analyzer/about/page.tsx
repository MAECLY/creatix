import { getTranslations, setRequestLocale } from 'next-intl/server';
import { generatePageMetadata, generateHowToJsonLd, toolsHowToData } from '@/lib/seo';
import ToolAboutPage from '@/components/tools/ToolAboutPage';

type Props = {
  params: Promise<{ locale: string }>;
};

const TOOL_SLUG = 'channel-analyzer';

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'toolsAbout.channelAnalyzer' });

  return generatePageMetadata({
    title: `${t('title')} - Creatix YT`,
    description: t('description'),
    locale,
    path: `/tools/${TOOL_SLUG}/about`,
  });
}

const AnalyzerIcon = (
  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
    />
  </svg>
);

export default async function ChannelAnalyzerAboutPage({ params }: Props) {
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
        toolKey="channelAnalyzer"
        requiredTier="FREE"
        icon={AnalyzerIcon}
      />
    </>
  );
}

import { getTranslations, setRequestLocale } from 'next-intl/server';
import { generatePageMetadata, generateHowToJsonLd, toolsHowToData } from '@/lib/seo';
import ToolAboutPage from '@/components/tools/ToolAboutPage';

type Props = {
  params: Promise<{ locale: string }>;
};

const TOOL_SLUG = 'description-analyzer';

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'toolsAbout.descriptionAnalyzer' });

  return generatePageMetadata({
    title: `${t('title')} - Creatix YT`,
    description: t('description'),
    locale,
    path: `/tools/${TOOL_SLUG}/about`,
  });
}

const DescriptionIcon = (
  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
    />
  </svg>
);

export default async function DescriptionAnalyzerAboutPage({ params }: Props) {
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
        toolKey="descriptionAnalyzer"
        requiredTier="FREE"
        icon={DescriptionIcon}
      />
    </>
  );
}

import { getTranslations, setRequestLocale } from 'next-intl/server';
import { generatePageMetadata, generateHowToJsonLd, toolsHowToData } from '@/lib/seo';
import ToolAboutPage from '@/components/tools/ToolAboutPage';

type Props = {
  params: Promise<{ locale: string }>;
};

const TOOL_SLUG = 'trending-thumbnails';

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'toolsAbout.trendingThumbnails' });

  return generatePageMetadata({
    title: `${t('title')} - Creatix YT`,
    description: t('description'),
    locale,
    path: `/tools/${TOOL_SLUG}/about`,
  });
}

const TrendingIcon = (
  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
    />
  </svg>
);

export default async function TrendingThumbnailsAboutPage({ params }: Props) {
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
        toolKey="trendingThumbnails"
        requiredTier="SUPPORTER"
        icon={TrendingIcon}
      />
    </>
  );
}

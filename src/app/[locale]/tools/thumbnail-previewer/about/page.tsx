import { getTranslations, setRequestLocale } from 'next-intl/server';
import { generatePageMetadata, generateHowToJsonLd, toolsHowToData } from '@/lib/seo';
import ToolAboutPage from '@/components/tools/ToolAboutPage';

type Props = {
  params: Promise<{ locale: string }>;
};

const TOOL_SLUG = 'thumbnail-previewer';

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'toolsAbout.thumbnailPreviewer' });

  return generatePageMetadata({
    title: `${t('title')} - Creatix YT`,
    description: t('description'),
    locale,
    path: `/tools/${TOOL_SLUG}/about`,
  });
}

const ThumbnailIcon = (
  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
    />
  </svg>
);

export default async function ThumbnailPreviewerAboutPage({ params }: Props) {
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
        toolKey="thumbnailPreviewer"
        requiredTier="SUPPORTER"
        icon={ThumbnailIcon}
      />
    </>
  );
}

import { getTranslations, setRequestLocale } from 'next-intl/server';
import { generatePageMetadata } from '@/lib/seo';
import TagsExtractorContent from './TagsExtractorContent';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'tools.tagsExtractor' });

  return generatePageMetadata({
    title: `${t('title')} - Creatix YT`,
    description:
      locale === 'es'
        ? 'Extrae y analiza los tags de cualquier video de YouTube. Descubre qué tags funcionan mejor.'
        : 'Extract and analyze tags from any YouTube video. Discover which tags perform best.',
    locale,
    path: '/tools/tags-extractor',
  });
}

export default async function TagsExtractorPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <TagsExtractorContent />;
}

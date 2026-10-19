import { getTranslations, setRequestLocale } from 'next-intl/server';
import { generatePageMetadata } from '@/lib/seo';
import TrendingThumbnailsContent from './TrendingThumbnailsContent';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'tools.trendingThumbnails' });

  return generatePageMetadata({
    title: `${t('title')} - Creatix YT`,
    description: locale === 'es'
      ? 'Explora los thumbnails de videos trending en YouTube para inspirarte y descubrir qué funciona.'
      : 'Explore trending YouTube video thumbnails to get inspired and discover what works.',
    locale,
    path: '/tools/trending-thumbnails',
  });
}

export default async function TrendingThumbnailsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <TrendingThumbnailsContent />
  );
}

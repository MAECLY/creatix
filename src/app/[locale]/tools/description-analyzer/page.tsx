import { Suspense } from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { generatePageMetadata } from '@/lib/seo';
import ToolPageFallback from '@/components/tools/ToolPageFallback';
import DescriptionAnalyzerContent from './DescriptionAnalyzerContent';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'tools.descriptionAnalyzer' });

  return generatePageMetadata({
    title: `${t('title')} - Creatix YT`,
    description:
      locale === 'es'
        ? 'Analiza y optimiza las descripciones de tus videos de YouTube para mejor SEO y discoverability.'
        : 'Analyze and optimize your YouTube video descriptions for better SEO and discoverability.',
    locale,
    path: '/tools/description-analyzer',
  });
}

export default async function DescriptionAnalyzerPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('tools.descriptionAnalyzer');

  // The client part reads the query string: keep the heading in the static HTML.
  return (
    <Suspense fallback={<ToolPageFallback title={t('title')} description={t('description')} />}>
      <DescriptionAnalyzerContent />
    </Suspense>
  );
}

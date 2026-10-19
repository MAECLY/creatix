import { Suspense } from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { generatePageMetadata } from '@/lib/seo';
import ToolPageFallback from '@/components/tools/ToolPageFallback';
import TitleGeneratorContent from './TitleGeneratorContent';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'tools.titleGenerator' });

  return generatePageMetadata({
    title: `${t('title')} - Creatix YT`,
    description:
      locale === 'es'
        ? 'Analiza los patrones de títulos de tu canal y optimiza tus próximos videos con datos reales.'
        : 'Analyze your channel title patterns and optimize your next videos with real data.',
    locale,
    path: '/tools/title-generator',
  });
}

export default async function TitleGeneratorPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('tools.titleGenerator');

  // The client part reads the query string: keep the heading in the static HTML.
  return (
    <Suspense fallback={<ToolPageFallback title={t('title')} description={t('description')} />}>
      <TitleGeneratorContent />
    </Suspense>
  );
}

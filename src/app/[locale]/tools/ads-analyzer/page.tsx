import { Suspense } from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { generatePageMetadata } from '@/lib/seo';
import ToolPageFallback from '@/components/tools/ToolPageFallback';
import AdsAnalyzerContent from './AdsAnalyzerContent';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'tools.adsAnalyzer' });

  return generatePageMetadata({
    title: `${t('title')} - Creatix YT`,
    description:
      locale === 'es'
        ? 'Analiza y planifica tus campanas de publicidad en YouTube. Calcula ROI, selecciona videos y detecta promocion pagada.'
        : 'Analyze and plan your YouTube ad campaigns. Calculate ROI, select videos, and detect paid promotion.',
    locale,
    path: '/tools/ads-analyzer',
  });
}

export default async function AdsAnalyzerPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('tools.adsAnalyzer');

  // The client part reads the query string: keep the heading in the static HTML.
  return (
    <Suspense fallback={<ToolPageFallback title={t('title')} description={t('description')} />}>
      <AdsAnalyzerContent />
    </Suspense>
  );
}

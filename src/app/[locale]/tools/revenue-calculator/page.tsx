import { getTranslations, setRequestLocale } from 'next-intl/server';
import { generatePageMetadata } from '@/lib/seo';
import RevenueCalculatorContent from './RevenueCalculatorContent';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'tools.revenueCalculator' });

  return generatePageMetadata({
    title: `${t('title')} - Creatix YT`,
    description:
      locale === 'es'
        ? 'Calcula tus ingresos potenciales de YouTube con estimaciones de CPM, proyecciones y análisis de patrocinios.'
        : 'Calculate your potential YouTube earnings with CPM estimates, projections, and sponsorship analysis.',
    locale,
    path: '/tools/revenue-calculator',
  });
}

export default async function RevenueCalculatorPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <RevenueCalculatorContent />;
}

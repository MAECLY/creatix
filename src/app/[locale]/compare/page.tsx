import { getTranslations, setRequestLocale } from 'next-intl/server';
import { generatePageMetadata } from '@/lib/seo';
import CompareContent from './CompareContent';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'insights' });

  return generatePageMetadata({
    title: `${t('compare.title')} - Creatix YT`,
    description: locale === 'es'
      ? 'Compara múltiples canales de YouTube lado a lado con estadísticas detalladas.'
      : 'Compare multiple YouTube channels side by side with detailed statistics.',
    locale,
    path: '/compare',
  });
}

export default async function ComparePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <CompareContent />
  );
}

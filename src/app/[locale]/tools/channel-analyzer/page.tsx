import { getTranslations, setRequestLocale } from 'next-intl/server';
import { generatePageMetadata } from '@/lib/seo';
import ChannelAnalyzerContent from './ChannelAnalyzerContent';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'tools.channelAnalyzer' });

  return generatePageMetadata({
    title: `${t('title')} - Creatix YT`,
    description: locale === 'es'
      ? 'Analiza las estadísticas y rendimiento de cualquier canal de YouTube.'
      : 'Analyze any YouTube channel\'s statistics and performance.',
    locale,
    path: '/tools/channel-analyzer',
  });
}

export default async function ChannelAnalyzerPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <ChannelAnalyzerContent />
  );
}

import { getTranslations, setRequestLocale } from 'next-intl/server';
import { generatePageMetadata } from '@/lib/seo';
import CommentsAnalyzerContent from './CommentsAnalyzerContent';

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ videoId?: string; channelId?: string; mode?: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'tools.commentsAnalyzer' });

  return generatePageMetadata({
    title: `${t('title')} - Creatix YT`,
    description:
      locale === 'es'
        ? 'Analiza comentarios de YouTube con sentimiento, temas, idiomas, spam y m\u00e1s. Herramienta completa de an\u00e1lisis de comentarios.'
        : 'Analyze YouTube comments with sentiment, topics, languages, spam detection and more. Complete comment analysis tool.',
    locale,
    path: '/tools/comments-analyzer',
  });
}

export default async function CommentsAnalyzerPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const resolvedSearchParams = await searchParams;
  setRequestLocale(locale);

  return (
    <CommentsAnalyzerContent
      initialVideoId={resolvedSearchParams.videoId}
      initialChannelId={resolvedSearchParams.channelId}
      initialMode={resolvedSearchParams.mode as 'video' | 'channel' | undefined}
    />
  );
}

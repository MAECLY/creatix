import { getTranslations, setRequestLocale } from 'next-intl/server';
import { generatePageMetadata } from '@/lib/seo';
import ThumbnailPreviewerContent from './ThumbnailPreviewerContent';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'tools.thumbnailPreviewer' });

  return generatePageMetadata({
    title: `${t('title')} - Creatix YT`,
    description: locale === 'es'
      ? 'Previsualiza cómo se verán tus miniaturas de YouTube en diferentes dispositivos y contextos.'
      : 'Preview how your YouTube thumbnails will look on different devices and contexts.',
    locale,
    path: '/tools/thumbnail-previewer',
  });
}

export default async function ThumbnailPreviewerPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <ThumbnailPreviewerContent />
  );
}

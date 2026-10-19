import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import FeedbackContent from './FeedbackContent';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'pageTitles' });
  return {
    title: `${t('feedback')} - Creatix YT`,
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default function FeedbackPage() {
  return <FeedbackContent />;
}

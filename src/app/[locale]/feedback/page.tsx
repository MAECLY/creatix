import { getTranslations, setRequestLocale } from 'next-intl/server';
import FeedbackPageContent from './FeedbackPageContent';
import { generatePageMetadata } from '@/lib/seo';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'feedback' });

  return generatePageMetadata({
    title: t('page.title'),
    description: t('page.subtitle'),
    locale,
    path: '/feedback',
  });
}

export default async function FeedbackPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <FeedbackPageContent />;
}

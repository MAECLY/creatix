import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import ReportsContent from './ReportsContent';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'pageTitles' });
  return {
    title: `${t('reports')} - Creatix YT`,
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default function ReportsPage() {
  return <ReportsContent />;
}

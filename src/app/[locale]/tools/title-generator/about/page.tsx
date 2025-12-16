import { getTranslations, setRequestLocale } from 'next-intl/server';
import { generatePageMetadata } from '@/lib/seo';
import ToolAboutPage from '@/components/tools/ToolAboutPage';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'toolsAbout.titleGenerator' });

  return generatePageMetadata({
    title: `${t('title')} - YouTube Analytics Tools`,
    description: t('description'),
    locale,
    path: '/tools/title-generator/about',
  });
}

const TitleIcon = (
  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
    />
  </svg>
);

export default async function TitleGeneratorAboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <ToolAboutPage
      toolKey="titleGenerator"
      requiredTier="SUPPORTER"
      icon={TitleIcon}
    />
  );
}

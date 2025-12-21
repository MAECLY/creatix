import { Suspense } from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { generatePageMetadata } from '@/lib/seo';
import Header from '@/components/shared/layout/Header';
import FAQContent from './FAQContent';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'faqPage' });

  return generatePageMetadata({
    title: `${t('title')} - Creatix YT`,
    description: locale === 'es'
      ? 'Encuentra respuestas a preguntas frecuentes sobre nuestras herramientas de Creatix YT, planes premium, privacidad y mas.'
      : 'Find answers to frequently asked questions about our Creatix YT tools, premium plans, privacy, and more.',
    locale,
    path: '/faq',
  });
}

export default async function FAQPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('faqPage');

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-800">
      <Header />

      <main className="max-w-4xl mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-zinc-100 mb-4">{t('title')}</h1>
          <p className="text-xl text-zinc-400 max-w-2xl mx-auto">{t('subtitle')}</p>
        </div>

        {/* FAQ Content */}
        <Suspense fallback={
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-2 border-cyan-500 border-t-transparent" />
          </div>
        }>
          <FAQContent locale={locale} />
        </Suspense>
      </main>
    </div>
  );
}

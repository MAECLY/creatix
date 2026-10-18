import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Code2, Gift, HeartHandshake, MessageSquare, Wrench, HelpCircle } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { generatePageMetadata } from '@/lib/seo';
import Header from '@/components/shared/layout/Header';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'openSource' });

  return generatePageMetadata({
    title: `${t('title')} - Creatix YT`,
    description: t('subtitle'),
    locale,
    path: '/open-source',
  });
}

const SECTIONS = [
  { key: 'free', icon: Gift },
  { key: 'license', icon: Code2 },
  { key: 'help', icon: HeartHandshake },
] as const;

export default async function OpenSourcePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('openSource');

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-800">
      <Header />

      <main className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 mb-6">
            <Code2 className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-zinc-100 mb-4">{t('title')}</h1>
          <p className="text-xl text-zinc-400 max-w-2xl mx-auto">{t('subtitle')}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {SECTIONS.map(({ key, icon: Icon }) => (
            <section
              key={key}
              className="bg-zinc-800/50 rounded-2xl border border-zinc-700/50 p-6"
            >
              <Icon className="w-7 h-7 text-cyan-400 mb-4" />
              <h2 className="text-lg font-bold text-zinc-100 mb-2">{t(`${key}.title`)}</h2>
              <p className="text-zinc-400 text-sm leading-relaxed">{t(`${key}.description`)}</p>
            </section>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/tools"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-medium rounded-xl transition-all"
          >
            <Wrench className="w-5 h-5" />
            {t('ctaTools')}
          </Link>
          <Link
            href="/feedback"
            className="inline-flex items-center gap-2 px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-medium rounded-xl border border-zinc-700 transition-all"
          >
            <MessageSquare className="w-5 h-5" />
            {t('ctaFeedback')}
          </Link>
          <Link
            href="/faq"
            className="inline-flex items-center gap-2 px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-medium rounded-xl border border-zinc-700 transition-all"
          >
            <HelpCircle className="w-5 h-5" />
            {t('ctaFaq')}
          </Link>
        </div>
      </main>
    </div>
  );
}

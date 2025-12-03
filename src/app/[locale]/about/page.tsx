import { getTranslations, setRequestLocale } from 'next-intl/server';
import { generatePageMetadata } from '@/lib/seo';
import { Link } from '@/i18n/routing';
import Header from '@/components/Header';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'about' });

  return generatePageMetadata({
    title: `${t('title')} - YouTube Analytics`,
    description: locale === 'es'
      ? 'Conoce más sobre YouTube Analytics, una herramienta gratuita para analizar canales de YouTube.'
      : 'Learn more about YouTube Analytics, a free tool to analyze YouTube channels.',
    locale,
    path: '/about',
  });
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('about');
  const tCommon = await getTranslations('common');

  const technologies = [
    { name: 'Next.js 16', description: 'React Framework' },
    { name: 'TypeScript', description: 'Type Safety' },
    { name: 'Tailwind CSS', description: 'Styling' },
    { name: 'Supabase', description: 'Auth & Database' },
    { name: 'Recharts', description: 'Charts' },
    { name: 'next-intl', description: 'i18n' },
  ];

  return (
    <div className="min-h-screen bg-zinc-900">
      <Header />

      <main className="max-w-4xl mx-auto px-4 py-12">
        {/* Back link */}
        <Link
          href="/"
          className="inline-flex items-center text-zinc-400 hover:text-cyan-400 transition-colors mb-8"
        >
          <svg
            className="w-4 h-4 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          {tCommon('back')}
        </Link>

        {/* Title */}
        <h1 className="text-3xl md:text-4xl font-bold text-zinc-100 mb-6">
          {t('title')}
        </h1>

        {/* Description */}
        <p className="text-lg text-zinc-300 leading-relaxed mb-10">
          {t('description')}
        </p>

        {/* Features */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold text-zinc-100 mb-6">
            {t('featuresTitle')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4, 5].map((num) => (
              <div
                key={num}
                className="flex items-start gap-3 p-4 bg-zinc-800/50 border border-zinc-700/50 rounded-xl"
              >
                <span className="flex-shrink-0 w-6 h-6 flex items-center justify-center bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full text-xs font-bold text-white">
                  {num}
                </span>
                <span className="text-zinc-300">{t(`feature${num}`)}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Technologies */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold text-zinc-100 mb-4">
            {t('techTitle')}
          </h2>
          <p className="text-zinc-400 mb-6">{t('techDesc')}</p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {technologies.map((tech) => (
              <div
                key={tech.name}
                className="p-4 bg-zinc-800/50 border border-zinc-700/50 rounded-xl text-center"
              >
                <p className="text-zinc-100 font-medium">{tech.name}</p>
                <p className="text-zinc-500 text-sm">{tech.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Purpose */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold text-zinc-100 mb-4">
            {t('purposeTitle')}
          </h2>
          <p className="text-zinc-300 mb-4">{t('purposeDesc')}</p>
          <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-xl p-4">
            <p className="text-cyan-300 font-medium">{t('noDataSale')}</p>
          </div>
        </section>

        {/* Open Source */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold text-zinc-100 mb-4">
            {t('openSource')}
          </h2>
          <p className="text-zinc-300 mb-4">{t('openSourceDesc')}</p>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-xl transition-colors"
          >
            <svg
              className="w-5 h-5 text-zinc-300"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
            </svg>
            <span className="text-zinc-300">GitHub</span>
          </a>
        </section>

        {/* Support */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold text-zinc-100 mb-4">
            {t('supportTitle')}
          </h2>
          <p className="text-zinc-300 mb-6">{t('supportDesc')}</p>
          <div className="bg-gradient-to-r from-pink-500/10 to-orange-500/10 border border-pink-500/20 rounded-xl p-6">
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="flex-1 text-center sm:text-left">
                <p className="text-pink-300 font-medium mb-2">
                  {t('supportButton')}
                </p>
                <p className="text-zinc-400 text-sm">Ko-fi</p>
              </div>
              <a
                href="https://ko-fi.com/migelangelec"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#00b9fe] hover:bg-[#00a0e0] text-white font-medium rounded-xl transition-colors"
              >
                <svg
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
                {t('supportButton')}
              </a>
            </div>
          </div>
        </section>

        {/* Contact */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold text-zinc-100 mb-4">
            {t('contactTitle')}
          </h2>
          <p className="text-zinc-300 mb-4">{t('contactDesc')}</p>
          <a
            href="mailto:contact@youtube-analytics.com"
            className="text-cyan-400 hover:text-cyan-300 transition-colors"
          >
            contact@youtube-analytics.com
          </a>
        </section>
      </main>
    </div>
  );
}

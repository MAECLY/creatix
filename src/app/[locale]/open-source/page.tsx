import { getTranslations, setRequestLocale } from 'next-intl/server';
import {
  BookOpen,
  Code2,
  ExternalLink,
  Gift,
  GitPullRequest,
  HeartHandshake,
  HelpCircle,
  MessageSquare,
  Scale,
  Server,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { Link } from '@/i18n/routing';
import { generatePageMetadata } from '@/lib/seo';
import Header from '@/components/shared/layout/Header';
import { CONTRIBUTING_URL, LICENSE_URL, SELF_HOSTING_URL, SOURCE_REPO_URL, TRADEMARKS_URL } from '@/config/site';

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

const SELF_HOST_STEPS = ['selfHostStep1', 'selfHostStep2', 'selfHostStep3', 'selfHostStep4', 'selfHostStep5'] as const;

const cardClass = 'bg-zinc-800/50 rounded-2xl border border-zinc-700/50 p-6';
const externalButtonClass =
  'inline-flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-sm font-medium rounded-lg border border-zinc-700 transition-all';

function ExternalButton({ href, children, testId }: { href: string; children: React.ReactNode; testId?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={externalButtonClass} data-testid={testId}>
      {children}
      <ExternalLink className="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
    </a>
  );
}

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
          <p className="text-xl text-zinc-400 max-w-2xl mx-auto mb-8">{t('subtitle')}</p>
          <a
            href={SOURCE_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="open-source-repo-link"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-medium rounded-xl transition-all"
          >
            <Code2 className="w-5 h-5" aria-hidden="true" />
            {t('ctaSource')}
            <ExternalLink className="w-4 h-4 opacity-80" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {SECTIONS.map(({ key, icon: Icon }) => (
            <section key={key} className={cardClass}>
              <Icon className="w-7 h-7 text-cyan-400 mb-4" aria-hidden="true" />
              <h2 className="text-lg font-bold text-zinc-100 mb-2">{t(`${key}.title`)}</h2>
              <p className="text-zinc-400 text-sm leading-relaxed">{t(`${key}.description`)}</p>
            </section>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <section className={cardClass} aria-labelledby="license-details">
            <Scale className="w-7 h-7 text-cyan-400 mb-4" aria-hidden="true" />
            <h2 id="license-details" className="text-lg font-bold text-zinc-100 mb-3">
              {t('licenseDetailsTitle')}
            </h2>
            <ul className="space-y-2 mb-5 text-sm text-zinc-400 leading-relaxed list-disc pl-5">
              <li>{t('licenseDetails1')}</li>
              <li>{t('licenseDetails2')}</li>
              <li>{t('licenseDetails3')}</li>
            </ul>
            <ExternalButton href={LICENSE_URL} testId="open-source-license-link">
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              {t('ctaLicense')}
            </ExternalButton>
          </section>

          <section className={cardClass} aria-labelledby="trademarks">
            <ShieldCheck className="w-7 h-7 text-cyan-400 mb-4" aria-hidden="true" />
            <h2 id="trademarks" className="text-lg font-bold text-zinc-100 mb-3">
              {t('trademarkTitle')}
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed mb-5">{t('trademarkDesc')}</p>
            <ExternalButton href={TRADEMARKS_URL}>{t('ctaTrademarks')}</ExternalButton>
          </section>
        </div>

        <section className={`${cardClass} mb-6`} aria-labelledby="self-host">
          <Server className="w-7 h-7 text-cyan-400 mb-4" aria-hidden="true" />
          <h2 id="self-host" className="text-lg font-bold text-zinc-100 mb-3">
            {t('selfHostTitle')}
          </h2>
          <p className="text-sm text-zinc-400 mb-4">{t('selfHostIntro')}</p>
          <ol className="space-y-2 mb-5 text-sm text-zinc-300 leading-relaxed list-decimal pl-5">
            {SELF_HOST_STEPS.map((step) => (
              <li key={step}>{t(step)}</li>
            ))}
          </ol>
          <ExternalButton href={SELF_HOSTING_URL}>{t('ctaSelfHost')}</ExternalButton>
        </section>

        <section className={`${cardClass} mb-12`} aria-labelledby="contribute">
          <GitPullRequest className="w-7 h-7 text-cyan-400 mb-4" aria-hidden="true" />
          <h2 id="contribute" className="text-lg font-bold text-zinc-100 mb-3">
            {t('contributeTitle')}
          </h2>
          <p className="text-sm text-zinc-400 leading-relaxed mb-5">{t('contributeDesc')}</p>
          <ExternalButton href={CONTRIBUTING_URL}>{t('ctaContribute')}</ExternalButton>
        </section>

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

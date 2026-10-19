import { Suspense } from 'react';
import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import RegisterForm from './RegisterForm';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'pageTitles' });
  return {
    title: `${t('register')} - Creatix YT`,
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function RegisterPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'common' });
  return (
    <Suspense fallback={<RegisterFallback loadingLabel={t('loading')} />}>
      <RegisterForm />
    </Suspense>
  );
}

function RegisterFallback({ loadingLabel }: { loadingLabel: string }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-800 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent">
            Creatix YT
          </h1>
          <p className="text-zinc-400 mt-2">{loadingLabel}</p>
        </div>
        <div className="bg-zinc-800/50 rounded-2xl p-8 border border-zinc-700/50 animate-pulse">
          <div className="h-12 bg-zinc-700 rounded-xl mb-6" />
          <div className="h-px bg-zinc-700 my-6" />
          <div className="space-y-4">
            <div className="h-12 bg-zinc-700 rounded-xl" />
            <div className="h-12 bg-zinc-700 rounded-xl" />
            <div className="h-12 bg-zinc-700 rounded-xl" />
            <div className="h-12 bg-zinc-700 rounded-xl" />
            <div className="h-12 bg-zinc-700 rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

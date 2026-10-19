'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';

/** Localized error boundary for every page under a locale. Shows no error details. */
export default function LocaleError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations('errorPage');

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="min-h-[60vh] max-w-2xl mx-auto px-4 py-24 text-center">
      <h1 className="text-3xl font-bold text-zinc-100">{t('title')}</h1>
      <p className="mt-4 text-lg text-zinc-400">{t('description')}</p>
      <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center justify-center rounded-xl bg-cyan-500 px-6 py-3 font-semibold text-zinc-900 hover:bg-cyan-400 transition-colors"
        >
          {t('retry')}
        </button>
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-xl border border-zinc-700 px-6 py-3 font-semibold text-zinc-200 hover:border-zinc-500 transition-colors"
        >
          {t('home')}
        </Link>
      </div>
    </main>
  );
}

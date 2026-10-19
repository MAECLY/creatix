import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import Header from '@/components/shared/layout/Header';

/**
 * Localized 404, rendered inside the locale layout (header, footer, cookie
 * notice). Unknown localized paths reach it through `[...rest]/page.tsx`.
 */
// Static metadata on purpose: a root path the proxy skips (`/nope.png`) is
// matched as `[locale]` = "nope.png" on the static home route, and Next still
// resolves this file's metadata there. `getTranslations()` without a locale
// reads request headers, which turns that static render into a 500. The page
// keeps the locale layout's title.
export const metadata = { robots: { index: false } };

export default async function NotFound() {
  const t = await getTranslations('notFoundPage');

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-800">
      <Header />
      <main className="max-w-2xl mx-auto px-4 py-24 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-cyan-400">{t('code')}</p>
        <h1 className="mt-4 text-4xl font-bold text-zinc-100">{t('title')}</h1>
        <p className="mt-4 text-lg text-zinc-400">{t('description')}</p>
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-xl bg-cyan-500 px-6 py-3 font-semibold text-zinc-900 hover:bg-cyan-400 transition-colors"
          >
            {t('home')}
          </Link>
          <Link
            href="/tools"
            className="inline-flex items-center justify-center rounded-xl border border-zinc-700 px-6 py-3 font-semibold text-zinc-200 hover:border-zinc-500 transition-colors"
          >
            {t('tools')}
          </Link>
        </div>
      </main>
    </div>
  );
}

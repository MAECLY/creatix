'use client';

import Link from 'next/link';
import './globals.css';

/**
 * Last-resort boundary when the locale layout itself fails. It replaces the
 * root layout, so it renders its own <html> and has no translations: the copy
 * is bilingual and shows no error details.
 */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="es">
      <body className="bg-zinc-900 min-h-screen flex items-center justify-center px-4 text-center">
        <main>
          <h1 className="text-3xl font-bold text-zinc-100">Algo salió mal · Something went wrong</h1>
          <p className="mt-4 text-zinc-400">
            Inténtalo de nuevo en unos segundos. · Try again in a few seconds.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={reset}
              className="rounded-xl bg-cyan-500 px-6 py-3 font-semibold text-zinc-900 hover:bg-cyan-400"
            >
              Reintentar · Try again
            </button>
            <Link href="/" className="rounded-xl border border-zinc-700 px-6 py-3 font-semibold text-zinc-200 hover:border-zinc-500">
              Inicio · Home
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}

import Link from 'next/link';
import './globals.css';

/**
 * 404 for requests outside a locale (the proxy sends almost every path to
 * /es or /en first, so this is rarely reached). The root layout renders no
 * <html>, so this page renders its own, with bilingual copy.
 */
export default function RootNotFound() {
  return (
    <html lang="es">
      <body className="bg-zinc-900 min-h-screen flex items-center justify-center px-4 text-center">
        <main>
          <p className="text-sm font-semibold uppercase tracking-widest text-cyan-400">Error 404</p>
          <h1 className="mt-4 text-3xl font-bold text-zinc-100">Página no encontrada · Page not found</h1>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/es" className="rounded-xl bg-cyan-500 px-6 py-3 font-semibold text-zinc-900 hover:bg-cyan-400">
              Ir al inicio
            </Link>
            <Link href="/en" className="rounded-xl border border-zinc-700 px-6 py-3 font-semibold text-zinc-200 hover:border-zinc-500">
              Go to home
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}

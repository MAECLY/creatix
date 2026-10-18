'use client';

import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';

export const authInputClass =
  'w-full px-4 py-3 bg-zinc-700 border border-zinc-600 rounded-xl text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20';

export const authPrimaryButtonClass =
  'w-full px-4 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl hover:from-cyan-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all';

/** Shared frame for the auth screens (logo, subtitle, card, back link). */
export default function AuthShell({ subtitle, children }: { subtitle?: string; children: ReactNode }) {
  const t = useTranslations('auth');

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-800 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <span className="text-3xl font-bold bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent">
              Creatix YT
            </span>
          </Link>
          {subtitle && <h1 className="text-zinc-300 mt-2 text-lg">{subtitle}</h1>}
        </div>

        <div className="bg-zinc-800/50 rounded-2xl p-6 sm:p-8 border border-zinc-700/50">{children}</div>

        <p className="text-center mt-6">
          <Link href="/" className="text-zinc-500 hover:text-zinc-400 text-sm">
            ← {t('backToHome')}
          </Link>
        </p>
      </div>
    </div>
  );
}

export function FormMessage({ kind, children }: { kind: 'error' | 'success'; children: ReactNode }) {
  const styles =
    kind === 'error'
      ? 'bg-red-500/10 border-red-500/30 text-red-400'
      : 'bg-green-500/10 border-green-500/30 text-green-400';
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} className={`p-3 border rounded-lg text-sm ${styles}`}>
      {children}
    </div>
  );
}

export function Divider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-4 my-6">
      <div className="flex-1 h-px bg-zinc-700" />
      <span className="text-zinc-500 text-sm">{label}</span>
      <div className="flex-1 h-px bg-zinc-700" />
    </div>
  );
}

'use client';

import { useTranslations } from 'next-intl';

/** Shown on the auth screens while `AUTH_ENABLED` is false (pre-P3). */
export default function AuthComingSoon() {
  const t = useTranslations('auth.comingSoon');

  return (
    <div
      role="status"
      data-testid="auth-coming-soon"
      className="mb-6 p-4 bg-cyan-500/10 border border-cyan-500/30 rounded-xl text-center"
    >
      <p className="text-cyan-300 font-medium">{t('title')}</p>
      <p className="text-zinc-400 text-sm mt-1">{t('description')}</p>
    </div>
  );
}

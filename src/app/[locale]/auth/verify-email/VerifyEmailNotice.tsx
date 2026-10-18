'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { useAuth } from '@/contexts/AuthContext';
import AuthShell, { FormMessage, authPrimaryButtonClass } from '@/components/auth/AuthShell';
import { AuthApiError } from '@/lib/auth/api';
import { safeRedirectPath } from '@/lib/safe-redirect';

export default function VerifyEmailNotice() {
  const t = useTranslations('auth');
  const { user, loading, resendVerification } = useAuth();
  const continueTo = safeRedirectPath(useSearchParams().get('redirectTo'), '/profile');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error' | 'limited'>('idle');

  const resend = async () => {
    setStatus('sending');
    try {
      await resendVerification();
      setStatus('sent');
    } catch (err) {
      setStatus(err instanceof AuthApiError && err.status === 429 ? 'limited' : 'error');
    }
  };

  return (
    <AuthShell subtitle={t('verifyEmail.title')}>
      {loading ? (
        <div className="h-24 bg-zinc-700/50 rounded-xl animate-pulse" />
      ) : !user ? (
        <div className="space-y-4 text-center">
          <p className="text-zinc-400">{t('verifyEmail.signInFirst')}</p>
          <Link href="/auth/login?redirectTo=%2Fauth%2Fverify-email" className={`inline-block ${authPrimaryButtonClass}`}>
            {t('loginButton')}
          </Link>
        </div>
      ) : user.emailVerified ? (
        <div className="space-y-4 text-center">
          <FormMessage kind="success">{t('action.verified')}</FormMessage>
          <Link href={continueTo} className={`inline-block ${authPrimaryButtonClass}`}>
            {t('verifyEmail.continue')}
          </Link>
        </div>
      ) : (
        <div className="space-y-4 text-center" data-testid="verify-email-notice">
          <p className="text-zinc-300">{t('verifyEmail.description', { email: user.email ?? '' })}</p>
          <p className="text-zinc-400 text-sm">{t('verifyEmail.notice')}</p>
          {status === 'sent' && <FormMessage kind="success">{t('verifyEmail.resent')}</FormMessage>}
          {status === 'error' && <FormMessage kind="error">{t('verifyEmail.resendError')}</FormMessage>}
          {status === 'limited' && <FormMessage kind="error">{t('verifyEmail.rateLimited')}</FormMessage>}
          <button
            type="button"
            onClick={resend}
            disabled={status === 'sending'}
            className="w-full px-4 py-3 bg-zinc-700 text-zinc-200 rounded-xl hover:bg-zinc-600 disabled:opacity-50 transition-colors"
          >
            {status === 'sending' ? t('verifyEmail.resending') : t('verifyEmail.resend')}
          </button>
          <Link href={continueTo} className="block text-cyan-400 hover:text-cyan-300 text-sm">
            {t('verifyEmail.continue')}
          </Link>
        </div>
      )}
    </AuthShell>
  );
}

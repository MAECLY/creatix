'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { AUTH_ENABLED, useAuth } from '@/contexts/AuthContext';
import AuthShell, { FormMessage, authInputClass, authPrimaryButtonClass } from '@/components/auth/AuthShell';
import { AuthApiError } from '@/lib/auth/api';
import { authErrorKey } from '@/lib/auth/errors';

export default function ForgotPasswordForm() {
  const t = useTranslations('auth');
  const { sendPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await sendPasswordReset(email);
      setSent(true);
    } catch (err) {
      setError(
        err instanceof AuthApiError && err.status === 429
          ? t('forgotPassword.rateLimited')
          : t(`errors.${authErrorKey(err)}`),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell subtitle={t('forgotPassword.title')}>
      {sent ? (
        <FormMessage kind="success">{t('forgotPassword.success')}</FormMessage>
      ) : (
        <>
          <p className="text-zinc-400 text-sm mb-6 text-center">{t('forgotPassword.description')}</p>
          <fieldset disabled={!AUTH_ENABLED || submitting} className="disabled:opacity-60">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-zinc-300 mb-2">
                  {t('email')}
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className={authInputClass}
                  placeholder={t('emailPlaceholder')}
                />
              </div>
              {error && <FormMessage kind="error">{error}</FormMessage>}
              <button type="submit" className={authPrimaryButtonClass}>
                {submitting ? t('forgotPassword.sending') : t('forgotPassword.sendLink')}
              </button>
            </form>
          </fieldset>
        </>
      )}

      <Link href="/auth/login" className="block w-full text-center text-cyan-400 hover:text-cyan-300 text-sm mt-6">
        {t('forgotPassword.backToLogin')}
      </Link>
    </AuthShell>
  );
}

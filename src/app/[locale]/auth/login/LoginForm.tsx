'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Link, useRouter } from '@/i18n/routing';
import { AUTH_ENABLED, useAuth } from '@/contexts/AuthContext';
import GoogleButton from '@/components/auth/GoogleButton';
import AuthShell, { Divider, FormMessage, authInputClass, authPrimaryButtonClass } from '@/components/auth/AuthShell';
import PasswordInput from '@/components/shared/forms/PasswordInput';
import { authErrorKey } from '@/lib/auth/errors';
import { safeRedirectPath } from '@/lib/safe-redirect';

export default function LoginForm() {
  const t = useTranslations('auth');
  const { user, loading: authLoading, signInWithPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = safeRedirectPath(searchParams.get('redirectTo'));
  const redirectQuery = redirectTo !== '/' ? `?redirectTo=${encodeURIComponent(redirectTo)}` : '';

  // Already signed in (or just signed in): continue to the requested page.
  useEffect(() => {
    if (!authLoading && user) {
      router.replace(redirectTo);
      router.refresh();
    }
  }, [authLoading, user, redirectTo, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await signInWithPassword(email, password);
    } catch (err) {
      setError(t(`errors.${authErrorKey(err)}`));
      setSubmitting(false);
    }
  };

  const disabled = !AUTH_ENABLED || submitting;

  return (
    <AuthShell subtitle={t('loginTitle')}>
      <p className="text-zinc-400 text-sm text-center mb-6">{t('loginSubtitle')}</p>
      <fieldset disabled={disabled} className="disabled:opacity-60">
        <GoogleButton disabled={disabled} onError={(err) => setError(t(`errors.${authErrorKey(err)}`))} />

        <Divider label={t('orContinueWith')} />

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

          <div>
            <PasswordInput
              id="password"
              name="password"
              label={t('password')}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              placeholder="••••••••"
            />
            <Link href="/auth/forgot-password" className="inline-block text-sm text-cyan-400 hover:text-cyan-300 mt-2">
              {t('forgotPassword.link')}
            </Link>
          </div>

          {error && <FormMessage kind="error">{error}</FormMessage>}

          <button type="submit" className={authPrimaryButtonClass}>
            {submitting ? `${t('loginButton')}...` : t('loginButton')}
          </button>
        </form>
      </fieldset>

      <p className="text-center text-zinc-400 text-sm mt-6">
        {t('noAccount')}{' '}
        <Link href={`/auth/register${redirectQuery}`} className="text-cyan-400 hover:text-cyan-300">
          {t('registerButton')}
        </Link>
      </p>
    </AuthShell>
  );
}

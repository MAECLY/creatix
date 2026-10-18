'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Link, useRouter } from '@/i18n/routing';
import { AUTH_ENABLED, useAuth } from '@/contexts/AuthContext';
import GoogleButton from '@/components/auth/GoogleButton';
import AuthShell, { Divider, FormMessage, authInputClass, authPrimaryButtonClass } from '@/components/auth/AuthShell';
import PasswordInput from '@/components/shared/forms/PasswordInput';
import PasswordStrengthIndicator from '@/components/shared/forms/PasswordStrengthIndicator';
import { calculatePasswordStrength } from '@/hooks/usePasswordStrength';
import { DISPLAY_NAME_MAX_LENGTH } from '@/lib/auth/constants';
import { authErrorKey } from '@/lib/auth/errors';
import { safeRedirectPath } from '@/lib/safe-redirect';

export default function RegisterForm() {
  const t = useTranslations('auth');
  const { signUpWithPassword } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = safeRedirectPath(searchParams.get('redirectTo'));
  const redirectQuery = redirectTo !== '/' ? `?redirectTo=${encodeURIComponent(redirectTo)}` : '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!calculatePasswordStrength(password).meetsMinimum) {
      setError(t('passwordTooWeak'));
      return;
    }
    if (password !== confirmPassword) {
      setError(t('passwordsNoMatch'));
      return;
    }
    if (!acceptTerms) {
      setError(t('mustAcceptTerms'));
      return;
    }

    setSubmitting(true);
    try {
      await signUpWithPassword({ email, password, displayName: fullName.trim() || undefined });
      router.push(`/auth/verify-email${redirectQuery}`);
    } catch (err) {
      setError(t(`errors.${authErrorKey(err)}`));
      setSubmitting(false);
    }
  };

  const disabled = !AUTH_ENABLED || submitting;

  return (
    <AuthShell subtitle={t('registerTitle')}>
      <p className="text-zinc-400 text-sm text-center mb-6">{t('registerSubtitle')}</p>
      <fieldset disabled={disabled} className="disabled:opacity-60">
        <GoogleButton
          disabled={disabled}
          onSuccess={() => {
            router.push(redirectTo);
            router.refresh();
          }}
          onError={(err) => setError(t(`errors.${authErrorKey(err)}`))}
        />

        <Divider label={t('orContinueWith')} />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-zinc-300 mb-2">
              {t('fullName')}
            </label>
            <input
              id="fullName"
              name="name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              maxLength={DISPLAY_NAME_MAX_LENGTH}
              autoComplete="name"
              className={authInputClass}
              placeholder={t('fullNamePlaceholder')}
            />
          </div>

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

          <div className="space-y-2">
            <PasswordInput
              id="password"
              name="password"
              label={t('password')}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="new-password"
              placeholder="••••••••"
            />
            <PasswordStrengthIndicator password={password} />
          </div>

          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            label={t('confirmPassword')}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            autoComplete="new-password"
            placeholder="••••••••"
          />

          <label className="flex items-start gap-3 text-sm text-zinc-300">
            <input
              type="checkbox"
              name="acceptTerms"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-zinc-600 bg-zinc-700 accent-cyan-500"
            />
            <span>
              {t.rich('acceptTerms', {
                terms: (chunks) => (
                  <Link href="/terms" target="_blank" className="text-cyan-400 hover:text-cyan-300 underline">
                    {chunks}
                  </Link>
                ),
                privacy: (chunks) => (
                  <Link href="/privacy" target="_blank" className="text-cyan-400 hover:text-cyan-300 underline">
                    {chunks}
                  </Link>
                ),
              })}
            </span>
          </label>

          {error && <FormMessage kind="error">{error}</FormMessage>}

          <button type="submit" className={authPrimaryButtonClass}>
            {submitting ? `${t('registerButton')}...` : t('registerButton')}
          </button>
        </form>
      </fieldset>

      <p className="text-center text-zinc-400 text-sm mt-6">
        {t('hasAccount')}{' '}
        <Link href={`/auth/login${redirectQuery}`} className="text-cyan-400 hover:text-cyan-300">
          {t('loginButton')}
        </Link>
      </p>
    </AuthShell>
  );
}

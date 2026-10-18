'use client';

import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { useAuth } from '@/contexts/AuthContext';
import AuthShell, { FormMessage, authPrimaryButtonClass } from '@/components/auth/AuthShell';
import PasswordInput from '@/components/shared/forms/PasswordInput';
import PasswordStrengthIndicator from '@/components/shared/forms/PasswordStrengthIndicator';
import { calculatePasswordStrength } from '@/hooks/usePasswordStrength';

type Mode = 'verifyEmail' | 'resetPassword' | 'recoverEmail';

type State =
  | { step: 'loading' }
  | { step: 'invalid' }
  | { step: 'verified' }
  | { step: 'verifyError' }
  | { step: 'resetForm'; email: string }
  | { step: 'resetDone' }
  | { step: 'recovered'; email: string }
  | { step: 'recoverError' };

const MODES = new Set<Mode>(['verifyEmail', 'resetPassword', 'recoverEmail']);

/**
 * Handler for the links in our Resend emails:
 * `/{locale}/auth/action?mode=verifyEmail|resetPassword|recoverEmail&oobCode=...`.
 */
export default function ActionHandler() {
  const t = useTranslations('auth');
  const params = useSearchParams();
  const mode = params.get('mode') as Mode | null;
  const code = params.get('oobCode');
  const { user, applyActionCode, verifyPasswordResetCode, confirmPasswordReset } = useAuth();
  const [state, setState] = useState<State>(() =>
    mode && MODES.has(mode) && code ? { step: 'loading' } : { step: 'invalid' },
  );
  const started = useRef(false);

  // Action codes are single use: run once even under StrictMode double effects.
  useEffect(() => {
    if (started.current || !mode || !MODES.has(mode) || !code) return;
    started.current = true;

    (async () => {
      if (mode === 'verifyEmail') {
        try {
          await applyActionCode(code);
          setState({ step: 'verified' });
        } catch {
          setState({ step: 'verifyError' });
        }
      } else if (mode === 'resetPassword') {
        try {
          setState({ step: 'resetForm', email: await verifyPasswordResetCode(code) });
        } catch {
          setState({ step: 'invalid' });
        }
      } else {
        try {
          const email = await applyActionCode(code);
          setState({ step: 'recovered', email: email ?? '' });
        } catch {
          setState({ step: 'recoverError' });
        }
      }
    })();
  }, [mode, code, applyActionCode, verifyPasswordResetCode]);

  const subtitle = mode === 'resetPassword' ? t('resetPassword.title') : mode === 'verifyEmail' ? t('verifyEmail.title') : undefined;

  return (
    <AuthShell subtitle={subtitle}>
      <div data-testid="auth-action" data-step={state.step}>
        {state.step === 'loading' && (
          <p role="status" className="text-zinc-400 text-center">
            {t('action.loading')}
          </p>
        )}

        {state.step === 'invalid' && (
          <div className="space-y-4 text-center">
            <FormMessage kind="error">{t('action.invalidLink')}</FormMessage>
            <Link href="/auth/forgot-password" className="block text-cyan-400 hover:text-cyan-300 text-sm">
              {t('action.requestNewLink')}
            </Link>
          </div>
        )}

        {state.step === 'verified' && (
          <div className="space-y-4 text-center">
            <FormMessage kind="success">{t('action.verified')}</FormMessage>
            <Link href={user ? '/profile' : '/auth/login'} className={`inline-block ${authPrimaryButtonClass}`}>
              {user ? t('action.goToProfile') : t('resetPassword.goToLogin')}
            </Link>
          </div>
        )}

        {state.step === 'verifyError' && (
          <div className="space-y-4 text-center">
            <FormMessage kind="error">{t('action.verifyError')}</FormMessage>
            <Link href="/auth/verify-email" className="block text-cyan-400 hover:text-cyan-300 text-sm">
              {t('verifyEmail.resend')}
            </Link>
          </div>
        )}

        {state.step === 'resetForm' && code && (
          <ResetPasswordForm
            email={state.email}
            onSubmit={async (password) => {
              await confirmPasswordReset(code, password);
              setState({ step: 'resetDone' });
            }}
          />
        )}

        {state.step === 'resetDone' && (
          <div className="space-y-4 text-center">
            <FormMessage kind="success">{t('resetPassword.success')}</FormMessage>
            <Link href="/auth/login" className={`inline-block ${authPrimaryButtonClass}`}>
              {t('resetPassword.goToLogin')}
            </Link>
          </div>
        )}

        {state.step === 'recovered' && (
          <div className="space-y-4 text-center">
            <FormMessage kind="success">{t('action.recovered', { email: state.email })}</FormMessage>
            <Link href="/auth/forgot-password" className="block text-cyan-400 hover:text-cyan-300 text-sm">
              {t('forgotPassword.title')}
            </Link>
          </div>
        )}

        {state.step === 'recoverError' && <FormMessage kind="error">{t('action.recoverError')}</FormMessage>}
      </div>
    </AuthShell>
  );
}

function ResetPasswordForm({ email, onSubmit }: { email: string; onSubmit: (password: string) => Promise<void> }) {
  const t = useTranslations('auth');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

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
    setSubmitting(true);
    try {
      await onSubmit(password);
    } catch {
      setError(t('resetPassword.error'));
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-zinc-400 text-sm text-center">{t('action.resetFor', { email })}</p>
      <div className="space-y-2">
        <PasswordInput
          id="password"
          name="password"
          label={t('resetPassword.newPassword')}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="new-password"
        />
        <PasswordStrengthIndicator password={password} />
      </div>
      <PasswordInput
        id="confirmPassword"
        name="confirmPassword"
        label={t('resetPassword.confirmPassword')}
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        required
        autoComplete="new-password"
      />
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <button type="submit" disabled={submitting} className={authPrimaryButtonClass}>
        {submitting ? t('resetPassword.submitting') : t('resetPassword.submit')}
      </button>
    </form>
  );
}

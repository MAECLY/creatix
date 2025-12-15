'use client';

import { useState, useEffect } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useProfileContext } from '../ProfileLayoutClient';
import FormCard from '@/components/shared/forms/FormCard';
import PasswordInput from '@/components/shared/forms/PasswordInput';
import PasswordStrengthIndicator, { calculatePasswordStrength } from '@/components/shared/forms/PasswordStrengthIndicator';
import VerificationCodeInput from '@/components/shared/forms/VerificationCodeInput';

type Step = 'form' | 'verification' | 'success';

export default function SecurityContent() {
  const { user } = useProfileContext();
  const t = useTranslations('profile');
  const tPassword = useTranslations('profile.password');
  const locale = useLocale();

  const isGoogleUser = user.app_metadata?.provider === 'google';

  // Password form state
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [step, setStep] = useState<Step>('form');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Verification state
  const [verificationCode, setVerificationCode] = useState('');
  const [rateLimitCountdown, setRateLimitCountdown] = useState(0);

  // Password validation
  const strength = calculatePasswordStrength(newPassword);
  const passwordsMatch = newPassword === confirmPassword;
  const canSubmit = strength.meetsMinimum && passwordsMatch && newPassword.length > 0;

  // Countdown timer for rate limit
  useEffect(() => {
    if (rateLimitCountdown <= 0) return;

    const timer = setInterval(() => {
      setRateLimitCountdown((prev) => {
        if (prev <= 1) return 0;
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [rateLimitCountdown]);

  const handleRequestVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!canSubmit) {
      if (!strength.meetsMinimum) {
        setError(tPassword('errors.tooWeak'));
      } else if (!passwordsMatch) {
        setError(tPassword('errors.mismatch'));
      }
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/password-change', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ locale }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.error === 'rate_limit') {
          const seconds = (data.waitMinutes || 2) * 60;
          setRateLimitCountdown(seconds);
          setError(t('rateLimitWait', { minutes: data.waitMinutes || 2 }));
        } else {
          setError(data.error || 'Error sending verification code');
        }
        return;
      }

      setStep('verification');
      setRateLimitCountdown(120);
    } catch {
      setError('Error sending verification code');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndChange = async () => {
    if (verificationCode.length !== 6) return;

    setError(null);
    setLoading(true);

    try {
      const response = await fetch('/api/password-change', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: verificationCode,
          newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.error === 'invalid_code') {
          setError(
            data.attemptsRemaining !== undefined
              ? t('attemptsRemaining', { count: data.attemptsRemaining })
              : tPassword('errors.invalidCode')
          );
        } else if (data.error === 'max_attempts_exceeded') {
          setError(t('maxAttemptsExceeded'));
          setStep('form');
          setVerificationCode('');
        } else if (data.error === 'code_expired') {
          setError(tPassword('errors.codeExpired'));
          setStep('form');
          setVerificationCode('');
        } else {
          setError(data.error || 'Error changing password');
        }
        return;
      }

      setStep('success');
      setNewPassword('');
      setConfirmPassword('');
      setVerificationCode('');
    } catch {
      setError('Error changing password');
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (rateLimitCountdown > 0) return;

    setError(null);
    setLoading(true);

    try {
      const response = await fetch('/api/password-change', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ locale }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.error === 'rate_limit') {
          const seconds = (data.waitMinutes || 2) * 60;
          setRateLimitCountdown(seconds);
        } else {
          setError(data.error || 'Error sending code');
        }
        return;
      }

      setRateLimitCountdown(120);
      setVerificationCode('');
    } catch {
      setError('Error resending code');
    } finally {
      setLoading(false);
    }
  };

  const handleBackToForm = () => {
    setStep('form');
    setVerificationCode('');
    setError(null);
  };

  return (
    <div className="space-y-6">
      <FormCard
        title={t('security.title')}
        description={t('security.description')}
      >
        {step === 'form' && (
          <form onSubmit={handleRequestVerification} className="space-y-4">
            {isGoogleUser && (
              <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg text-blue-400 text-sm mb-4">
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>{t('createPasswordHint')}</span>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <PasswordInput
                id="newPassword"
                label={tPassword('new')}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="********"
                autoComplete="new-password"
              />
              {newPassword && <PasswordStrengthIndicator password={newPassword} />}
            </div>

            <PasswordInput
              id="confirmPassword"
              label={tPassword('confirm')}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="********"
              autoComplete="new-password"
              error={confirmPassword && !passwordsMatch ? tPassword('errors.mismatch') : undefined}
            />

            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
                {error}
              </div>
            )}

            <p className="text-zinc-500 text-sm">
              {tPassword('verification.sending').replace('...', '')} {locale === 'es' ? 'te enviaremos un codigo a' : "we'll send a code to"} {user.email}
            </p>

            <button
              type="submit"
              disabled={loading || !canSubmit}
              className="w-full px-4 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl hover:from-cyan-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  {tPassword('verification.sending')}
                </span>
              ) : isGoogleUser ? tPassword('create') : tPassword('change')}
            </button>
          </form>
        )}

        {step === 'verification' && (
          <div className="space-y-4">
            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-cyan-500/10 flex items-center justify-center">
                <svg className="w-6 h-6 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <p className="text-zinc-200 font-medium">{tPassword('verification.sent', { email: user.email || '' })}</p>
              <p className="text-zinc-500 text-sm mt-1">{tPassword('verification.expires')}</p>
            </div>

            <VerificationCodeInput
              value={verificationCode}
              onChange={setVerificationCode}
              disabled={loading}
              error={error || undefined}
              autoFocus
            />

            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm text-center">
                {error}
              </div>
            )}

            <button
              onClick={handleVerifyAndChange}
              disabled={loading || verificationCode.length !== 6}
              className="w-full px-4 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold rounded-xl hover:from-green-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  {t('verifying')}
                </span>
              ) : tPassword('verification.verify')}
            </button>

            <div className="flex items-center justify-between text-sm">
              <button
                onClick={handleBackToForm}
                className="text-zinc-400 hover:text-zinc-300 transition-colors"
              >
                {locale === 'es' ? 'Volver' : 'Back'}
              </button>
              <button
                onClick={handleResendCode}
                disabled={rateLimitCountdown > 0 || loading}
                className="text-cyan-400 hover:text-cyan-300 disabled:text-zinc-500 disabled:cursor-not-allowed transition-colors"
              >
                {rateLimitCountdown > 0 ? (
                  <span className="font-mono">
                    {tPassword('verification.resend')} ({Math.floor(rateLimitCountdown / 60)}:{(rateLimitCountdown % 60).toString().padStart(2, '0')})
                  </span>
                ) : tPassword('verification.resend')}
              </button>
            </div>
          </div>
        )}

        {step === 'success' && (
          <div className="text-center py-4">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-500/10 flex items-center justify-center">
              <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-green-400 font-medium text-lg mb-2">{tPassword('success')}</p>
            <p className="text-zinc-500 text-sm mb-4">
              {locale === 'es'
                ? 'Ahora puedes iniciar sesion con tu email y nueva contrasena.'
                : 'You can now sign in with your email and new password.'}
            </p>
            <button
              onClick={() => setStep('form')}
              className="text-cyan-400 hover:text-cyan-300 text-sm transition-colors"
            >
              {locale === 'es' ? 'Cambiar de nuevo' : 'Change again'}
            </button>
          </div>
        )}
      </FormCard>
    </div>
  );
}

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { AUTH_ENABLED, useAuth } from '@/contexts/AuthContext';
import AuthComingSoon from '@/components/auth/AuthComingSoon';

const inputClass =
  'w-full px-4 py-3 bg-zinc-700 border border-zinc-600 rounded-xl text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20';

export default function ResetPasswordForm() {
  const t = useTranslations('auth');
  const { confirmPasswordReset } = useAuth();
  // Firebase password-reset links carry the action code as `oobCode`.
  const code = useSearchParams().get('oobCode');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError(t('passwordsNoMatch'));
      return;
    }
    if (password.length < 6) {
      setError(t('passwordMinLength'));
      return;
    }
    if (!code) {
      setError(t('resetPassword.error'));
      return;
    }

    setLoading(true);
    try {
      await confirmPasswordReset(code, password);
      setSuccess(true);
    } catch {
      setError(t('resetPassword.error'));
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-800 flex items-center justify-center px-4">
        <div className="w-full max-w-md text-center">
          <div className="bg-zinc-800/50 rounded-2xl p-8 border border-zinc-700/50">
            <h2 className="text-xl font-semibold text-zinc-100 mb-2">{t('resetPassword.success')}</h2>
            <Link
              href="/auth/login"
              className="inline-block mt-4 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl hover:from-cyan-600 hover:to-blue-700 transition-all"
            >
              {t('resetPassword.goToLogin')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-800 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent">
              Creatix YT
            </h1>
          </Link>
          <p className="text-zinc-400 mt-2">{t('resetPassword.title')}</p>
        </div>

        <div className="bg-zinc-800/50 rounded-2xl p-8 border border-zinc-700/50">
          {!AUTH_ENABLED && <AuthComingSoon />}

          <p className="text-zinc-400 text-sm mb-6 text-center">{t('resetPassword.description')}</p>

          <fieldset disabled={!AUTH_ENABLED || loading} className="disabled:opacity-60">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-zinc-300 mb-2">
                  {t('resetPassword.newPassword')}
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  className={inputClass}
                  placeholder="••••••••"
                />
                <p className="text-zinc-500 text-xs mt-1">{t('passwordMinLength')}</p>
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-zinc-300 mb-2">
                  {t('resetPassword.confirmPassword')}
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  className={inputClass}
                  placeholder="••••••••"
                />
              </div>

              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full px-4 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl hover:from-cyan-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {loading ? t('resetPassword.submitting') : t('resetPassword.submit')}
              </button>
            </form>
          </fieldset>
        </div>

        <p className="text-center mt-6">
          <Link href="/" className="text-zinc-500 hover:text-zinc-400 text-sm">
            ← {t('backToHome')}
          </Link>
        </p>
      </div>
    </div>
  );
}

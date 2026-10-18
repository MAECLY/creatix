'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { AUTH_ENABLED, useAuth } from '@/contexts/AuthContext';
import GoogleButton from '@/components/auth/GoogleButton';
import AuthComingSoon from '@/components/auth/AuthComingSoon';
import { safeRedirectPath } from '@/lib/safe-redirect';

const inputClass =
  'w-full px-4 py-3 bg-zinc-700 border border-zinc-600 rounded-xl text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20';

export default function RegisterForm() {
  const t = useTranslations('auth');
  const { signUpWithPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = safeRedirectPath(searchParams.get('redirectTo'));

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

    setLoading(true);
    try {
      await signUpWithPassword({ email, password, displayName: fullName.trim() || undefined });
      setSuccess(true);
    } catch {
      setError(t('registerError'));
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-800 flex items-center justify-center px-4">
        <div className="w-full max-w-md text-center">
          <div className="bg-zinc-800/50 rounded-2xl p-8 border border-zinc-700/50">
            <h2 className="text-2xl font-bold text-zinc-100 mb-2">{t('verifyEmail.title')}</h2>
            <p className="text-zinc-400">{t('verifyEmail.description', { email })}</p>
            <Link href="/auth/login" className="inline-block mt-6 text-cyan-400 hover:text-cyan-300">
              {t('forgotPassword.backToLogin')}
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
          <p className="text-zinc-400 mt-2">{t('registerTitle')}</p>
        </div>

        <div className="bg-zinc-800/50 rounded-2xl p-8 border border-zinc-700/50">
          {!AUTH_ENABLED && <AuthComingSoon />}

          <fieldset disabled={!AUTH_ENABLED || loading} className="disabled:opacity-60">
            <GoogleButton
              disabled={!AUTH_ENABLED || loading}
              onSuccess={() => {
                router.push(redirectTo);
                router.refresh();
              }}
              onError={() => setError(t('registerError'))}
            />

            <div className="flex items-center gap-4 my-6">
              <div className="flex-1 h-px bg-zinc-700" />
              <span className="text-zinc-500 text-sm">{t('orContinueWith')}</span>
              <div className="flex-1 h-px bg-zinc-700" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="fullName" className="block text-sm font-medium text-zinc-300 mb-2">
                  {t('fullName')}
                </label>
                <input
                  id="fullName"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  autoComplete="name"
                  className={inputClass}
                  placeholder={t('fullNamePlaceholder')}
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-zinc-300 mb-2">
                  {t('email')}
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className={inputClass}
                  placeholder={t('emailPlaceholder')}
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-zinc-300 mb-2">
                  {t('password')}
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="new-password"
                  className={inputClass}
                  placeholder="••••••••"
                />
                <p className="text-zinc-500 text-xs mt-1">{t('passwordMinLength')}</p>
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-zinc-300 mb-2">
                  {t('confirmPassword')}
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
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
                {loading ? `${t('registerButton')}...` : t('registerButton')}
              </button>
            </form>
          </fieldset>

          <p className="text-center text-zinc-400 text-sm mt-6">
            {t('hasAccount')}{' '}
            <Link
              href={`/auth/login${redirectTo !== '/' ? `?redirectTo=${encodeURIComponent(redirectTo)}` : ''}`}
              className="text-cyan-400 hover:text-cyan-300"
            >
              {t('loginButton')}
            </Link>
          </p>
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

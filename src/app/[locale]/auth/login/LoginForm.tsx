'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { AUTH_ENABLED, useAuth } from '@/contexts/AuthContext';
import GoogleButton from '@/components/auth/GoogleButton';
import AuthComingSoon from '@/components/auth/AuthComingSoon';
import { safeRedirectPath } from '@/lib/safe-redirect';

type LoginMode = 'password' | 'forgotPassword';

export default function LoginForm() {
  const t = useTranslations('auth');
  const { signInWithPassword, sendPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<LoginMode>('password');
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = safeRedirectPath(searchParams.get('redirectTo'));

  const goToRedirect = () => {
    router.push(redirectTo);
    router.refresh();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      if (mode === 'password') {
        await signInWithPassword(email, password);
        goToRedirect();
        return;
      }
      await sendPasswordReset(email);
      setSuccess(t('forgotPassword.success'));
    } catch {
      setError(mode === 'password' ? t('loginError') : t('forgotPassword.error'));
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (next: LoginMode) => {
    setMode(next);
    setError(null);
    setSuccess(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-800 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent">
              Creatix YT
            </h1>
          </Link>
          <p className="text-zinc-400 mt-2">
            {mode === 'forgotPassword' ? t('forgotPassword.title') : t('loginSubtitle')}
          </p>
        </div>

        {/* Card */}
        <div className="bg-zinc-800/50 rounded-2xl p-8 border border-zinc-700/50">
          {!AUTH_ENABLED && <AuthComingSoon />}

          <fieldset disabled={!AUTH_ENABLED || loading} className="disabled:opacity-60">
            {mode === 'password' && (
              <>
                <GoogleButton
                  disabled={!AUTH_ENABLED || loading}
                  onSuccess={goToRedirect}
                  onError={() => setError(t('loginError'))}
                />

                <div className="flex items-center gap-4 my-6">
                  <div className="flex-1 h-px bg-zinc-700" />
                  <span className="text-zinc-500 text-sm">{t('orContinueWith')}</span>
                  <div className="flex-1 h-px bg-zinc-700" />
                </div>
              </>
            )}

            {mode === 'forgotPassword' && (
              <p className="text-zinc-400 text-sm mb-6 text-center">
                {t('forgotPassword.description')}
              </p>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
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
                  className="w-full px-4 py-3 bg-zinc-700 border border-zinc-600 rounded-xl text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                  placeholder={t('emailPlaceholder')}
                />
              </div>

              {mode === 'password' && (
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
                    autoComplete="current-password"
                    className="w-full px-4 py-3 bg-zinc-700 border border-zinc-600 rounded-xl text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => switchMode('forgotPassword')}
                    className="text-sm text-cyan-400 hover:text-cyan-300 mt-2"
                  >
                    {t('forgotPassword.link')}
                  </button>
                </div>
              )}

              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
                  {error}
                </div>
              )}

              {success && (
                <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400 text-sm">
                  {success}
                </div>
              )}

              <button
                type="submit"
                className="w-full px-4 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl hover:from-cyan-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {mode === 'password'
                  ? loading ? `${t('loginButton')}...` : t('loginButton')
                  : loading ? t('forgotPassword.sending') : t('forgotPassword.sendLink')}
              </button>
            </form>
          </fieldset>

          {mode === 'forgotPassword' && (
            <button
              type="button"
              onClick={() => switchMode('password')}
              className="w-full text-center text-cyan-400 hover:text-cyan-300 text-sm mt-4"
            >
              {t('forgotPassword.backToLogin')}
            </button>
          )}

          {mode === 'password' && (
            <p className="text-center text-zinc-400 text-sm mt-6">
              {t('noAccount')}{' '}
              <Link
                href={`/auth/register${redirectTo !== '/' ? `?redirectTo=${encodeURIComponent(redirectTo)}` : ''}`}
                className="text-cyan-400 hover:text-cyan-300"
              >
                {t('registerButton')}
              </Link>
            </p>
          )}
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

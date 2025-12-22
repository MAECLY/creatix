'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { createClient } from '@/lib/supabase/client';
import GoogleButton from '@/components/auth/GoogleButton';
import TwitchButton from '@/components/auth/TwitchButton';

type LoginMode = 'password' | 'magicLink' | 'forgotPassword';

export default function LoginForm() {
  const t = useTranslations('auth');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<LoginMode>('password');
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirectTo') || '/';

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    router.push(redirectTo);
    router.refresh();
  };

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    const supabase = createClient();
    const origin = window.location.origin;
    const locale = window.location.pathname.split('/')[1] || 'es';

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${origin}/${locale}/auth/callback?redirectTo=${encodeURIComponent(redirectTo)}`,
      },
    });

    if (error) {
      setError(t('magicLink.error'));
      setLoading(false);
      return;
    }

    setSuccess(t('magicLink.success'));
    setLoading(false);
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    const supabase = createClient();
    const origin = window.location.origin;
    const locale = window.location.pathname.split('/')[1] || 'es';

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${origin}/${locale}/auth/reset-password`,
    });

    if (error) {
      setError(t('forgotPassword.error'));
      setLoading(false);
      return;
    }

    setSuccess(t('forgotPassword.success'));
    setLoading(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    if (mode === 'password') {
      handlePasswordLogin(e);
    } else if (mode === 'magicLink') {
      handleMagicLink(e);
    } else {
      handleForgotPassword(e);
    }
  };

  const resetToPassword = () => {
    setMode('password');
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
            {mode === 'forgotPassword'
              ? t('forgotPassword.title')
              : mode === 'magicLink'
              ? t('magicLink.title')
              : t('loginSubtitle')}
          </p>
        </div>

        {/* Card */}
        <div className="bg-zinc-800/50 rounded-2xl p-8 border border-zinc-700/50">
          {mode === 'password' && (
            <>
              {/* OAuth Buttons */}
              <div className="space-y-3">
                <GoogleButton redirectTo={redirectTo} />
                <TwitchButton redirectTo={redirectTo} />
              </div>

              {/* Divider */}
              <div className="flex items-center gap-4 my-6">
                <div className="flex-1 h-px bg-zinc-700" />
                <span className="text-zinc-500 text-sm">{t('orContinueWith')}</span>
                <div className="flex-1 h-px bg-zinc-700" />
              </div>

              {/* Login Mode Tabs - Password is active in this block */}
              <div className="flex mb-6 bg-zinc-700/50 rounded-lg p-1">
                <button
                  type="button"
                  onClick={() => setMode('password')}
                  className="flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors bg-zinc-600 text-white"
                >
                  {t('passwordTab')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('magicLink');
                    setError(null);
                    setSuccess(null);
                  }}
                  className="flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors text-zinc-400 hover:text-zinc-300"
                >
                  {t('magicLinkTab')}
                </button>
              </div>
            </>
          )}

          {mode === 'magicLink' && (
            <>
              {/* Login Mode Tabs */}
              <div className="flex mb-6 bg-zinc-700/50 rounded-lg p-1">
                <button
                  type="button"
                  onClick={resetToPassword}
                  className="flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors text-zinc-400 hover:text-zinc-300"
                >
                  {t('passwordTab')}
                </button>
                <button
                  type="button"
                  className="flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors bg-zinc-600 text-white"
                >
                  {t('magicLinkTab')}
                </button>
              </div>
            </>
          )}

          {mode === 'forgotPassword' && (
            <p className="text-zinc-400 text-sm mb-6 text-center">
              {t('forgotPassword.description')}
            </p>
          )}

          {/* Form */}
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
                className="w-full px-4 py-3 bg-zinc-700 border border-zinc-600 rounded-xl text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                placeholder="tu@email.com"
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
                  className="w-full px-4 py-3 bg-zinc-700 border border-zinc-600 rounded-xl text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                  placeholder="••••••••"
                />
                {/* Forgot Password Link */}
                <button
                  type="button"
                  onClick={() => {
                    setMode('forgotPassword');
                    setError(null);
                    setSuccess(null);
                  }}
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
              disabled={loading}
              className="w-full px-4 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl hover:from-cyan-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? (
                mode === 'password'
                  ? t('loginButton') + '...'
                  : mode === 'magicLink'
                  ? t('magicLink.sending')
                  : t('forgotPassword.sending')
              ) : (
                mode === 'password'
                  ? t('loginButton')
                  : mode === 'magicLink'
                  ? t('magicLink.sendLink')
                  : t('forgotPassword.sendLink')
              )}
            </button>
          </form>

          {/* Back to login link for forgot password mode */}
          {mode === 'forgotPassword' && (
            <button
              type="button"
              onClick={resetToPassword}
              className="w-full text-center text-cyan-400 hover:text-cyan-300 text-sm mt-4"
            >
              {t('forgotPassword.backToLogin')}
            </button>
          )}

          {/* Register link */}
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

        {/* Back to home */}
        <p className="text-center mt-6">
          <Link href="/" className="text-zinc-500 hover:text-zinc-400 text-sm">
            ← {t('backToHome')}
          </Link>
        </p>
      </div>
    </div>
  );
}

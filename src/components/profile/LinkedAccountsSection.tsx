'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { useUserIdentities, OAuthProvider } from '@/hooks/useUserIdentities';

interface ProviderConfig {
  id: string;
  name: string;
  icon: React.ReactNode;
  color: string;
  hoverColor: string;
}

const providers: ProviderConfig[] = [
  {
    id: 'google',
    name: 'Google',
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24">
        <path
          fill="#4285F4"
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        />
        <path
          fill="#34A853"
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        />
        <path
          fill="#FBBC05"
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        />
        <path
          fill="#EA4335"
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        />
      </svg>
    ),
    color: 'bg-white text-gray-700 border-gray-200',
    hoverColor: 'hover:bg-gray-50',
  },
  {
    id: 'twitch',
    name: 'Twitch',
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z" />
      </svg>
    ),
    color: 'bg-[#9146FF] text-white',
    hoverColor: 'hover:bg-[#7c3aed]',
  },
];

export default function LinkedAccountsSection() {
  const t = useTranslations('profile.accounts');
  const {
    identities,
    loading,
    error,
    hasPassword,
    canUnlink,
    linkProvider,
    unlinkProvider,
    isProviderLinked,
    getIdentityByProvider,
  } = useUserIdentities();

  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const handleLink = async (provider: OAuthProvider) => {
    setActionLoading(provider);
    setActionError(null);
    setActionSuccess(null);

    const { error } = await linkProvider(provider);

    if (error) {
      setActionError(error.message);
      setActionLoading(null);
    }
    // If no error, the page will redirect to OAuth provider
  };

  const handleUnlink = async (provider: string) => {
    const identity = getIdentityByProvider(provider);
    if (!identity) return;

    if (!canUnlink) {
      setActionError(t('cannotUnlink'));
      return;
    }

    const confirmed = window.confirm(t('unlinkConfirm', { provider }));
    if (!confirmed) return;

    setActionLoading(provider);
    setActionError(null);
    setActionSuccess(null);

    const { error } = await unlinkProvider(identity);

    if (error) {
      setActionError(error.message);
    } else {
      setActionSuccess(t('unlinkSuccess'));
    }

    setActionLoading(null);
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-center justify-between p-4 bg-zinc-800/50 rounded-xl animate-pulse">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-zinc-700 rounded-full" />
              <div className="h-4 w-24 bg-zinc-700 rounded" />
            </div>
            <div className="h-8 w-20 bg-zinc-700 rounded-lg" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Status messages */}
      {actionError && (
        <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
          {actionError}
        </div>
      )}
      {actionSuccess && (
        <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400 text-sm">
          {actionSuccess}
        </div>
      )}

      {/* OAuth Providers */}
      {providers.map((provider) => {
        const isLinked = isProviderLinked(provider.id);
        const identity = getIdentityByProvider(provider.id);
        const isLoading = actionLoading === provider.id;

        return (
          <div
            key={provider.id}
            className="flex items-center justify-between p-4 bg-zinc-800/50 border border-zinc-700/50 rounded-xl"
          >
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 flex items-center justify-center rounded-full ${provider.color}`}>
                {provider.icon}
              </div>
              <div>
                <p className="font-medium text-zinc-200">{provider.name}</p>
                {isLinked && identity?.identity_data?.email && (
                  <p className="text-sm text-zinc-500">{identity.identity_data.email}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {isLinked ? (
                <>
                  <span className="flex items-center gap-1 px-2 py-1 bg-green-500/10 text-green-400 text-xs font-medium rounded-full">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    {t('linked')}
                  </span>
                  <button
                    onClick={() => handleUnlink(provider.id)}
                    disabled={isLoading || !canUnlink}
                    className="px-3 py-1.5 text-sm text-zinc-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    title={!canUnlink ? t('cannotUnlink') : undefined}
                  >
                    {isLoading ? (
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                    ) : (
                      t('unlink')
                    )}
                  </button>
                </>
              ) : (
                <button
                  onClick={() => handleLink(provider.id as OAuthProvider)}
                  disabled={isLoading}
                  className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors disabled:opacity-50 ${provider.color} ${provider.hoverColor}`}
                >
                  {isLoading ? (
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  ) : (
                    t('link')
                  )}
                </button>
              )}
            </div>
          </div>
        );
      })}

      {/* Email/Password */}
      <div className="flex items-center justify-between p-4 bg-zinc-800/50 border border-zinc-700/50 rounded-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 flex items-center justify-center rounded-full bg-zinc-700 text-zinc-300">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <div>
            <p className="font-medium text-zinc-200">{t('email')}</p>
            {hasPassword && (
              <p className="text-sm text-zinc-500">{t('passwordExists')}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {hasPassword ? (
            <>
              <span className="flex items-center gap-1 px-2 py-1 bg-green-500/10 text-green-400 text-xs font-medium rounded-full">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                {t('linked')}
              </span>
              <Link
                href="/profile/security"
                className="px-3 py-1.5 text-sm text-zinc-400 hover:text-cyan-400 hover:bg-cyan-500/10 rounded-lg transition-colors"
              >
                {t('changePassword')}
              </Link>
            </>
          ) : (
            <Link
              href="/profile/security"
              className="px-4 py-2 text-sm font-medium bg-zinc-700 text-zinc-200 hover:bg-zinc-600 rounded-lg transition-colors"
            >
              {t('createPassword')}
            </Link>
          )}
        </div>
      </div>

      {/* Info message */}
      {identities.length === 1 && (
        <p className="text-xs text-zinc-500 text-center mt-4">
          {t('cannotUnlinkInfo')}
        </p>
      )}
    </div>
  );
}

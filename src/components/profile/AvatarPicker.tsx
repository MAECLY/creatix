'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { AvatarOption } from '@/hooks/useUserIdentities';

interface AvatarPickerProps {
  options: AvatarOption[];
  selectedUrl: string | null;
  displayName: string;
  onSelect: (url: string | null) => void;
  loading?: boolean;
}

export default function AvatarPicker({
  options,
  selectedUrl,
  displayName,
  onSelect,
  loading = false,
}: AvatarPickerProps) {
  const t = useTranslations('profile.avatar');

  const getInitial = () => displayName.charAt(0).toUpperCase();

  const isSelected = (option: AvatarOption) => {
    if (option.type === 'initials') {
      return selectedUrl === null || selectedUrl === '';
    }
    return selectedUrl === option.url;
  };

  const getProviderIcon = (type: AvatarOption['type']) => {
    switch (type) {
      case 'google':
        return (
          <svg className="w-4 h-4" viewBox="0 0 24 24">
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
        );
      case 'twitch':
        return (
          <svg className="w-4 h-4 text-[#9146FF]" viewBox="0 0 24 24" fill="currentColor">
            <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z" />
          </svg>
        );
      default:
        return (
          <svg className="w-4 h-4 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        );
    }
  };

  const getLabel = (type: AvatarOption['type']) => {
    switch (type) {
      case 'google':
        return t('google');
      case 'twitch':
        return t('twitch');
      default:
        return t('initials');
    }
  };

  if (loading) {
    return (
      <div className="space-y-3">
        <label className="block text-sm font-medium text-zinc-300">{t('title')}</label>
        <div className="flex gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex flex-col items-center gap-2">
              <div className="w-16 h-16 rounded-full bg-zinc-700 animate-pulse" />
              <div className="w-12 h-3 bg-zinc-700 rounded animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-zinc-300">{t('title')}</label>
      <div className="flex flex-wrap gap-4">
        {options.map((option) => {
          const selected = isSelected(option);
          return (
            <button
              key={option.type}
              type="button"
              onClick={() => onSelect(option.url)}
              className={`flex flex-col items-center gap-2 p-2 rounded-xl transition-all ${
                selected
                  ? 'bg-cyan-500/10 ring-2 ring-cyan-500'
                  : 'bg-zinc-800/50 hover:bg-zinc-700/50'
              }`}
            >
              <div className="relative">
                {option.type === 'initials' ? (
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white text-2xl font-bold">
                    {getInitial()}
                  </div>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={option.url!}
                    alt={getLabel(option.type)}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                )}
                {selected && (
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-cyan-500 rounded-full flex items-center justify-center">
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                {getProviderIcon(option.type)}
                <span className={`text-xs font-medium ${selected ? 'text-cyan-400' : 'text-zinc-400'}`}>
                  {getLabel(option.type)}
                </span>
              </div>
            </button>
          );
        })}
      </div>
      {options.length === 1 && (
        <p className="text-xs text-zinc-500">
          {t('linkedAccountsHint')}{' '}
          <Link href="/profile/accounts" className="text-cyan-400 hover:text-cyan-300">
            {t('linkMore')}
          </Link>
        </p>
      )}
    </div>
  );
}

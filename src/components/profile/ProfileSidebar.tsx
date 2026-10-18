'use client';

import type { ReactNode } from 'react';
import { Link, usePathname } from '@/i18n/routing';
import { useTranslations } from 'next-intl';
import type { AppUser } from '@/types/auth';
import { PROFILE_NAV_ITEMS } from './ProfileNav';

interface ProfileSidebarProps {
  user: AppUser;
  displayName: string;
  historyCount: number;
  onShowHistory: () => void;
  onLogout: () => void;
  avatar: ReactNode;
}

export default function ProfileSidebar({
  user,
  displayName,
  historyCount,
  onShowHistory,
  onLogout,
  avatar,
}: ProfileSidebarProps) {
  const t = useTranslations('profile');
  const tNav = useTranslations('profile.nav');
  const pathname = usePathname();

  // Normalize pathname for comparison (remove locale prefix)
  const normalizedPathname = pathname.replace(/^\/(es|en)/, '');

  return (
    <aside className="hidden lg:flex lg:w-72 lg:flex-col lg:shrink-0 bg-zinc-800/50 backdrop-blur-sm border border-zinc-700/50 rounded-2xl self-start sticky top-24">
      <div className="flex flex-col p-6">
        {/* Profile info */}
        <div className="text-center mb-6">
          <div className="flex justify-center mb-4">{avatar}</div>
          <h2 className="text-xl font-bold text-zinc-100 truncate">{displayName}</h2>
          <p className="text-zinc-400 text-sm truncate">{user.email}</p>
        </div>

        {/* Section Navigation */}
        <nav className="space-y-1 mb-4">
          {PROFILE_NAV_ITEMS.map(({ key, href, icon: Icon }) => {
            const isActive = normalizedPathname === href || normalizedPathname.startsWith(`${href}/`);

            return (
              <Link
                key={key}
                href={href}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${
                  isActive
                    ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                    : 'text-zinc-300 hover:bg-zinc-700/50 hover:text-cyan-400'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-cyan-400' : 'text-zinc-500 group-hover:text-cyan-400'}`} />
                <span>{tNav(key)}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-zinc-700/50 my-4" />

        {/* Quick Links */}
        <nav className="space-y-1 mb-6">
          <button
            onClick={onShowHistory}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-300 hover:bg-zinc-700/50 hover:text-cyan-400 transition-all group"
          >
            <svg className="w-5 h-5 text-zinc-500 group-hover:text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{t('searchHistory')}</span>
            {historyCount > 0 && (
              <span className="ml-auto text-xs bg-zinc-700 px-2 py-0.5 rounded-full text-zinc-400">
                {historyCount}
              </span>
            )}
          </button>
        </nav>

        <button
          onClick={onLogout}
          className="w-full px-4 py-3 bg-zinc-700/50 text-zinc-300 font-medium rounded-xl hover:bg-red-500/20 hover:text-red-400 transition-all"
        >
          {t('logout')}
        </button>
      </div>
    </aside>
  );
}

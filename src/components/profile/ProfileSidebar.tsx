'use client';

import { User } from '@supabase/supabase-js';
import { Link, usePathname } from '@/i18n/routing';
import { useTranslations, useLocale } from 'next-intl';
import { format } from 'date-fns';
import { es, enUS } from 'date-fns/locale';
import { type PremiumTier } from '@/lib/kofi';
import { ComponentType } from 'react';

interface ProfileSidebarProps {
  user: User;
  displayName: string;
  displayAvatar: string | null;
  createdAt: string | null;
  tier: PremiumTier;
  premiumLoading: boolean;
  historyCount: number;
  onShowHistory: () => void;
  onLogout: () => void;
  TierBadge: ComponentType;
  Avatar: ComponentType<{ size?: 'sm' | 'lg' }>;
}

const navItems = [
  { key: 'settings', href: '/profile/settings', icon: SettingsIcon },
  { key: 'security', href: '/profile/security', icon: SecurityIcon },
  { key: 'accounts', href: '/profile/accounts', icon: AccountsIcon },
  { key: 'notifications', href: '/profile/notifications', icon: NotificationsIcon },
  { key: 'feedback', href: '/profile/feedback', icon: FeedbackIcon },
  { key: 'premium', href: '/profile/premium', icon: PremiumIcon },
] as const;

export default function ProfileSidebar({
  user,
  displayName,
  displayAvatar: _displayAvatar,
  createdAt,
  tier: _tier,
  premiumLoading,
  historyCount,
  onShowHistory,
  onLogout,
  TierBadge,
  Avatar,
}: ProfileSidebarProps) {
  const t = useTranslations('profile');
  const tNav = useTranslations('profile.nav');
  const locale = useLocale();
  const dateLocale = locale === 'es' ? es : enUS;
  const pathname = usePathname();

  // Normalize pathname for comparison (remove locale prefix)
  const normalizedPathname = pathname.replace(/^\/(es|en)/, '');

  return (
    <aside className="hidden lg:flex lg:w-72 lg:flex-col lg:shrink-0 bg-zinc-800/50 backdrop-blur-sm border border-zinc-700/50 rounded-2xl self-start sticky top-24">
      <div className="flex flex-col p-6">
        {/* Profile info */}
        <div className="text-center mb-6">
          <div className="flex justify-center mb-4">
            <Avatar size="lg" />
          </div>
          <h2 className="text-xl font-bold text-zinc-100 truncate">{displayName}</h2>
          <p className="text-zinc-400 text-sm truncate">{user.email}</p>

          {/* Tier badge */}
          <div className="mt-3">
            {premiumLoading ? (
              <div className="h-6 w-20 mx-auto bg-zinc-700 animate-pulse rounded-full" />
            ) : (
              <TierBadge />
            )}
          </div>

          {createdAt && (
            <p className="text-zinc-500 text-xs mt-3">
              {t('memberSince', { date: format(new Date(createdAt), locale === 'es' ? "MMMM 'de' yyyy" : 'MMMM yyyy', { locale: dateLocale }) })}
            </p>
          )}
        </div>

        {/* Account Info */}
        <div className="bg-zinc-800/50 rounded-xl p-4 mb-4 border border-zinc-700/30">
          <h3 className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2">{t('accountInfo')}</h3>
          <div className="space-y-1 text-xs">
            <p className="text-zinc-500 truncate">
              <span className="text-zinc-400">ID:</span> {user.id.slice(0, 8)}...
            </p>
            <p className="text-zinc-500">
              <span className="text-zinc-400">{t('provider')}:</span> {user.app_metadata?.provider || 'email'}
            </p>
            {user.last_sign_in_at && (
              <p className="text-zinc-500">
                <span className="text-zinc-400">{t('lastAccess')}:</span>{' '}
                {format(new Date(user.last_sign_in_at), locale === 'es' ? "dd MMM" : "MMM dd", { locale: dateLocale })}
              </p>
            )}
          </div>
        </div>

        {/* Section Navigation */}
        <nav className="space-y-1 mb-4">
          {navItems.map(({ key, href, icon: Icon }) => {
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

        {/* Divider */}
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

          <Link
            href="/support"
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-300 hover:bg-zinc-700/50 hover:text-cyan-400 transition-all group"
          >
            <svg className="w-5 h-5 text-zinc-500 group-hover:text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
            <span>{t('supportLink')}</span>
          </Link>

          <Link
            href="/partners"
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-300 hover:bg-zinc-700/50 hover:text-purple-400 transition-all group"
          >
            <svg className="w-5 h-5 text-zinc-500 group-hover:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span>{t('partnersLink')}</span>
          </Link>
        </nav>

        {/* Logout */}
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

function SettingsIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

function SecurityIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    </svg>
  );
}

function AccountsIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
    </svg>
  );
}

function NotificationsIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
    </svg>
  );
}

function FeedbackIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
    </svg>
  );
}

function PremiumIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
    </svg>
  );
}

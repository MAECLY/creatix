'use client';

import { Link, usePathname } from '@/i18n/routing';
import { useTranslations } from 'next-intl';

function SettingsIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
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

function ReportsIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  );
}

/** Profile sections, shared by the mobile tabs and the desktop sidebar. */
export const PROFILE_NAV_ITEMS = [
  { key: 'settings', href: '/profile/settings', icon: SettingsIcon },
  { key: 'reports', href: '/profile/reports', icon: ReportsIcon },
  { key: 'feedback', href: '/profile/feedback', icon: FeedbackIcon },
] as const;

export default function ProfileNav() {
  const t = useTranslations('profile.nav');
  const pathname = usePathname();

  // Normalize pathname for comparison (remove locale prefix)
  const normalizedPathname = pathname.replace(/^\/(es|en)/, '');

  return (
    <nav className="flex border-b border-zinc-800 lg:border-none overflow-x-auto">
      {PROFILE_NAV_ITEMS.map(({ key, href, icon: Icon }) => {
        const isActive = normalizedPathname === href || normalizedPathname.startsWith(`${href}/`);

        return (
          <Link
            key={key}
            href={href}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors relative ${
              isActive
                ? 'text-cyan-400'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{t(key)}</span>
            {isActive && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyan-400 lg:hidden" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}

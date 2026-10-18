'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { useRouter, Link } from '@/i18n/routing';
import { createClient } from '@/lib/supabase/client';
import { User } from '@supabase/supabase-js';
import { useTranslations } from 'next-intl';
import LanguageSwitcher from './LanguageSwitcher';
import Logo from './Logo';
import Breadcrumbs from './Breadcrumbs';
import ToolsMegaMenu, { toolsByCategory, badgeStyles, categoryIcons, type Category } from './ToolsMegaMenu';
import { PremiumBadge } from '@/components/shared/premium/PremiumGate';
import { usePremium, type PremiumTier } from '@/contexts/PremiumContext';

export default function Header() {
  const t = useTranslations('nav');
  const tPremium = useTranslations('premium');
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { tier, isPremium, daysRemaining, donationCount } = usePremium();
  // Detect trial: user has premium but no donations
  const isTrial = isPremium && donationCount === 0;

  useEffect(() => {
    const supabase = createClient();

    // Get initial session
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      setLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile menu on resize to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    router.push('/');
    router.refresh();
  };

  const displayName =
    user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';
  const avatarUrl = user?.user_metadata?.avatar_url;

  return (
    <>
      <header className="border-b border-zinc-800 bg-zinc-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 md:py-4 flex items-center justify-between">
          {/* Left side: Logo */}
          <div className="flex items-center">
            <Logo />
          </div>

          {/* Center: Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-4 lg:gap-6">
            <ToolsMegaMenu />
            <Link
              href="/support"
              className="text-zinc-300 hover:text-cyan-400 transition-colors text-sm font-medium"
            >
              {t('pricing')}
            </Link>
          </nav>

          {/* Right side: Auth + Mobile Menu */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Language Switcher - Always visible */}
            <LanguageSwitcher />

            {/* Desktop Auth Section */}
            <div className="hidden md:flex items-center gap-2">
              {loading ? (
                <div className="w-8 h-8 rounded-full bg-zinc-700 animate-pulse" />
              ) : user ? (
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    aria-expanded={dropdownOpen}
                    aria-haspopup="true"
                    aria-label="User menu"
                    className="flex items-center gap-2 p-1 rounded-full hover:bg-zinc-800 transition-colors"
                  >
                    <div className="relative">
                      {avatarUrl ? (
                        <Image
                          src={avatarUrl}
                          alt={displayName}
                          width={32}
                          height={32}
                          className="w-8 h-8 rounded-full"
                          unoptimized
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white text-sm font-bold">
                          {displayName.charAt(0).toUpperCase()}
                        </div>
                      )}
                      {/* Tier Badge Indicator */}
                      <TierIndicator tier={tier} />
                    </div>
                    <svg
                      className={`w-4 h-4 text-zinc-400 transition-transform ${
                        dropdownOpen ? 'rotate-180' : ''
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </button>

                  {/* Desktop Dropdown */}
                  {dropdownOpen && (
                    <DesktopDropdown
                      user={user}
                      displayName={displayName}
                      isPremium={isPremium}
                      tier={tier}
                      daysRemaining={daysRemaining}
                      isTrial={isTrial}
                      handleLogout={handleLogout}
                      setDropdownOpen={setDropdownOpen}
                      t={t}
                      tPremium={tPremium}
                    />
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    href="/auth/login"
                    className="px-3 lg:px-4 py-2 text-sm text-zinc-300 hover:text-white transition-colors"
                  >
                    {t('login')}
                  </Link>
                  <Link
                    href="/auth/register"
                    className="px-3 lg:px-4 py-2 text-sm bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-colors"
                  >
                    {t('register')}
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-zinc-800 transition-colors"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <svg className="w-6 h-6 text-zinc-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-6 h-6 text-zinc-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Breadcrumbs Navigation */}
      <Breadcrumbs />

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile Menu Drawer */}
      <div
        className={`fixed top-0 right-0 h-full w-[280px] sm:w-[320px] bg-zinc-900 border-l border-zinc-800 z-50 transform transition-transform duration-300 ease-in-out md:hidden ${
          mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <MobileMenu
          user={user}
          loading={loading}
          displayName={displayName}
          avatarUrl={avatarUrl}
          isPremium={isPremium}
          tier={tier}
          daysRemaining={daysRemaining}
          isTrial={isTrial}
          handleLogout={handleLogout}
          setMobileMenuOpen={setMobileMenuOpen}
          t={t}
          tPremium={tPremium}
        />
      </div>
    </>
  );
}

/**
 * Desktop dropdown menu component
 */
interface DesktopDropdownProps {
  user: User;
  displayName: string;
  isPremium: boolean;
  tier: PremiumTier;
  daysRemaining: number | null;
  isTrial: boolean;
  handleLogout: () => void;
  setDropdownOpen: (open: boolean) => void;
  t: ReturnType<typeof useTranslations<'nav'>>;
  tPremium: ReturnType<typeof useTranslations<'premium'>>;
}

function DesktopDropdown({
  user,
  displayName,
  isPremium,
  tier,
  daysRemaining,
  isTrial,
  handleLogout,
  setDropdownOpen,
  t,
  tPremium,
}: DesktopDropdownProps) {
  return (
    <nav
      role="menu"
      aria-label="User navigation"
      className="absolute right-0 mt-2 w-56 bg-zinc-800 border border-zinc-700 rounded-xl shadow-lg overflow-hidden"
    >
      <div className="p-3 border-b border-zinc-700">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-zinc-200 truncate">
            {displayName}
          </p>
          {isPremium && <PremiumBadge tier={tier} size="sm" isTrial={isTrial} />}
        </div>
        <p className="text-xs text-zinc-500 truncate">{user.email}</p>
        {isPremium && daysRemaining && (
          <p className="text-xs text-cyan-400 mt-1">
            {tPremium('daysRemaining', { days: daysRemaining })}
          </p>
        )}
      </div>
      <div className="py-1">
        <Link
          href="/profile"
          onClick={() => setDropdownOpen(false)}
          className="flex items-center gap-2 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-700 transition-colors"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
          {t('profile')}
        </Link>
        <Link
          href="/support"
          onClick={() => setDropdownOpen(false)}
          className="flex items-center justify-between px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-700 transition-colors"
        >
          <div className="flex items-center gap-2">
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
            {isPremium ? tPremium('badge') : tPremium('supportButton')}
          </div>
          <DropdownTierBadge tier={tier} />
        </Link>
        <Link
          href="/profile/settings"
          onClick={() => setDropdownOpen(false)}
          className="flex items-center gap-2 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-700 transition-colors"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
          {t('settings')}
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-zinc-700 transition-colors"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
            />
          </svg>
          {t('logout')}
        </button>
      </div>
    </nav>
  );
}

/**
 * Mobile menu drawer component
 */
interface MobileMenuProps {
  user: User | null;
  loading: boolean;
  displayName: string;
  avatarUrl: string | undefined;
  isPremium: boolean;
  tier: PremiumTier;
  daysRemaining: number | null;
  isTrial: boolean;
  handleLogout: () => void;
  setMobileMenuOpen: (open: boolean) => void;
  t: ReturnType<typeof useTranslations<'nav'>>;
  tPremium: ReturnType<typeof useTranslations<'premium'>>;
}

function MobileMenu({
  user,
  loading,
  displayName,
  avatarUrl,
  isPremium,
  tier,
  daysRemaining,
  isTrial,
  handleLogout,
  setMobileMenuOpen,
  t,
  tPremium,
}: MobileMenuProps) {
  const tTools = useTranslations('tools');

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-zinc-800">
        <span className="text-lg font-semibold text-white">{t('menu')}</span>
        <button
          onClick={() => setMobileMenuOpen(false)}
          className="p-2 rounded-lg hover:bg-zinc-800 transition-colors"
          aria-label="Close menu"
        >
          <svg className="w-5 h-5 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* User Section (if logged in) */}
      {!loading && user && (
        <div className="p-4 border-b border-zinc-800 bg-zinc-800/50">
          <div className="flex items-center gap-3">
            <div className="relative">
              {avatarUrl ? (
                <Image
                  src={avatarUrl}
                  alt={displayName}
                  width={40}
                  height={40}
                  className="w-10 h-10 rounded-full"
                  unoptimized
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold">
                  {displayName.charAt(0).toUpperCase()}
                </div>
              )}
              <TierIndicator tier={tier} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium text-zinc-200 truncate">{displayName}</p>
                {isPremium && <PremiumBadge tier={tier} size="sm" isTrial={isTrial} />}
              </div>
              <p className="text-xs text-zinc-500 truncate">{user.email}</p>
              {isPremium && daysRemaining && (
                <p className="text-xs text-cyan-400 mt-0.5">
                  {tPremium('daysRemaining', { days: daysRemaining })}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto py-4">
        {/* Main Links */}
        <div className="px-4 space-y-1">
          <MobileNavLink
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            }
          >
            {t('home')}
          </MobileNavLink>

          <MobileNavLink
            href="/support"
            onClick={() => setMobileMenuOpen(false)}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            }
          >
            {t('pricing')}
          </MobileNavLink>
        </div>

        {/* Tools Section with Categories */}
        <div className="my-4 border-t border-zinc-800" />
        <div className="px-4 space-y-4">
          {(['creation', 'analytics'] as Category[]).map((category) => (
            <div key={category}>
              {/* Category Header */}
              <div className="flex items-center gap-2 mb-2 pb-1.5 border-b border-zinc-700/50">
                <span className="text-cyan-500">{categoryIcons[category]}</span>
                <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                  {tTools(`categories.${category}.title`)}
                </h4>
              </div>
              {/* Tools List */}
              <div className="space-y-1">
                {toolsByCategory[category].map((tool) => (
                  <Link
                    key={tool.id}
                    href={tool.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-zinc-800/50 transition-colors"
                  >
                    <div className="flex-shrink-0 p-1.5 bg-zinc-700/50 rounded-lg text-cyan-500">
                      {tool.icon}
                    </div>
                    <span className="flex-1 text-sm text-zinc-300">
                      {tTools(`${tool.translationKey}.title`)}
                    </span>
                    <span
                      className={`flex-shrink-0 px-1.5 py-0.5 text-[9px] font-bold rounded bg-gradient-to-r border ${badgeStyles[tool.badge]}`}
                    >
                      {tool.badge}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
          {/* View All Tools Link */}
          <Link
            href="/tools"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center justify-center gap-2 py-2 text-sm text-cyan-400 hover:text-cyan-300 transition-colors"
          >
            <span>{t('viewAllTools')}</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>

        {/* User Links (if logged in) */}
        {!loading && user && (
          <>
            <div className="my-4 border-t border-zinc-800" />
            <div className="px-4 space-y-1">
              <MobileNavLink
                href="/profile"
                onClick={() => setMobileMenuOpen(false)}
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                }
              >
                {t('profile')}
              </MobileNavLink>

              <MobileNavLink
                href="/profile/settings"
                onClick={() => setMobileMenuOpen(false)}
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                }
              >
                {t('settings')}
              </MobileNavLink>
            </div>
          </>
        )}
      </nav>

      {/* Footer Actions */}
      <div className="p-4 border-t border-zinc-800">
        {loading ? (
          <div className="h-10 bg-zinc-800 rounded-lg animate-pulse" />
        ) : user ? (
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-red-400 bg-red-500/10 hover:bg-red-500/20 rounded-lg transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            {t('logout')}
          </button>
        ) : (
          <div className="flex flex-col gap-2">
            <Link
              href="/auth/login"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center px-4 py-2.5 text-sm font-medium text-zinc-300 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors"
            >
              {t('login')}
            </Link>
            <Link
              href="/auth/register"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center px-4 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 rounded-lg transition-colors"
            >
              {t('register')}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Mobile navigation link component
 */
interface MobileNavLinkProps {
  href: string;
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}

function MobileNavLink({ href, onClick, icon, children }: MobileNavLinkProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="flex items-center gap-3 px-3 py-2.5 text-zinc-300 hover:text-cyan-400 hover:bg-zinc-800/50 rounded-lg transition-colors"
    >
      <span className="text-zinc-500">{icon}</span>
      <span className="text-sm font-medium">{children}</span>
    </Link>
  );
}

/**
 * Small tier indicator badge that appears on the avatar
 */
function TierIndicator({ tier }: { tier: PremiumTier }) {
  const tierConfig = {
    free: {
      bg: 'bg-zinc-600',
      icon: <span className="text-[7px] font-bold text-zinc-300">F</span>,
    },
    supporter: {
      bg: 'bg-gradient-to-r from-cyan-400 to-cyan-500',
      icon: (
        <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      ),
    },
    pro: {
      bg: 'bg-gradient-to-r from-blue-400 to-blue-600',
      icon: (
        <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 24 24">
          <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    vip: {
      bg: 'bg-gradient-to-r from-purple-400 to-pink-500',
      icon: (
        <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ),
    },
  };

  const config = tierConfig[tier];

  return (
    <div
      className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 ${config.bg} rounded-full flex items-center justify-center ring-2 ring-zinc-900 shadow-lg`}
      title={tier.toUpperCase()}
    >
      {config.icon}
    </div>
  );
}

/**
 * Tier badge for dropdown menu - shows current tier with upgrade arrow for free users
 */
function DropdownTierBadge({ tier }: { tier: PremiumTier }) {
  const badgeConfig = {
    free: {
      bg: 'bg-zinc-600',
      text: 'FREE',
      showUpgrade: true,
    },
    supporter: {
      bg: 'bg-gradient-to-r from-cyan-400 to-cyan-500',
      text: 'SUPPORTER',
      showUpgrade: false,
    },
    pro: {
      bg: 'bg-gradient-to-r from-blue-400 to-blue-600',
      text: 'PRO',
      showUpgrade: false,
    },
    vip: {
      bg: 'bg-gradient-to-r from-purple-400 to-pink-500',
      text: 'VIP',
      showUpgrade: false,
    },
  };

  const config = badgeConfig[tier];

  return (
    <div className="flex items-center gap-1">
      <span
        className={`px-2 py-0.5 text-[10px] font-bold text-white rounded-full ${config.bg}`}
      >
        {config.text}
      </span>
      {config.showUpgrade && (
        <svg
          className="w-3 h-3 text-cyan-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M5 10l7-7m0 0l7 7m-7-7v18"
          />
        </svg>
      )}
    </div>
  );
}

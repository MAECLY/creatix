'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { useRouter, Link } from '@/i18n/routing';
import { useAuth } from '@/contexts/AuthContext';
import type { AppUser } from '@/types/auth';
import { useTranslations } from 'next-intl';
import LanguageSwitcher from './LanguageSwitcher';
import Logo from './Logo';
import Breadcrumbs from './Breadcrumbs';
import ToolsMegaMenu, { toolsByCategory, categoryIcons, type Category } from './ToolsMegaMenu';

export default function Header() {
  const t = useTranslations('nav');
  const { user, loading, signOut } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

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

  // Mobile drawer as a modal dialog: focus moves in on open, Tab stays
  // inside, Escape closes it and focus returns to the burger button.
  const drawerWasOpen = useRef(false);
  useEffect(() => {
    if (!mobileMenuOpen) {
      if (drawerWasOpen.current) burgerRef.current?.focus();
      drawerWasOpen.current = false;
      return;
    }
    drawerWasOpen.current = true;
    const drawer = drawerRef.current;
    const focusables = () =>
      Array.from(
        drawer?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])') ?? [],
      );
    focusables()[0]?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMobileMenuOpen(false);
        return;
      }
      if (event.key !== 'Tab') return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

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
    await signOut();
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    router.push('/');
    router.refresh();
  };

  const displayName = user?.displayName || user?.email?.split('@')[0] || 'User';
  const avatarUrl = user?.photoURL ?? undefined;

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
              href="/open-source"
              className="text-zinc-300 hover:text-cyan-400 transition-colors text-sm font-medium"
            >
              {t('openSource')}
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
                    aria-label={t('userMenu')}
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
                      handleLogout={handleLogout}
                      setDropdownOpen={setDropdownOpen}
                      t={t}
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
              ref={burgerRef}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-zinc-800 transition-colors"
              aria-label={mobileMenuOpen ? t('closeMenu') : t('openMenu')}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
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

      {/* Mobile Menu Drawer: inert (out of the tab order and the a11y tree) while closed */}
      <div
        ref={drawerRef}
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label={t('menu')}
        inert={!mobileMenuOpen}
        className={`fixed top-0 right-0 h-full w-[280px] sm:w-[320px] bg-zinc-900 border-l border-zinc-800 z-50 transform transition-transform duration-300 ease-in-out md:hidden ${
          mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <MobileMenu
          user={user}
          loading={loading}
          displayName={displayName}
          avatarUrl={avatarUrl}
          handleLogout={handleLogout}
          setMobileMenuOpen={setMobileMenuOpen}
          t={t}
        />
      </div>
    </>
  );
}

/**
 * Desktop dropdown menu component
 */
interface DesktopDropdownProps {
  user: AppUser;
  displayName: string;
  handleLogout: () => void;
  setDropdownOpen: (open: boolean) => void;
  t: ReturnType<typeof useTranslations<'nav'>>;
}

function DesktopDropdown({
  user,
  displayName,
  handleLogout,
  setDropdownOpen,
  t,
}: DesktopDropdownProps) {
  return (
    <nav
      role="menu"
      aria-label={t('userNavigation')}
      className="absolute right-0 mt-2 w-56 bg-zinc-800 border border-zinc-700 rounded-xl shadow-lg overflow-hidden"
    >
      <div className="p-3 border-b border-zinc-700">
        <p className="text-sm font-medium text-zinc-200 truncate">
          {displayName}
        </p>
        <p className="text-xs text-zinc-500 truncate">{user.email}</p>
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
  user: AppUser | null;
  loading: boolean;
  displayName: string;
  avatarUrl: string | undefined;
  handleLogout: () => void;
  setMobileMenuOpen: (open: boolean) => void;
  t: ReturnType<typeof useTranslations<'nav'>>;
}

function MobileMenu({
  user,
  loading,
  displayName,
  avatarUrl,
  handleLogout,
  setMobileMenuOpen,
  t,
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
          aria-label={t('closeMenu')}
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
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-zinc-200 truncate">{displayName}</p>
              <p className="text-xs text-zinc-500 truncate">{user.email}</p>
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
            href="/open-source"
            onClick={() => setMobileMenuOpen(false)}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              </svg>
            }
          >
            {t('openSource')}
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

'use client';

import { useState, useRef, useEffect } from 'react';
import { Link } from '@/i18n/routing';
import { useTranslations } from 'next-intl';

type BadgeType = 'SUPPORTER' | 'PRO' | 'VIP';

interface Tool {
  id: string;
  translationKey: string;
  href: string;
  icon: React.ReactNode;
  badge: BadgeType;
}

const badgeStyles: Record<BadgeType, string> = {
  SUPPORTER: 'from-cyan-600/20 to-blue-600/20 border-cyan-500/30 text-cyan-400',
  PRO: 'from-purple-600/20 to-pink-600/20 border-purple-500/30 text-purple-400',
  VIP: 'from-amber-600/20 to-orange-600/20 border-amber-500/30 text-amber-400',
};

const tools: Tool[] = [
  {
    id: 'thumbnail-previewer',
    translationKey: 'thumbnailPreviewer',
    href: '/tools/thumbnail-previewer',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
        />
      </svg>
    ),
    badge: 'SUPPORTER',
  },
  {
    id: 'trending-thumbnails',
    translationKey: 'trendingThumbnails',
    href: '/tools/trending-thumbnails',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
        />
      </svg>
    ),
    badge: 'SUPPORTER',
  },
  {
    id: 'title-generator',
    translationKey: 'titleGenerator',
    href: '/tools/title-generator',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
        />
      </svg>
    ),
    badge: 'SUPPORTER',
  },
  {
    id: 'tags-extractor',
    translationKey: 'tagsExtractor',
    href: '/tools/tags-extractor',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
        />
      </svg>
    ),
    badge: 'PRO',
  },
  {
    id: 'revenue-calculator',
    translationKey: 'revenueCalculator',
    href: '/tools/revenue-calculator',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
    badge: 'VIP',
  },
  {
    id: 'channel-compare',
    translationKey: 'channelCompare',
    href: '/compare',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
        />
      </svg>
    ),
    badge: 'SUPPORTER',
  },
];

export default function ToolsMegaMenu() {
  const t = useTranslations('tools');
  const tNav = useTranslations('nav');
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Detectar si es mobile
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Cerrar al hacer click fuera
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Manejadores para hover (desktop)
  const handleMouseEnter = () => {
    if (!isMobile) {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      setIsOpen(true);
    }
  };

  const handleMouseLeave = () => {
    if (!isMobile) {
      timeoutRef.current = setTimeout(() => setIsOpen(false), 150);
    }
  };

  // Manejador para click (mobile)
  const handleClick = () => {
    if (isMobile) {
      setIsOpen(!isOpen);
    }
  };

  return (
    <div
      ref={menuRef}
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Trigger Button */}
      <button
        onClick={handleClick}
        aria-expanded={isOpen}
        aria-haspopup="true"
        className="flex items-center gap-1.5 px-3 py-2 text-sm text-zinc-300 hover:text-cyan-400 transition-colors rounded-lg hover:bg-zinc-800/50"
      >
        {/* Icono de herramientas */}
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"
          />
        </svg>
        <span className="hidden sm:inline">{tNav('tools')}</span>
        {/* Chevron */}
        <svg
          className={`w-3.5 h-3.5 text-zinc-500 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Mega Menu Dropdown */}
      {isOpen && (
        <nav
          role="menu"
          aria-label="Tools navigation"
          className="absolute left-0 lg:left-0 mt-2 w-[320px] md:w-[360px] lg:w-[580px] bg-zinc-800 border border-zinc-700 rounded-xl shadow-xl shadow-black/20 overflow-hidden z-50 max-h-[80vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="px-4 py-3 border-b border-zinc-700 bg-zinc-800/50">
            <h3 className="text-sm font-semibold text-white">{t('title')}</h3>
            <p className="text-xs text-zinc-400 mt-0.5">{t('subtitle')}</p>
          </div>

          {/* Tools Grid */}
          <div className="p-3 grid grid-cols-1 lg:grid-cols-2 gap-2">
            {tools.map((tool) => (
              <Link
                key={tool.id}
                href={tool.href}
                onClick={() => setIsOpen(false)}
                role="menuitem"
                className="group flex items-start gap-3 p-3 rounded-lg hover:bg-zinc-700/50 transition-colors"
              >
                {/* Icon */}
                <div className="flex-shrink-0 p-2 bg-zinc-700/50 rounded-lg text-cyan-500 group-hover:bg-cyan-500/20 transition-colors">
                  {tool.icon}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-zinc-200 group-hover:text-cyan-400 transition-colors truncate">
                      {t(`${tool.translationKey}.title`)}
                    </span>
                    <span
                      className={`flex-shrink-0 px-1.5 py-0.5 text-[9px] font-bold rounded bg-gradient-to-r border ${badgeStyles[tool.badge]}`}
                    >
                      {tool.badge}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-0.5 line-clamp-2">
                    {t(`${tool.translationKey}.description`)}
                  </p>
                </div>
              </Link>
            ))}
          </div>

          {/* Footer - View All */}
          <div className="px-4 py-3 border-t border-zinc-700 bg-zinc-800/30">
            <Link
              href="/tools"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-center gap-2 text-sm text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              <span>{tNav('viewAllTools')}</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </Link>
          </div>
        </nav>
      )}
    </div>
  );
}

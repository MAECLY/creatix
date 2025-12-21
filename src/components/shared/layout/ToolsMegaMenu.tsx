'use client';

import { useState, useRef, useEffect } from 'react';
import { Link } from '@/i18n/routing';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';

type BadgeType = 'FREE' | 'SUPPORTER' | 'PRO' | 'VIP';
type Category = 'creation' | 'analytics';

interface Tool {
  id: string;
  translationKey: string;
  href: string;
  icon: React.ReactNode;
  badge: BadgeType;
}

const badgeStyles: Record<BadgeType, string> = {
  FREE: 'from-emerald-600/20 to-green-600/20 border-emerald-500/30 text-emerald-400',
  SUPPORTER: 'from-cyan-600/20 to-blue-600/20 border-cyan-500/30 text-cyan-400',
  PRO: 'from-purple-600/20 to-pink-600/20 border-purple-500/30 text-purple-400',
  VIP: 'from-amber-600/20 to-orange-600/20 border-amber-500/30 text-amber-400',
};

const categoryIcons: Record<Category, React.ReactNode> = {
  creation: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
    </svg>
  ),
  analytics: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  ),
};

const toolsByCategory: Record<Category, Tool[]> = {
  creation: [
    {
      id: 'thumbnail-previewer',
      translationKey: 'thumbnailPreviewer',
      href: '/tools/thumbnail-previewer',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
      badge: 'SUPPORTER',
    },
    {
      id: 'trending-thumbnails',
      translationKey: 'trendingThumbnails',
      href: '/tools/trending-thumbnails',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        </svg>
      ),
      badge: 'SUPPORTER',
    },
    {
      id: 'title-generator',
      translationKey: 'titleGenerator',
      href: '/tools/title-generator',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
      ),
      badge: 'SUPPORTER',
    },
    {
      id: 'tags-extractor',
      translationKey: 'tagsExtractor',
      href: '/tools/tags-extractor',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
        </svg>
      ),
      badge: 'PRO',
    },
    {
      id: 'description-analyzer',
      translationKey: 'descriptionAnalyzer',
      href: '/tools/description-analyzer',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      badge: 'FREE',
    },
  ],
  analytics: [
    {
      id: 'channel-analyzer',
      translationKey: 'channelAnalyzer',
      href: '/tools/channel-analyzer',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      badge: 'FREE',
    },
    {
      id: 'comments-analyzer',
      translationKey: 'commentsAnalyzer',
      href: '/tools/comments-analyzer',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
      ),
      badge: 'PRO',
    },
    {
      id: 'ads-analyzer',
      translationKey: 'adsAnalyzer',
      href: '/tools/ads-analyzer',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
        </svg>
      ),
      badge: 'PRO',
    },
    {
      id: 'revenue-calculator',
      translationKey: 'revenueCalculator',
      href: '/tools/revenue-calculator',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      badge: 'VIP',
    },
    {
      id: 'channel-compare',
      translationKey: 'channelCompare',
      href: '/compare',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      badge: 'SUPPORTER',
    },
  ],
};

// Animation variants - Apple-style expansion animation
const menuVariants = {
  hidden: {
    opacity: 0,
    height: 0,
    transition: {
      duration: 0.2,
      ease: [0.4, 0, 0.2, 1] as const,
    },
  },
  visible: {
    opacity: 1,
    height: 'auto',
    transition: {
      duration: 0.3,
      ease: [0.25, 0.1, 0.25, 1] as const, // Apple-like cubic-bezier
      staggerChildren: 0.03,
      delayChildren: 0.08,
    },
  },
  exit: {
    opacity: 0,
    height: 0,
    transition: {
      duration: 0.2,
      ease: [0.4, 0, 1, 1] as const,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 10,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.25,
      ease: [0.25, 0.1, 0.25, 1] as const,
    },
  },
};

// Export for use in Header.tsx mobile menu
export { toolsByCategory, badgeStyles, categoryIcons };
export type { Tool, Category, BadgeType };

export default function ToolsMegaMenu() {
  const t = useTranslations('tools');
  const tNav = useTranslations('nav');
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Detect mobile
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Close on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Hover handlers (desktop)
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

  // Click handler (mobile)
  const handleClick = () => {
    if (isMobile) {
      setIsOpen(!isOpen);
    }
  };

  const categories: Category[] = ['creation', 'analytics'];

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
        className="flex items-center gap-1.5 px-3 py-2 text-sm text-zinc-300 hover:text-cyan-400 transition-colors duration-200 rounded-lg hover:bg-zinc-800/50"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"
          />
        </svg>
        <span className="hidden sm:inline">{tNav('tools')}</span>
        <motion.svg
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
          className="w-3.5 h-3.5 text-zinc-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </motion.svg>
      </button>

      {/* Mega Menu Dropdown - Full Width with Apple-style animations */}
      <AnimatePresence>
        {isOpen && (
          <motion.nav
            role="menu"
            aria-label="Tools navigation"
            variants={menuVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed left-0 right-0 top-[52px] md:top-[64px]
                       backdrop-blur-md bg-zinc-900/95
                       border-b border-zinc-700/50
                       shadow-2xl shadow-black/40 overflow-hidden z-40"
          >
            {/* Categories Grid - Direct content for seamless transition */}
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-0 md:gap-8 p-6 md:p-8">
              {categories.map((category) => (
                <motion.div key={category} variants={itemVariants}>
                  {/* Category Header */}
                  <div className="flex items-center gap-2 mb-4 pb-3 border-b border-zinc-700/50">
                    <span className="text-cyan-500">{categoryIcons[category]}</span>
                    <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                      {t(`categories.${category}.title`)}
                    </h4>
                  </div>

                  {/* Tools Grid - 2 columns on desktop */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {toolsByCategory[category].map((tool) => (
                      <Link
                        key={tool.id}
                        href={tool.href}
                        onClick={() => setIsOpen(false)}
                        role="menuitem"
                        className="group flex items-center gap-3 p-3 rounded-xl
                                   transition-all duration-200 ease-out
                                   hover:bg-zinc-700/60 hover:scale-[1.02]
                                   active:scale-[0.98]"
                      >
                        {/* Icon */}
                        <div className="flex-shrink-0 p-2.5 bg-zinc-700/50 rounded-xl text-cyan-500
                                        transition-all duration-200
                                        group-hover:bg-cyan-500/20 group-hover:scale-110">
                          {tool.icon}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-zinc-200
                                           group-hover:text-cyan-400 transition-colors duration-200 truncate">
                              {t(`${tool.translationKey}.title`)}
                            </span>
                            <span
                              className={`flex-shrink-0 px-1.5 py-0.5 text-[9px] font-bold rounded
                                         bg-gradient-to-r border ${badgeStyles[tool.badge]}`}
                            >
                              {tool.badge}
                            </span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>

                  {/* Separator for mobile between categories */}
                  {category === 'creation' && (
                    <div className="md:hidden my-6 border-t border-zinc-700/50" />
                  )}
                </motion.div>
              ))}
            </div>

            {/* Footer - View All */}
            <motion.div
              variants={itemVariants}
              className="border-t border-zinc-700/50 bg-zinc-800/30"
            >
              <Link
                href="/tools"
                onClick={() => setIsOpen(false)}
                className="max-w-7xl mx-auto flex items-center justify-center gap-2 px-8 py-4 text-sm text-cyan-400
                           hover:text-cyan-300 transition-all duration-200
                           hover:gap-3"
              >
                <span>{tNav('viewAllTools')}</span>
                <svg className="w-4 h-4 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </motion.div>
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  );
}

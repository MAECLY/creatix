'use client';

import { Link } from '@/i18n/routing';
import { useTranslations, useLocale } from 'next-intl';
import { motion } from 'framer-motion';
import { useBreadcrumbs } from '@/hooks/useBreadcrumbs';
import { generateBreadcrumbJsonLd, baseUrl } from '@/lib/seo';

const containerVariants = {
  hidden: { opacity: 0, y: -10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: [0.25, 0.1, 0.25, 1] as const,
      staggerChildren: 0.05,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, x: -10 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.2,
      ease: [0.25, 0.1, 0.25, 1] as const,
    },
  },
};

// Home icon SVG
function HomeIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
      />
    </svg>
  );
}

// Chevron right icon SVG
function ChevronRightIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 5l7 7-7 7"
      />
    </svg>
  );
}

export default function Breadcrumbs() {
  const t = useTranslations('breadcrumbs');
  const tNav = useTranslations('nav');
  const locale = useLocale();
  const items = useBreadcrumbs();

  // Don't render if no breadcrumb items
  if (!items) {
    return null;
  }

  // Generate breadcrumb schema data
  const breadcrumbItems = [
    { name: t('home'), url: `${baseUrl}/${locale}` },
    ...items.map((item) => ({
      name: t(item.key),
      url: `${baseUrl}/${locale}${item.href}`,
    })),
  ];
  const breadcrumbJsonLd = generateBreadcrumbJsonLd(breadcrumbItems);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <motion.nav
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      aria-label={tNav('breadcrumb')}
      className="w-full bg-zinc-900/50"
    >
      <div className="max-w-7xl mx-auto px-4">
        <motion.ol
          className="flex items-center gap-1 py-3 text-sm overflow-x-auto scrollbar-hide"
          variants={containerVariants}
        >
          {/* Home link */}
          <motion.li variants={itemVariants} className="flex items-center shrink-0">
            <Link
              href="/"
              aria-label={t('home')}
              className="flex items-center gap-1.5 text-zinc-400 hover:text-cyan-400 transition-colors duration-200"
            >
              <HomeIcon className="w-4 h-4" />
              <span className="hidden sm:inline">{t('home')}</span>
            </Link>
          </motion.li>

          {/* Breadcrumb items */}
          {items.map((item) => (
            <motion.li
              key={item.href}
              variants={itemVariants}
              className="flex items-center shrink-0"
            >
              <ChevronRightIcon className="w-4 h-4 text-zinc-600 mx-1" />
              {item.isCurrentPage ? (
                <span
                  className="text-white font-medium truncate max-w-[200px] sm:max-w-none"
                  aria-current="page"
                >
                  {t(item.key)}
                </span>
              ) : (
                <Link
                  href={item.href}
                  className="text-zinc-400 hover:text-cyan-400 transition-colors duration-200 truncate max-w-[150px] sm:max-w-none"
                >
                  {t(item.key)}
                </Link>
              )}
            </motion.li>
          ))}
        </motion.ol>
      </div>
    </motion.nav>
    </>
  );
}

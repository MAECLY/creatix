'use client';

import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { Link } from '@/i18n/routing';
import { ArrowRight, Sparkles } from 'lucide-react';

type BadgeType = 'FREE' | 'SUPPORTER' | 'PRO' | 'VIP';

interface Tool {
  id: string;
  translationKey: string;
  href: string;
  icon: React.ReactNode;
  badge: BadgeType;
  gradient: string;
}

const badgeStyles: Record<BadgeType, string> = {
  FREE: 'from-emerald-600/30 to-green-600/30 border-emerald-500/40 text-emerald-400',
  SUPPORTER: 'from-cyan-600/30 to-blue-600/30 border-cyan-500/40 text-cyan-400',
  PRO: 'from-purple-600/30 to-pink-600/30 border-purple-500/40 text-purple-400',
  VIP: 'from-amber-600/30 to-orange-600/30 border-amber-500/40 text-amber-400',
};

const badgeLabels: Record<BadgeType, string> = {
  FREE: 'Free',
  SUPPORTER: '$3+',
  PRO: '$10+',
  VIP: '$25+',
};

const tools: Tool[] = [
  {
    id: 'channel-analyzer',
    translationKey: 'channelAnalyzer',
    href: '/tools/channel-analyzer',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
    badge: 'FREE',
    gradient: 'from-emerald-500/20 to-green-500/20',
  },
  {
    id: 'thumbnail-previewer',
    translationKey: 'thumbnailPreviewer',
    href: '/tools/thumbnail-previewer',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
    badge: 'SUPPORTER',
    gradient: 'from-cyan-500/20 to-blue-500/20',
  },
  {
    id: 'title-generator',
    translationKey: 'titleGenerator',
    href: '/tools/title-generator',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
      </svg>
    ),
    badge: 'SUPPORTER',
    gradient: 'from-cyan-500/20 to-blue-500/20',
  },
  {
    id: 'tags-extractor',
    translationKey: 'tagsExtractor',
    href: '/tools/tags-extractor',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
      </svg>
    ),
    badge: 'PRO',
    gradient: 'from-purple-500/20 to-pink-500/20',
  },
  {
    id: 'description-analyzer',
    translationKey: 'descriptionAnalyzer',
    href: '/tools/description-analyzer',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    badge: 'FREE',
    gradient: 'from-emerald-500/20 to-green-500/20',
  },
  {
    id: 'trending-thumbnails',
    translationKey: 'trendingThumbnails',
    href: '/tools/trending-thumbnails',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
      </svg>
    ),
    badge: 'SUPPORTER',
    gradient: 'from-cyan-500/20 to-blue-500/20',
  },
  {
    id: 'comments-analyzer',
    translationKey: 'commentsAnalyzer',
    href: '/tools/comments-analyzer',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
      </svg>
    ),
    badge: 'PRO',
    gradient: 'from-purple-500/20 to-pink-500/20',
  },
  {
    id: 'ads-analyzer',
    translationKey: 'adsAnalyzer',
    href: '/tools/ads-analyzer',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
      </svg>
    ),
    badge: 'PRO',
    gradient: 'from-purple-500/20 to-pink-500/20',
  },
  {
    id: 'revenue-calculator',
    translationKey: 'revenueCalculator',
    href: '/tools/revenue-calculator',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    badge: 'VIP',
    gradient: 'from-amber-500/20 to-orange-500/20',
  },
  {
    id: 'channel-compare',
    translationKey: 'channelCompare',
    href: '/compare',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
      </svg>
    ),
    badge: 'SUPPORTER',
    gradient: 'from-cyan-500/20 to-blue-500/20',
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] as const },
  },
};

export default function ToolsShowcase() {
  const t = useTranslations('tools');
  const tShowcase = useTranslations('toolsShowcase');

  return (
    <section className="py-16 md:py-20">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="text-center mb-12"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 mb-6 rounded-full bg-gradient-to-r from-cyan-500/10 to-purple-500/10 border border-cyan-500/20">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          <span className="text-sm font-medium bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            {tShowcase('badge')}
          </span>
        </div>
        <h2 className="text-3xl md:text-4xl font-bold text-zinc-100 mb-4">
          <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent">
            {tShowcase('title')}
          </span>
        </h2>
        <p className="text-lg text-zinc-400 max-w-2xl mx-auto">
          {tShowcase('subtitle')}
        </p>
      </motion.div>

      {/* Tools Grid */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4"
      >
        {tools.map((tool) => (
          <motion.div key={tool.id} variants={itemVariants}>
            <Link
              href={tool.href}
              className="group block h-full p-5 bg-zinc-800/50 rounded-2xl border border-zinc-700/50
                         transition-all duration-300 hover:border-cyan-500/30 hover:bg-zinc-800/80
                         hover:shadow-lg hover:shadow-cyan-500/5"
            >
              {/* Badge */}
              <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-xl bg-gradient-to-br ${tool.gradient}
                                 group-hover:scale-110 transition-transform duration-300`}>
                  <span className="text-cyan-400 group-hover:text-cyan-300 transition-colors">
                    {tool.icon}
                  </span>
                </div>
                <span className={`px-2 py-1 text-[10px] font-bold rounded-md
                                  bg-gradient-to-r border ${badgeStyles[tool.badge]}`}>
                  {badgeLabels[tool.badge]}
                </span>
              </div>

              {/* Content */}
              <h3 className="text-base font-semibold text-zinc-100 mb-2 group-hover:text-cyan-400 transition-colors">
                {t(`${tool.translationKey}.title`)}
              </h3>
              <p className="text-sm text-zinc-400 line-clamp-2 mb-4">
                {t(`${tool.translationKey}.description`)}
              </p>

              {/* CTA */}
              <div className="flex items-center gap-1 text-sm text-cyan-400 opacity-0 group-hover:opacity-100
                              transform translate-x-0 group-hover:translate-x-1 transition-all duration-300">
                <span>{tShowcase('tryNow')}</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </Link>
          </motion.div>
        ))}
      </motion.div>

      {/* View All CTA */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="text-center mt-10"
      >
        <Link
          href="/tools"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl
                     bg-gradient-to-r from-cyan-500/10 to-blue-500/10
                     border border-cyan-500/30 text-cyan-400
                     hover:from-cyan-500/20 hover:to-blue-500/20 hover:border-cyan-500/50
                     transition-all duration-300 group"
        >
          <span className="font-medium">{tShowcase('viewAll')}</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </motion.div>
    </section>
  );
}

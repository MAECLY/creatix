'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { ExternalLink, Check } from 'lucide-react';
import { type PremiumTier } from '@/lib/kofi';

interface PricingCTAProps {
  tier: PremiumTier;
  isCurrentPlan: boolean;
}

const tierStyles: Record<PremiumTier, { gradient: string; hoverGradient: string; shadow: string }> = {
  free: {
    gradient: 'from-zinc-600 to-zinc-700',
    hoverGradient: 'hover:from-zinc-500 hover:to-zinc-600',
    shadow: 'shadow-zinc-900/50',
  },
  supporter: {
    gradient: 'from-cyan-500 to-cyan-600',
    hoverGradient: 'hover:from-cyan-400 hover:to-cyan-500',
    shadow: 'shadow-cyan-900/30',
  },
  pro: {
    gradient: 'from-purple-500 to-purple-600',
    hoverGradient: 'hover:from-purple-400 hover:to-purple-500',
    shadow: 'shadow-purple-900/30',
  },
  vip: {
    gradient: 'from-amber-500 to-amber-600',
    hoverGradient: 'hover:from-amber-400 hover:to-amber-500',
    shadow: 'shadow-amber-900/30',
  },
};

// Direct product links for each tier
const tierLinks: Record<PremiumTier, string> = {
  free: '',
  supporter: 'https://ko-fi.com/s/edd2dcff31',
  pro: 'https://ko-fi.com/s/4ce823192b',
  vip: 'https://ko-fi.com/s/3aa26358fa',
};

export default function PricingCTA({ tier, isCurrentPlan }: PricingCTAProps) {
  const t = useTranslations('support');
  const style = tierStyles[tier];

  // Free tier - show basic features text
  if (tier === 'free') {
    return (
      <div className="mt-auto pt-4">
        <div className="py-3 text-center text-zinc-500 text-sm border border-zinc-700/50 rounded-xl bg-zinc-800/30">
          {t('features.basicFeatures')}
        </div>
      </div>
    );
  }

  // Current plan - show confirmation
  if (isCurrentPlan) {
    return (
      <div className="mt-auto pt-4">
        <div className="flex items-center justify-center gap-2 py-3 text-cyan-400 text-sm border border-cyan-500/30 rounded-xl bg-cyan-500/10">
          <Check className="w-4 h-4" />
          {t('currentPlan')}
        </div>
      </div>
    );
  }

  // CTA Button
  return (
    <div className="mt-auto pt-4">
      <motion.a
        href={tierLinks[tier]}
        target="_blank"
        rel="noopener noreferrer"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className={`
          relative block w-full py-3 text-center
          text-white font-semibold
          rounded-xl
          bg-gradient-to-r ${style.gradient} ${style.hoverGradient}
          shadow-lg ${style.shadow}
          transition-all duration-300
          overflow-hidden
          group
        `}
      >
        {/* Shimmer effect on hover */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity">
          <motion.div
            animate={{
              x: ['-100%', '200%'],
            }}
            transition={{
              repeat: Infinity,
              duration: 1.5,
              ease: 'linear',
            }}
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12"
          />
        </div>

        {/* Content */}
        <span className="relative flex items-center justify-center gap-2">
          {t('supportButton')}
          <ExternalLink className="w-4 h-4 opacity-70 group-hover:opacity-100 transition-opacity" />
        </span>
      </motion.a>
    </div>
  );
}

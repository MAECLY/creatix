'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Heart, CheckCircle, Star, Sparkles } from 'lucide-react';
import { type PremiumTier, TIER_CONFIG } from '@/lib/kofi';

interface PricingHeaderProps {
  tier: PremiumTier;
}

const tierStyles: Record<PremiumTier, { gradient: string; iconBg: string; textGradient: string }> = {
  free: {
    gradient: 'from-zinc-600 to-zinc-700',
    iconBg: 'bg-gradient-to-br from-zinc-500 to-zinc-600',
    textGradient: 'from-zinc-300 to-zinc-400',
  },
  supporter: {
    gradient: 'from-cyan-500 to-cyan-600',
    iconBg: 'bg-gradient-to-br from-cyan-400 to-cyan-600',
    textGradient: 'from-cyan-300 to-cyan-500',
  },
  pro: {
    gradient: 'from-purple-500 to-purple-600',
    iconBg: 'bg-gradient-to-br from-purple-400 to-purple-600',
    textGradient: 'from-purple-300 to-purple-500',
  },
  vip: {
    gradient: 'from-amber-500 to-amber-600',
    iconBg: 'bg-gradient-to-br from-amber-400 to-amber-600',
    textGradient: 'from-amber-300 to-amber-500',
  },
};

const tierIcons: Record<PremiumTier, React.ReactNode> = {
  free: <Sparkles className="w-6 h-6 text-white" />,
  supporter: <Heart className="w-6 h-6 text-white fill-white" />,
  pro: <CheckCircle className="w-6 h-6 text-white" />,
  vip: <Star className="w-6 h-6 text-white fill-white" />,
};

const iconHoverVariants = {
  rest: { rotate: 0, scale: 1 },
  hover: {
    rotate: [0, -10, 10, -5, 5, 0],
    scale: 1.1,
    transition: { duration: 0.5 },
  },
};

export default function PricingHeader({ tier }: PricingHeaderProps) {
  const t = useTranslations('support');
  const config = TIER_CONFIG[tier];
  const style = tierStyles[tier];

  return (
    <div className="text-center mb-5">
      {/* Tier Icon */}
      <motion.div
        initial="rest"
        whileHover="hover"
        className={`
          inline-flex items-center justify-center
          w-14 h-14 rounded-2xl
          ${style.iconBg}
          shadow-lg shadow-black/20
          mb-4
        `}
      >
        <motion.div variants={iconHoverVariants}>
          {tierIcons[tier]}
        </motion.div>
      </motion.div>

      {/* Tier Name */}
      <h3 className={`
        text-2xl font-bold capitalize
        bg-gradient-to-r ${style.textGradient} bg-clip-text text-transparent
      `}>
        {tier}
      </h3>

      {/* Price */}
      <div className="mt-3">
        {tier === 'free' ? (
          <p className="text-4xl font-bold text-white">
            {t('free')}
          </p>
        ) : (
          <>
            <div className="flex items-baseline justify-center gap-1">
              <span className="text-lg text-zinc-400">$</span>
              <span className="text-4xl font-bold text-white">
                {config.minAmount}
              </span>
              <span className="text-sm text-zinc-500 ml-1">USD</span>
            </div>
            <p className="text-sm text-zinc-500 mt-1">
              {t('duration', { days: config.durationDays })}
            </p>
          </>
        )}
      </div>
    </div>
  );
}

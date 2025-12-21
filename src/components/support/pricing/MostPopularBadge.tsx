'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Crown } from 'lucide-react';

interface MostPopularBadgeProps {
  visible: boolean;
}

export default function MostPopularBadge({ visible }: MostPopularBadgeProps) {
  const t = useTranslations('support');

  if (!visible) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className="absolute -top-3 left-1/2 -translate-x-1/2 z-20"
    >
      <motion.div
        animate={{
          y: [-2, 2, -2],
        }}
        transition={{
          repeat: Infinity,
          duration: 2,
          ease: 'easeInOut',
        }}
        className="relative"
      >
        {/* Badge container */}
        <div className="relative px-4 py-1.5 rounded-full bg-gradient-to-r from-purple-500 via-purple-600 to-purple-500 shadow-lg shadow-purple-500/30">
          {/* Shimmer effect overlay */}
          <div className="absolute inset-0 rounded-full overflow-hidden">
            <motion.div
              animate={{
                x: ['-100%', '200%'],
              }}
              transition={{
                repeat: Infinity,
                duration: 2,
                ease: 'linear',
                repeatDelay: 1,
              }}
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-12"
            />
          </div>

          {/* Content */}
          <div className="relative flex items-center gap-1.5">
            <Crown className="w-3.5 h-3.5 text-amber-300" />
            <span className="text-xs font-bold text-white tracking-wide">
              {t('mostPopular')}
            </span>
          </div>
        </div>

        {/* Glow effect */}
        <div className="absolute inset-0 rounded-full bg-purple-500/50 blur-md -z-10" />
      </motion.div>
    </motion.div>
  );
}

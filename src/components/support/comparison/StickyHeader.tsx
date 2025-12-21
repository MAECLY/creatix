'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Crown } from 'lucide-react';
import { type PremiumTier } from '@/lib/kofi';
import { tierStyles, tiers } from './types';

interface StickyHeaderProps {
  currentTier: PremiumTier;
  showProBadge?: boolean;
}

export default function StickyHeader({ currentTier, showProBadge = true }: StickyHeaderProps) {
  const t = useTranslations('support');

  return (
    <thead className="sticky top-0 z-10">
      <tr className="bg-zinc-900/80 backdrop-blur-xl border-b border-white/10">
        <th className="px-4 py-4 text-left text-sm font-medium text-zinc-400 w-1/3">
          {t('table.feature')}
        </th>
        {tiers.map((tier) => {
          const style = tierStyles[tier];
          const isCurrentTier = tier === currentTier;
          const isPro = tier === 'pro';

          return (
            <th
              key={tier}
              className={`
                px-4 py-4 text-center relative
                ${isCurrentTier ? 'ring-2 ring-cyan-500 ring-inset rounded-t-lg' : ''}
                ${isPro ? 'bg-purple-500/5' : ''}
              `}
            >
              {/* Pro badge */}
              {isPro && showProBadge && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute -top-3 left-1/2 -translate-x-1/2"
                >
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold text-white bg-gradient-to-r from-purple-500 to-purple-600 rounded-full shadow-lg shadow-purple-500/30">
                    <Crown className="w-3 h-3" />
                    {t('mostPopular')}
                  </span>
                </motion.div>
              )}

              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`
                  text-sm font-bold uppercase
                  bg-gradient-to-r ${style.gradient} bg-clip-text text-transparent
                `}
              >
                {tier}
              </motion.span>

              {isCurrentTier && (
                <div className="text-[10px] text-cyan-400 mt-1">
                  {t('currentPlan')}
                </div>
              )}
            </th>
          );
        })}
      </tr>
    </thead>
  );
}

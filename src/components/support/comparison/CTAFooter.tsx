'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { ExternalLink, Check } from 'lucide-react';
import { type PremiumTier, TIER_CONFIG } from '@/lib/kofi';
import { tierStyles, tiers } from './types';

interface CTAFooterProps {
  currentTier: PremiumTier;
}

export default function CTAFooter({ currentTier }: CTAFooterProps) {
  const t = useTranslations('support');

  return (
    <tfoot>
      {/* Price row */}
      <tr className="bg-zinc-900/60 backdrop-blur-sm border-t border-white/10">
        <td className="px-4 py-4 text-sm font-medium text-zinc-300">
          {t('table.price')}
        </td>
        {tiers.map((tier) => {
          const style = tierStyles[tier];
          const isPro = tier === 'pro';

          return (
            <td
              key={tier}
              className={`
                px-4 py-4 text-center
                ${tier === currentTier ? 'bg-cyan-500/10' : ''}
                ${isPro ? 'bg-purple-500/5' : ''}
              `}
            >
              <motion.span
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                className={`text-xl font-bold ${style.text}`}
              >
                {tier === 'free' ? t('free') : `$${TIER_CONFIG[tier].minAmount}`}
              </motion.span>
              {tier !== 'free' && (
                <span className="block text-xs text-zinc-500 mt-1">
                  {t('duration', { days: TIER_CONFIG[tier].durationDays })}
                </span>
              )}
            </td>
          );
        })}
      </tr>

      {/* CTA buttons row */}
      <tr className="bg-zinc-900/40">
        <td className="px-4 py-4 rounded-bl-2xl" />
        {tiers.map((tier, index) => {
          const style = tierStyles[tier];
          const isCurrentTier = tier === currentTier;
          const isPro = tier === 'pro';
          const isLast = index === tiers.length - 1;

          return (
            <td
              key={tier}
              className={`
                px-4 py-4 text-center
                ${isPro ? 'bg-purple-500/5' : ''}
                ${isLast ? 'rounded-br-2xl' : ''}
              `}
            >
              {tier === 'free' ? (
                <span className="text-xs text-zinc-500">
                  {t('features.basicFeatures')}
                </span>
              ) : isCurrentTier ? (
                <div className="inline-flex items-center gap-1 px-3 py-2 text-xs text-cyan-400 border border-cyan-500/30 rounded-lg bg-cyan-500/10">
                  <Check className="w-3 h-3" />
                  {t('currentPlan')}
                </div>
              ) : (
                <motion.a
                  href="https://ko-fi.com/migelangelec"
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`
                    inline-flex items-center gap-1.5 px-4 py-2
                    text-xs font-semibold text-white
                    bg-gradient-to-r ${style.gradient}
                    rounded-lg shadow-lg ${style.glow}
                    hover:opacity-90 transition-opacity
                  `}
                >
                  {t('selectPlan')}
                  <ExternalLink className="w-3 h-3" />
                </motion.a>
              )}
            </td>
          );
        })}
      </tr>
    </tfoot>
  );
}

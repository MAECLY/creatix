'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { ArrowRight, ChevronDown, Check, X } from 'lucide-react';
import { type PremiumTier, TIER_CONFIG } from '@/lib/kofi';

interface CompareButtonProps {
  tier: PremiumTier;
}

const tierOrder: PremiumTier[] = ['free', 'supporter', 'pro', 'vip'];

// Features that differ between tiers
const comparisonFeatures = [
  { key: 'analysisPerDay', getValue: (t: PremiumTier) => TIER_CONFIG[t].features.analysisPerDay },
  { key: 'maxChannelsToCompare', getValue: (t: PremiumTier) => TIER_CONFIG[t].features.maxChannelsToCompare },
  { key: 'canExportCsv', getValue: (t: PremiumTier) => TIER_CONFIG[t].features.canExportCsv },
  { key: 'canExportPdf', getValue: (t: PremiumTier) => TIER_CONFIG[t].features.canExportPdf },
  { key: 'noAds', getValue: (t: PremiumTier) => TIER_CONFIG[t].features.noAds },
  { key: 'thumbnailPreviewer', getValue: (t: PremiumTier) => TIER_CONFIG[t].features.thumbnailPreviewer },
  { key: 'commentsAnalyzerBasic', getValue: (t: PremiumTier) => TIER_CONFIG[t].features.commentsAnalyzerBasic },
  { key: 'monetizationInsights', getValue: (t: PremiumTier) => TIER_CONFIG[t].features.monetizationInsights },
];

const tierColors: Record<PremiumTier, string> = {
  free: 'text-zinc-400',
  supporter: 'text-cyan-400',
  pro: 'text-purple-400',
  vip: 'text-amber-400',
};

export default function CompareButton({ tier }: CompareButtonProps) {
  const t = useTranslations('support');
  const [isOpen, setIsOpen] = useState(false);

  // Get previous tier
  const currentIndex = tierOrder.indexOf(tier);
  const previousTier = currentIndex > 0 ? tierOrder[currentIndex - 1] : null;

  // Don't show for free tier
  if (!previousTier) return null;

  // Get features that are new in this tier
  const newFeatures = comparisonFeatures.filter((feature) => {
    const prevValue = feature.getValue(previousTier);
    const currValue = feature.getValue(tier);
    return prevValue !== currValue && currValue;
  });

  return (
    <div className="relative mb-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="
          w-full flex items-center justify-between
          px-3 py-2 rounded-lg
          bg-zinc-800/50 hover:bg-zinc-800/80
          border border-zinc-700/50
          text-xs text-zinc-400 hover:text-zinc-300
          transition-colors
        "
      >
        <span className="flex items-center gap-2">
          <ArrowRight className="w-3 h-3" />
          {t('quickCompare')}
        </span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown className="w-3 h-3" />
        </motion.div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="mt-2 p-3 rounded-lg bg-zinc-800/80 border border-zinc-700/50">
              {/* Header */}
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-zinc-700/50">
                <span className={`text-xs font-medium ${tierColors[previousTier]} capitalize`}>
                  {previousTier}
                </span>
                <ArrowRight className="w-3 h-3 text-zinc-600" />
                <span className={`text-xs font-medium ${tierColors[tier]} capitalize`}>
                  {tier}
                </span>
              </div>

              {/* New features in this tier */}
              <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-2">
                {t('newInThisTier', { tier })}
              </p>

              <div className="space-y-1.5">
                {newFeatures.slice(0, 5).map((feature) => {
                  const prevValue = feature.getValue(previousTier);
                  const currValue = feature.getValue(tier);

                  return (
                    <div key={feature.key} className="flex items-center justify-between text-xs">
                      <span className="text-zinc-400">
                        {t(`compareFeatures.${feature.key}`)}
                      </span>
                      <div className="flex items-center gap-3">
                        {/* Previous tier value */}
                        <span className="text-zinc-600 w-12 text-right">
                          {typeof prevValue === 'boolean' ? (
                            prevValue ? <Check className="w-3 h-3 inline" /> : <X className="w-3 h-3 inline" />
                          ) : prevValue === -1 ? (
                            '∞'
                          ) : (
                            prevValue
                          )}
                        </span>
                        <ArrowRight className="w-3 h-3 text-green-500" />
                        {/* Current tier value */}
                        <span className={`${tierColors[tier]} w-12 font-medium`}>
                          {typeof currValue === 'boolean' ? (
                            currValue ? <Check className="w-3 h-3 inline" /> : <X className="w-3 h-3 inline" />
                          ) : currValue === -1 ? (
                            '∞'
                          ) : (
                            currValue
                          )}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

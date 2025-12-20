'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { type PremiumTier, TIER_CONFIG } from '@/lib/kofi';
import { motion, AnimatePresence } from 'framer-motion';

interface TierUpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTier: PremiumTier;
  requiredTier: PremiumTier;
  featureName: string;
  featureDescription?: string;
}

const TIER_COLORS = {
  supporter: {
    gradient: 'from-cyan-500 to-cyan-600',
    bg: 'bg-cyan-500/20',
    text: 'text-cyan-400',
    border: 'border-cyan-500/30',
  },
  pro: {
    gradient: 'from-purple-500 to-blue-600',
    bg: 'bg-purple-500/20',
    text: 'text-purple-400',
    border: 'border-purple-500/30',
  },
  vip: {
    gradient: 'from-amber-500 to-orange-600',
    bg: 'bg-amber-500/20',
    text: 'text-amber-400',
    border: 'border-amber-500/30',
  },
};

const TIER_PRICES = {
  supporter: '$3',
  pro: '$10',
  vip: '$25',
};

export default function TierUpgradeModal({
  isOpen,
  onClose,
  currentTier,
  requiredTier,
  featureName,
  featureDescription,
}: TierUpgradeModalProps) {
  const t = useTranslations('tierUpgrade');

  if (!isOpen) return null;

  const colors = TIER_COLORS[requiredTier as keyof typeof TIER_COLORS] || TIER_COLORS.pro;
  const price = TIER_PRICES[requiredTier as keyof typeof TIER_PRICES] || '$10';
  const tierLabel = requiredTier.charAt(0).toUpperCase() + requiredTier.slice(1);
  const currentTierLabel = currentTier.charAt(0).toUpperCase() + currentTier.slice(1);

  // Get benefits for the required tier
  const benefits = getBenefitsForTier(requiredTier, t);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
          className="relative bg-zinc-900 border border-zinc-700 rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-300 transition-colors"
            aria-label="Close"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>

          {/* Lock Icon */}
          <div className="flex justify-center mb-6">
            <div className={`w-20 h-20 rounded-full bg-gradient-to-r ${colors.gradient} flex items-center justify-center`}>
              <svg
                className="w-10 h-10 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
            </div>
          </div>

          {/* Title */}
          <h2 className="text-2xl font-bold text-center text-zinc-100 mb-2">
            {t('modalTitle', { featureName })}
          </h2>

          {/* Subtitle */}
          <p className="text-center text-zinc-400 mb-4">
            {t('requiresTier', { tier: tierLabel })}
          </p>

          {/* Feature Description */}
          {featureDescription && (
            <div className={`${colors.bg} border ${colors.border} rounded-xl p-4 mb-4`}>
              <p className={`${colors.text} text-sm text-center`}>
                {featureDescription}
              </p>
            </div>
          )}

          {/* Tier Comparison */}
          <div className="flex justify-center gap-4 mb-6">
            <div className="text-center">
              <p className="text-xs text-zinc-500 mb-1">{t('currentTier')}</p>
              <span className="px-3 py-1 bg-zinc-800 text-zinc-400 text-sm font-medium rounded-full">
                {currentTier === 'free' ? 'Free' : currentTierLabel}
              </span>
            </div>
            <div className="flex items-center">
              <svg className="w-5 h-5 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </div>
            <div className="text-center">
              <p className="text-xs text-zinc-500 mb-1">{t('requiredTier')}</p>
              <span className={`px-3 py-1 bg-gradient-to-r ${colors.gradient} text-white text-sm font-medium rounded-full`}>
                {tierLabel} ({price})
              </span>
            </div>
          </div>

          {/* Benefits */}
          <div className="mb-6">
            <p className="text-sm text-zinc-400 mb-3 text-center">
              {t('benefits', { tier: tierLabel })}
            </p>
            <div className="space-y-2">
              {benefits.map((benefit, index) => (
                <div key={index} className="flex items-center gap-2">
                  <svg
                    className={`w-4 h-4 ${colors.text} flex-shrink-0`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  <span className="text-sm text-zinc-300">{benefit}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Buttons */}
          <div className="space-y-3">
            <a
              href="https://ko-fi.com/migelangelec"
              target="_blank"
              rel="noopener noreferrer"
              className={`w-full py-3 bg-gradient-to-r ${colors.gradient} hover:opacity-90 text-white font-semibold rounded-xl transition-all hover:scale-[1.02] hover:shadow-lg flex items-center justify-center gap-2`}
            >
              <svg
                className="w-5 h-5"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
              {t('upgradeTo', { tier: tierLabel })} ({price})
            </a>

            <Link
              href="/support"
              className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium rounded-xl transition-colors border border-zinc-700 flex items-center justify-center"
              onClick={onClose}
            >
              {t('viewPlans')}
            </Link>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

function getBenefitsForTier(tier: PremiumTier, t: ReturnType<typeof useTranslations>): string[] {
  const tierConfig = TIER_CONFIG[tier];
  const benefits: string[] = [];

  // Add key benefits based on tier features
  if (tier === 'pro' || tier === 'vip') {
    if (tierConfig.features.analysisPerDay === -1) {
      benefits.push(t('tierBenefits.pro.1')); // Unlimited analyses
    }
    if (tierConfig.features.tagAnalysis) {
      benefits.push(t('tierBenefits.pro.2')); // Tags Extractor
    }
    if (tierConfig.features.adsAnalyzer) {
      benefits.push(t('tierBenefits.pro.3')); // Ads Analyzer
    }
    if (tierConfig.features.canExportCsv) {
      benefits.push(t('tierBenefits.pro.4')); // CSV Export
    }
    if (tierConfig.features.noAds) {
      benefits.push(t('tierBenefits.pro.5')); // No ads
    }
  }

  if (tier === 'vip') {
    benefits.push(t('tierBenefits.vip.2')); // Revenue Calculator
    if (tierConfig.features.canExportPdf) {
      benefits.push(t('tierBenefits.vip.3')); // PDF Export
    }
  }

  if (tier === 'supporter') {
    benefits.push(t('tierBenefits.supporter.1')); // Compare channels
    benefits.push(t('tierBenefits.supporter.2')); // More analyses
    benefits.push(t('tierBenefits.supporter.3')); // Thumbnail Previewer
    benefits.push(t('tierBenefits.supporter.4')); // Title Generator
  }

  return benefits.slice(0, 5); // Max 5 benefits
}

// Export a badge component for tier indication
export function TierBadge({
  tier,
  locked = false,
  size = 'sm',
}: {
  tier: PremiumTier;
  locked?: boolean;
  size?: 'xs' | 'sm';
}) {
  if (tier === 'free') return null;

  const colors = TIER_COLORS[tier as keyof typeof TIER_COLORS];
  if (!colors) return null;

  const sizeClasses = {
    xs: 'px-1.5 py-0.5 text-[10px]',
    sm: 'px-2 py-0.5 text-xs',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 ${sizeClasses[size]} ${
        locked
          ? `${colors.bg} ${colors.text} border ${colors.border}`
          : `bg-gradient-to-r ${colors.gradient} text-white`
      } font-medium rounded`}
    >
      {locked && (
        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
          />
        </svg>
      )}
      {tier.toUpperCase()}
    </span>
  );
}

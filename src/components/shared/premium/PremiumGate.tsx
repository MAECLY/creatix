'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { usePremium, type PremiumTier, type PremiumFeatures } from '@/contexts/PremiumContext';
import { TIER_CONFIG } from '@/lib/kofi';

interface PremiumGateProps {
  children: React.ReactNode;
  feature?: keyof PremiumFeatures;
  requiredTier?: PremiumTier;
  minChannels?: number; // For comparison feature
  fallback?: React.ReactNode;
  showUpgrade?: boolean;
}

export default function PremiumGate({
  children,
  feature,
  requiredTier,
  minChannels,
  fallback,
  showUpgrade = true,
}: PremiumGateProps) {
  const { loading, tier, canUseFeature, canCompareChannels } = usePremium();
  const _t = useTranslations('premium');

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-cyan-500 border-t-transparent" />
      </div>
    );
  }

  // Check feature access
  let hasAccess = true;

  if (feature) {
    hasAccess = canUseFeature(feature);
  }

  if (requiredTier) {
    const tierRank = { free: 0, supporter: 1, pro: 2, vip: 3 };
    hasAccess = tierRank[tier] >= tierRank[requiredTier];
  }

  if (minChannels) {
    hasAccess = canCompareChannels(minChannels);
  }

  if (hasAccess) {
    return <>{children}</>;
  }

  // Show fallback or upgrade prompt
  if (fallback) {
    return <>{fallback}</>;
  }

  if (!showUpgrade) {
    return null;
  }

  return <UpgradePrompt feature={feature} requiredTier={requiredTier} minChannels={minChannels} />;
}

interface UpgradePromptProps {
  feature?: keyof PremiumFeatures;
  requiredTier?: PremiumTier;
  minChannels?: number;
}

function UpgradePrompt({ feature, requiredTier, minChannels }: UpgradePromptProps) {
  const t = useTranslations('premium');

  // Determine which tier is needed
  let neededTier: PremiumTier = 'supporter';

  if (requiredTier) {
    neededTier = requiredTier;
  } else if (feature) {
    // Find minimum tier that has this feature
    for (const [tier, config] of Object.entries(TIER_CONFIG)) {
      const value = config.features[feature];
      if (typeof value === 'boolean' && value) {
        neededTier = tier as PremiumTier;
        break;
      }
      if (typeof value === 'number' && value > 0) {
        neededTier = tier as PremiumTier;
        break;
      }
    }
  } else if (minChannels) {
    if (minChannels <= 2) neededTier = 'supporter';
    else neededTier = 'pro';
  }

  const tierInfo = {
    supporter: { price: '$3', color: 'cyan' },
    pro: { price: '$10', color: 'blue' },
    vip: { price: '$25', color: 'purple' },
  };

  const info = tierInfo[neededTier as keyof typeof tierInfo] || tierInfo.supporter;

  return (
    <div className="flex flex-col items-center justify-center p-8 text-center">
      <div className="w-16 h-16 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center mb-4">
        <svg
          className="w-8 h-8 text-white"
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

      <h3 className="text-xl font-semibold text-zinc-100 mb-2">
        {t('featureLocked')}
      </h3>

      <p className="text-zinc-400 mb-6 max-w-md">
        {t('upgradeMessage', { tier: neededTier.charAt(0).toUpperCase() + neededTier.slice(1) })}
      </p>

      <div className="flex flex-col sm:flex-row gap-4">
        <a
          href="https://ko-fi.com/migelangelec"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-medium rounded-xl transition-all"
        >
          <svg
            className="w-5 h-5"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
          {t('supportButton')} ({info.price}+)
        </a>

        <Link
          href="/about#support"
          className="inline-flex items-center gap-2 px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium rounded-xl transition-colors"
        >
          {t('learnMore')}
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-2xl">
        <TierCard
          name="Supporter"
          price="$3"
          features={[
            t('tierFeature1'),
            t('tierFeature2'),
          ]}
          highlight={neededTier === 'supporter'}
        />
        <TierCard
          name="Pro"
          price="$10"
          features={[
            t('tierFeature3'),
            t('tierFeature4'),
            t('tierFeature5'),
          ]}
          highlight={neededTier === 'pro'}
        />
        <TierCard
          name="VIP"
          price="$25"
          features={[
            t('tierFeature6'),
            t('tierFeature7'),
            t('tierFeature8'),
          ]}
          highlight={neededTier === 'vip'}
        />
      </div>
    </div>
  );
}

interface TierCardProps {
  name: string;
  price: string;
  features: string[];
  highlight?: boolean;
}

function TierCard({ name, price, features, highlight }: TierCardProps) {
  return (
    <div
      className={`p-4 rounded-xl border ${
        highlight
          ? 'border-cyan-500 bg-cyan-500/10'
          : 'border-zinc-700 bg-zinc-800/50'
      }`}
    >
      <h4 className="font-semibold text-zinc-100">{name}</h4>
      <p className="text-2xl font-bold text-cyan-400 mb-3">{price}</p>
      <ul className="space-y-1">
        {features.map((feature, i) => (
          <li key={i} className="text-sm text-zinc-400 flex items-center gap-1">
            <svg
              className="w-4 h-4 text-green-500 flex-shrink-0"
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
            {feature}
          </li>
        ))}
      </ul>
    </div>
  );
}

// Premium badge component for Header
interface PremiumBadgeProps {
  tier: PremiumTier;
  size?: 'sm' | 'md';
  isTrial?: boolean;
}

export function PremiumBadge({ tier, size = 'sm', isTrial = false }: PremiumBadgeProps) {
  if (tier === 'free') return null;

  const colors = {
    supporter: 'from-cyan-500 to-cyan-600',
    pro: 'from-blue-500 to-blue-600',
    vip: 'from-purple-500 to-pink-500',
  };

  // Trial uses a distinct color scheme
  const trialColors = 'from-amber-500 to-orange-500';

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
  };

  const badgeColors = isTrial ? trialColors : colors[tier];
  const badgeText = isTrial ? 'TRIAL' : tier.toUpperCase();

  return (
    <span
      className={`inline-flex items-center gap-1 ${sizeClasses[size]} bg-gradient-to-r ${badgeColors} text-white font-medium rounded-full`}
    >
      {isTrial && (
        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )}
      {tier === 'vip' && !isTrial && (
        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      )}
      {badgeText}
    </span>
  );
}

// Analysis limit indicator
export function AnalysisLimitIndicator() {
  const { remaining, limit, loading, isPremium: _isPremium } = useAnalysisLimit();
  const t = useTranslations('premium');

  if (loading) return null;

  // Unlimited
  if (remaining === -1) {
    return (
      <span className="text-xs text-green-400 flex items-center gap-1">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
        {t('unlimited')}
      </span>
    );
  }

  // Handle null remaining
  if (remaining === null) return null;

  const percentage = (remaining / limit) * 100;
  const color =
    percentage > 50 ? 'bg-green-500' : percentage > 20 ? 'bg-yellow-500' : 'bg-red-500';

  return (
    <div className="flex items-center gap-2">
      <div className="w-20 h-1.5 bg-zinc-700 rounded-full overflow-hidden">
        <div
          className={`h-full ${color} transition-all`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className="text-xs text-zinc-400">
        {remaining}/{limit} {t('analysisRemaining')}
      </span>
    </div>
  );
}

// Import the hook for the indicator
import { useAnalysisLimit } from '@/contexts/PremiumContext';

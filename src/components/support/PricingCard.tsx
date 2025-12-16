'use client';

import { useTranslations } from 'next-intl';
import { type PremiumTier, TIER_CONFIG } from '@/lib/kofi';

interface PricingCardProps {
  tier: PremiumTier;
  isCurrentPlan: boolean;
  isHighlighted?: boolean;
  isAnimatedHighlight?: boolean;
}

export default function PricingCard({
  tier,
  isCurrentPlan,
  isHighlighted = false,
  isAnimatedHighlight = false,
}: PricingCardProps) {
  const t = useTranslations('support');
  const config = TIER_CONFIG[tier];
  const features = config.features;

  const tierStyles = {
    free: {
      gradient: 'from-zinc-600 to-zinc-700',
      border: 'border-zinc-700',
      badge: 'bg-zinc-600',
    },
    supporter: {
      gradient: 'from-cyan-500 to-cyan-600',
      border: 'border-cyan-500/50',
      badge: 'bg-gradient-to-r from-cyan-400 to-cyan-500',
    },
    pro: {
      gradient: 'from-blue-500 to-blue-600',
      border: 'border-blue-500/50',
      badge: 'bg-gradient-to-r from-blue-400 to-blue-600',
    },
    vip: {
      gradient: 'from-purple-500 to-pink-500',
      border: 'border-purple-500/50',
      badge: 'bg-gradient-to-r from-purple-400 to-pink-500',
    },
  };

  const style = tierStyles[tier];

  // Build simplified features list (6-8 key features)
  const featuresList = [
    {
      text: features.analysisPerDay === -1
        ? t('features.analysisUnlimited')
        : t('features.analysisPerDay', { count: features.analysisPerDay }),
      included: true,
    },
    {
      text: features.maxChannelsToCompare > 0
        ? t('features.compareChannels', { count: features.maxChannelsToCompare })
        : t('features.noCompare'),
      included: features.maxChannelsToCompare > 0,
    },
    {
      text: t('features.shortsBreakdown'),
      included: features.shortsBreakdown,
    },
    {
      text: t('features.engagementScore'),
      included: features.engagementScore,
    },
    {
      text: features.noAds ? t('features.noAds') : t('features.withAds'),
      included: features.noAds,
    },
    {
      text: t('features.exportCsv'),
      included: features.canExportCsv,
    },
  ];

  // Get tools highlight info based on tier
  const getToolsInfo = () => {
    if (tier === 'vip') {
      return {
        title: t('toolsHighlight.revenueCalculator'),
        description: t('toolsHighlight.revenueCalculatorDesc'),
        gradient: 'from-purple-500/10 to-pink-500/10',
        border: 'border-purple-500/20',
        iconColor: 'text-purple-400',
        icon: (
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
        ),
      };
    }
    if (tier === 'pro') {
      return {
        title: t('toolsHighlight.tagsExtractor'),
        description: t('toolsHighlight.tagsExtractorDesc'),
        gradient: 'from-blue-500/10 to-blue-600/10',
        border: 'border-blue-500/20',
        iconColor: 'text-blue-400',
        icon: (
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
        ),
      };
    }
    if (tier === 'supporter') {
      return {
        title: t('toolsHighlight.creatorTools'),
        description: t('toolsHighlight.creatorToolsDesc'),
        gradient: 'from-cyan-500/10 to-blue-500/10',
        border: 'border-cyan-500/20',
        iconColor: 'text-cyan-400',
        icon: (
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        ),
      };
    }
    return null;
  };

  const toolsInfo = getToolsInfo();

  return (
    <div
      id={`pricing-tier-${tier}`}
      className={`relative flex flex-col rounded-2xl border-2 ${
        isHighlighted || isAnimatedHighlight
          ? `${style.border} bg-zinc-800/80 scale-105 shadow-xl shadow-blue-500/10`
          : 'border-zinc-700/50 bg-zinc-800/50'
      } ${isCurrentPlan ? 'ring-2 ring-cyan-500 ring-offset-2 ring-offset-zinc-900' : ''} ${
        isAnimatedHighlight ? 'animate-pulse-highlight ring-2 ring-cyan-400 ring-offset-2 ring-offset-zinc-900' : ''
      } p-6 transition-all hover:scale-[1.02]`}
    >
      {/* Highlighted badge */}
      {isHighlighted && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <span className="px-3 py-1 text-xs font-semibold text-white bg-gradient-to-r from-blue-500 to-blue-600 rounded-full">
            {t('recommended')}
          </span>
        </div>
      )}

      {/* Current plan badge */}
      {isCurrentPlan && (
        <div className="absolute -top-3 right-4">
          <span className="px-3 py-1 text-xs font-semibold text-white bg-cyan-500 rounded-full">
            {t('currentPlan')}
          </span>
        </div>
      )}

      {/* Header */}
      <div className="text-center mb-6">
        <div
          className={`inline-flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-r ${style.gradient} mb-4`}
        >
          {tier === 'free' && (
            <span className="text-lg font-bold text-white">F</span>
          )}
          {tier === 'supporter' && (
            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          )}
          {tier === 'pro' && (
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
          {tier === 'vip' && (
            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
          )}
        </div>

        <h3 className="text-xl font-bold text-zinc-100 capitalize">{tier}</h3>

        <div className="mt-2">
          {tier === 'free' ? (
            <p className="text-3xl font-bold text-zinc-100">{t('free')}</p>
          ) : (
            <>
              <p className="text-3xl font-bold text-zinc-100">
                ${config.minAmount}
                <span className="text-sm font-normal text-zinc-400 ml-1">USD</span>
              </p>
              <p className="text-sm text-zinc-400 mt-1">
                {t('duration', { days: config.durationDays })}
              </p>
            </>
          )}
        </div>
      </div>

      {/* Tools Highlight */}
      {toolsInfo ? (
        <div className={`mb-4 p-3 rounded-xl bg-gradient-to-r ${toolsInfo.gradient} border ${toolsInfo.border}`}>
          <div className="flex items-center gap-2 mb-1">
            <svg className={`w-5 h-5 ${toolsInfo.iconColor}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {toolsInfo.icon}
            </svg>
            <span className={`text-sm font-semibold ${toolsInfo.iconColor}`}>{toolsInfo.title}</span>
          </div>
          <p className="text-xs text-zinc-400">{toolsInfo.description}</p>
        </div>
      ) : (
        <div className="mb-4 p-3 rounded-xl bg-zinc-800/50 border border-zinc-700/30">
          <div className="flex items-center gap-2 mb-1">
            <svg className="w-5 h-5 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            </svg>
            <span className="text-sm font-medium text-zinc-500">{t('toolsHighlight.noTools')}</span>
          </div>
          <p className="text-xs text-zinc-600">{t('toolsHighlight.upgradeForTools')}</p>
        </div>
      )}

      {/* Features */}
      <ul className="space-y-2 flex-1 mb-6">
        {featuresList.map((feature, index) => (
          <li key={index} className="flex items-center gap-2">
            {feature.included ? (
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
            ) : (
              <svg
                className="w-4 h-4 text-zinc-600 flex-shrink-0"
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
            )}
            <span
              className={`text-sm ${
                feature.included ? 'text-zinc-300' : 'text-zinc-500'
              }`}
            >
              {feature.text}
            </span>
          </li>
        ))}
      </ul>

      {/* CTA Button */}
      {tier === 'free' ? (
        <div className="py-3 text-center text-zinc-500 text-sm border border-zinc-700 rounded-xl">
          {t('features.basicFeatures')}
        </div>
      ) : isCurrentPlan ? (
        <div className="py-3 text-center text-cyan-400 text-sm border border-cyan-500/50 rounded-xl bg-cyan-500/10">
          {t('currentPlan')}
        </div>
      ) : (
        <a
          href="https://ko-fi.com/migelangelec"
          target="_blank"
          rel="noopener noreferrer"
          className={`block py-3 text-center text-white font-semibold rounded-xl bg-gradient-to-r ${style.gradient} hover:opacity-90 transition-opacity`}
        >
          {t('supportButton')}
        </a>
      )}
    </div>
  );
}

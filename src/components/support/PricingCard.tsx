'use client';

import { useTranslations } from 'next-intl';
import { type PremiumTier, TIER_CONFIG } from '@/lib/kofi';

interface PricingCardProps {
  tier: PremiumTier;
  isCurrentPlan: boolean;
  isHighlighted?: boolean;
}

export default function PricingCard({
  tier,
  isCurrentPlan,
  isHighlighted = false,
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

  // Build features list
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
    // Phase 1: Supporter features
    {
      text: t('features.shortsBreakdown'),
      included: features.shortsBreakdown,
      highlight: tier === 'supporter',
    },
    {
      text: t('features.uploadSchedule'),
      included: features.uploadScheduleAnalysis,
      highlight: tier === 'supporter',
    },
    {
      text: t('features.engagementScore'),
      included: features.engagementScore,
      highlight: tier === 'supporter',
    },
    // Phase 2: Pro features
    {
      text: t('features.titleAnalysis'),
      included: features.titleAnalysis,
      highlight: tier === 'pro',
    },
    {
      text: t('features.tagAnalysis'),
      included: features.tagAnalysis,
      highlight: tier === 'pro',
    },
    {
      text: t('features.viralDetection'),
      included: features.viralDetection,
      highlight: tier === 'pro',
    },
    {
      text: t('features.categoryPerformance'),
      included: features.categoryPerformance,
      highlight: tier === 'pro',
    },
    {
      text: t('features.historicalTracking'),
      included: features.historicalTracking,
      highlight: tier === 'pro',
    },
    // Phase 3: VIP features
    {
      text: t('features.channelHealthScore'),
      included: features.channelHealthScore,
      highlight: tier === 'vip',
    },
    {
      text: t('features.growthPrediction'),
      included: features.growthPrediction,
      highlight: tier === 'vip',
    },
    {
      text: t('features.monetization'),
      included: features.monetizationInsights,
      highlight: tier === 'vip',
    },
    {
      text: t('features.exportCsv'),
      included: features.canExportCsv,
    },
    {
      text: t('features.exportPdf'),
      included: features.canExportPdf,
    },
    {
      text: features.noAds ? t('features.noAds') : t('features.withAds'),
      included: features.noAds,
    },
  ];

  return (
    <div
      className={`relative flex flex-col rounded-2xl border-2 ${
        isHighlighted
          ? `${style.border} bg-zinc-800/80 scale-105 shadow-xl shadow-blue-500/10`
          : 'border-zinc-700/50 bg-zinc-800/50'
      } ${isCurrentPlan ? 'ring-2 ring-cyan-500 ring-offset-2 ring-offset-zinc-900' : ''} p-6 transition-all hover:scale-[1.02]`}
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

      {/* Features */}
      <ul className="space-y-3 flex-1 mb-6">
        {featuresList.map((feature, index) => (
          <li key={index} className="flex items-start gap-2">
            {feature.included ? (
              <svg
                className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5"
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
                className="w-5 h-5 text-zinc-500 flex-shrink-0 mt-0.5"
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

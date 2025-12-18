'use client';

import { useTranslations } from 'next-intl';
import { type PremiumTier, TIER_CONFIG } from '@/lib/kofi';

interface ComparisonTableProps {
  currentTier: PremiumTier;
}

// Feature row type
type FeatureValue = boolean | number | string;

interface FeatureRow {
  key: string;
  values: Record<PremiumTier, FeatureValue>;
  isHighlight?: boolean;
}

export default function ComparisonTable({ currentTier }: ComparisonTableProps) {
  const t = useTranslations('support');

  const tiers: PremiumTier[] = ['free', 'supporter', 'pro', 'vip'];

  const tierStyles: Record<PremiumTier, { gradient: string; text: string }> = {
    free: { gradient: 'from-zinc-600 to-zinc-700', text: 'text-zinc-300' },
    supporter: { gradient: 'from-cyan-500 to-cyan-600', text: 'text-cyan-400' },
    pro: { gradient: 'from-blue-500 to-blue-600', text: 'text-blue-400' },
    vip: { gradient: 'from-purple-500 to-pink-500', text: 'text-purple-400' },
  };

  // Build features data from TIER_CONFIG
  const features: FeatureRow[] = [
    {
      key: 'analysisPerDay',
      values: {
        free: TIER_CONFIG.free.features.analysisPerDay,
        supporter: TIER_CONFIG.supporter.features.analysisPerDay,
        pro: TIER_CONFIG.pro.features.analysisPerDay,
        vip: TIER_CONFIG.vip.features.analysisPerDay,
      },
    },
    {
      key: 'compareChannels',
      values: {
        free: TIER_CONFIG.free.features.maxChannelsToCompare,
        supporter: TIER_CONFIG.supporter.features.maxChannelsToCompare,
        pro: TIER_CONFIG.pro.features.maxChannelsToCompare,
        vip: TIER_CONFIG.vip.features.maxChannelsToCompare,
      },
      isHighlight: true,
    },
    {
      key: 'thumbnailPreviewer',
      values: {
        free: TIER_CONFIG.free.features.thumbnailPreviewer,
        supporter: TIER_CONFIG.supporter.features.thumbnailPreviewer,
        pro: TIER_CONFIG.pro.features.thumbnailPreviewer,
        vip: TIER_CONFIG.vip.features.thumbnailPreviewer,
      },
      isHighlight: true,
    },
    {
      key: 'trendingThumbnails',
      values: {
        free: TIER_CONFIG.free.features.thumbnailPreviewer,
        supporter: TIER_CONFIG.supporter.features.thumbnailPreviewer,
        pro: TIER_CONFIG.pro.features.thumbnailPreviewer,
        vip: TIER_CONFIG.vip.features.thumbnailPreviewer,
      },
      isHighlight: true,
    },
    {
      key: 'shortsBreakdown',
      values: {
        free: TIER_CONFIG.free.features.shortsBreakdown,
        supporter: TIER_CONFIG.supporter.features.shortsBreakdown,
        pro: TIER_CONFIG.pro.features.shortsBreakdown,
        vip: TIER_CONFIG.vip.features.shortsBreakdown,
      },
    },
    {
      key: 'engagementScore',
      values: {
        free: TIER_CONFIG.free.features.engagementScore,
        supporter: TIER_CONFIG.supporter.features.engagementScore,
        pro: TIER_CONFIG.pro.features.engagementScore,
        vip: TIER_CONFIG.vip.features.engagementScore,
      },
    },
    {
      key: 'uploadSchedule',
      values: {
        free: TIER_CONFIG.free.features.uploadScheduleAnalysis,
        supporter: TIER_CONFIG.supporter.features.uploadScheduleAnalysis,
        pro: TIER_CONFIG.pro.features.uploadScheduleAnalysis,
        vip: TIER_CONFIG.vip.features.uploadScheduleAnalysis,
      },
    },
    {
      key: 'noAds',
      values: {
        free: TIER_CONFIG.free.features.noAds,
        supporter: TIER_CONFIG.supporter.features.noAds,
        pro: TIER_CONFIG.pro.features.noAds,
        vip: TIER_CONFIG.vip.features.noAds,
      },
    },
    {
      key: 'exportCsv',
      values: {
        free: TIER_CONFIG.free.features.canExportCsv,
        supporter: TIER_CONFIG.supporter.features.canExportCsv,
        pro: TIER_CONFIG.pro.features.canExportCsv,
        vip: TIER_CONFIG.vip.features.canExportCsv,
      },
    },
    {
      key: 'exportPdf',
      values: {
        free: TIER_CONFIG.free.features.canExportPdf,
        supporter: TIER_CONFIG.supporter.features.canExportPdf,
        pro: TIER_CONFIG.pro.features.canExportPdf,
        vip: TIER_CONFIG.vip.features.canExportPdf,
      },
    },
    {
      key: 'titleAnalysis',
      values: {
        free: TIER_CONFIG.free.features.titleAnalysis,
        supporter: TIER_CONFIG.supporter.features.titleAnalysis,
        pro: TIER_CONFIG.pro.features.titleAnalysis,
        vip: TIER_CONFIG.vip.features.titleAnalysis,
      },
      isHighlight: true,
    },
    {
      key: 'tagAnalysis',
      values: {
        free: TIER_CONFIG.free.features.tagAnalysis,
        supporter: TIER_CONFIG.supporter.features.tagAnalysis,
        pro: TIER_CONFIG.pro.features.tagAnalysis,
        vip: TIER_CONFIG.vip.features.tagAnalysis,
      },
      isHighlight: true,
    },
    {
      key: 'revenueCalculator',
      values: {
        free: TIER_CONFIG.free.features.monetizationInsights,
        supporter: TIER_CONFIG.supporter.features.monetizationInsights,
        pro: TIER_CONFIG.pro.features.monetizationInsights,
        vip: TIER_CONFIG.vip.features.monetizationInsights,
      },
      isHighlight: true,
    },
    {
      key: 'viralDetection',
      values: {
        free: TIER_CONFIG.free.features.viralDetection,
        supporter: TIER_CONFIG.supporter.features.viralDetection,
        pro: TIER_CONFIG.pro.features.viralDetection,
        vip: TIER_CONFIG.vip.features.viralDetection,
      },
    },
    {
      key: 'channelHealthScore',
      values: {
        free: TIER_CONFIG.free.features.channelHealthScore,
        supporter: TIER_CONFIG.supporter.features.channelHealthScore,
        pro: TIER_CONFIG.pro.features.channelHealthScore,
        vip: TIER_CONFIG.vip.features.channelHealthScore,
      },
    },
    {
      key: 'growthPrediction',
      values: {
        free: TIER_CONFIG.free.features.growthPrediction,
        supporter: TIER_CONFIG.supporter.features.growthPrediction,
        pro: TIER_CONFIG.pro.features.growthPrediction,
        vip: TIER_CONFIG.vip.features.growthPrediction,
      },
    },
    {
      key: 'monetization',
      values: {
        free: TIER_CONFIG.free.features.monetizationInsights,
        supporter: TIER_CONFIG.supporter.features.monetizationInsights,
        pro: TIER_CONFIG.pro.features.monetizationInsights,
        vip: TIER_CONFIG.vip.features.monetizationInsights,
      },
    },
    {
      key: 'advertisingAnalyzer',
      values: {
        free: TIER_CONFIG.free.features.advertisingAnalysis,
        supporter: TIER_CONFIG.supporter.features.advertisingAnalysis,
        pro: TIER_CONFIG.pro.features.advertisingAnalysis,
        vip: TIER_CONFIG.vip.features.advertisingAnalysis,
      },
      isHighlight: true,
    },
    {
      key: 'adInvestmentOptimizer',
      values: {
        free: TIER_CONFIG.free.features.adInvestmentOptimizer,
        supporter: TIER_CONFIG.supporter.features.adInvestmentOptimizer,
        pro: TIER_CONFIG.pro.features.adInvestmentOptimizer,
        vip: TIER_CONFIG.vip.features.adInvestmentOptimizer,
      },
      isHighlight: true,
    },
  ];

  const renderValue = (value: FeatureValue, tier: PremiumTier) => {
    if (typeof value === 'boolean') {
      return value ? (
        <svg className="w-5 h-5 text-green-500 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      ) : (
        <svg className="w-5 h-5 text-zinc-600 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      );
    }
    if (typeof value === 'number') {
      if (value === -1) {
        return <span className={`font-bold ${tierStyles[tier].text}`}>&#8734;</span>;
      }
      if (value === 0) {
        return <span className="text-zinc-600">-</span>;
      }
      return <span className={`font-semibold ${tierStyles[tier].text}`}>{value}</span>;
    }
    return <span className="text-zinc-300">{value}</span>;
  };

  const getFeatureLabel = (key: string): string => {
    const labels: Record<string, string> = {
      analysisPerDay: t('table.analysisPerDay'),
      compareChannels: t('table.compareChannels'),
      thumbnailPreviewer: t('table.thumbnailPreviewer'),
      trendingThumbnails: t('table.trendingThumbnails'),
      shortsBreakdown: t('features.shortsBreakdown'),
      engagementScore: t('features.engagementScore'),
      uploadSchedule: t('features.uploadSchedule'),
      noAds: t('table.noAds'),
      exportCsv: t('features.exportCsv'),
      exportPdf: t('features.exportPdf'),
      titleAnalysis: t('features.titleAnalysis'),
      tagAnalysis: t('features.tagAnalysis'),
      revenueCalculator: t('table.revenueCalculator'),
      viralDetection: t('features.viralDetection'),
      channelHealthScore: t('features.channelHealthScore'),
      growthPrediction: t('features.growthPrediction'),
      monetization: t('features.monetization'),
      advertisingAnalyzer: t('table.advertisingAnalyzer'),
      adInvestmentOptimizer: t('table.adInvestmentOptimizer'),
    };
    return labels[key] || key;
  };

  return (
    <div className="w-full">
      <h3 className="text-xl font-bold text-zinc-100 text-center mb-6">
        {t('table.title')}
      </h3>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-hidden rounded-xl border border-zinc-700/50">
        <table className="w-full">
          <thead>
            <tr className="bg-zinc-800/80">
              <th className="px-4 py-3 text-left text-sm font-medium text-zinc-400 w-1/3">
                {t('table.feature')}
              </th>
              {tiers.map((tier) => (
                <th
                  key={tier}
                  className={`px-4 py-3 text-center text-sm font-bold uppercase ${
                    tier === currentTier ? 'ring-2 ring-cyan-500 ring-inset' : ''
                  }`}
                >
                  <span className={`bg-gradient-to-r ${tierStyles[tier].gradient} bg-clip-text text-transparent`}>
                    {tier}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {features.map((feature, index) => (
              <tr
                key={feature.key}
                className={`${
                  index % 2 === 0 ? 'bg-zinc-800/30' : 'bg-zinc-800/50'
                } ${feature.isHighlight ? 'bg-cyan-500/5' : ''}`}
              >
                <td className="px-4 py-3 text-sm text-zinc-300">
                  {feature.isHighlight && (
                    <span className="inline-block w-2 h-2 bg-cyan-500 rounded-full mr-2" />
                  )}
                  {getFeatureLabel(feature.key)}
                </td>
                {tiers.map((tier) => (
                  <td
                    key={tier}
                    className={`px-4 py-3 text-center ${
                      tier === currentTier ? 'bg-cyan-500/5' : ''
                    }`}
                  >
                    {renderValue(feature.values[tier], tier)}
                  </td>
                ))}
              </tr>
            ))}
            {/* Price row */}
            <tr className="bg-zinc-800/80 border-t border-zinc-700/50">
              <td className="px-4 py-3 text-sm font-medium text-zinc-300">
                {t('table.price')}
              </td>
              {tiers.map((tier) => (
                <td
                  key={tier}
                  className={`px-4 py-3 text-center font-bold ${tierStyles[tier].text} ${
                    tier === currentTier ? 'bg-cyan-500/5' : ''
                  }`}
                >
                  {tier === 'free' ? t('free') : `$${TIER_CONFIG[tier].minAmount}`}
                </td>
              ))}
            </tr>
            {/* Duration row */}
            <tr className="bg-zinc-800/50">
              <td className="px-4 py-3 text-sm font-medium text-zinc-300">
                {t('table.duration')}
              </td>
              {tiers.map((tier) => (
                <td
                  key={tier}
                  className={`px-4 py-3 text-center text-sm text-zinc-400 ${
                    tier === currentTier ? 'bg-cyan-500/5' : ''
                  }`}
                >
                  {tier === 'free' ? '-' : `${TIER_CONFIG[tier].durationDays}d`}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-4">
        {features.map((feature) => (
          <div
            key={feature.key}
            className={`rounded-xl border border-zinc-700/50 overflow-hidden ${
              feature.isHighlight ? 'border-cyan-500/30' : ''
            }`}
          >
            <div className={`px-4 py-2 bg-zinc-800/80 ${feature.isHighlight ? 'bg-cyan-500/10' : ''}`}>
              <span className="text-sm font-medium text-zinc-200">
                {feature.isHighlight && (
                  <span className="inline-block w-2 h-2 bg-cyan-500 rounded-full mr-2" />
                )}
                {getFeatureLabel(feature.key)}
              </span>
            </div>
            <div className="grid grid-cols-4 divide-x divide-zinc-700/50">
              {tiers.map((tier) => (
                <div
                  key={tier}
                  className={`px-2 py-3 text-center ${
                    tier === currentTier ? 'bg-cyan-500/10' : 'bg-zinc-800/30'
                  }`}
                >
                  <div className={`text-[10px] uppercase font-bold mb-1 ${tierStyles[tier].text}`}>
                    {tier}
                  </div>
                  {renderValue(feature.values[tier], tier)}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

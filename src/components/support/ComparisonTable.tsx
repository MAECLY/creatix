'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { type PremiumTier, TIER_CONFIG } from '@/lib/kofi';
import { ExternalLink, ChevronDown, ChevronRight } from 'lucide-react';
import ToolInfoPopup from '@/components/shared/ToolInfoPopup';

interface ComparisonTableProps {
  currentTier: PremiumTier;
}

// Feature row type
type FeatureValue = boolean | number | string;

interface Feature {
  key: string;
  values: Record<PremiumTier, FeatureValue>;
}

interface ToolWithFeatures {
  key: string;
  href?: string;
  minTier: PremiumTier;
  values: Record<PremiumTier, FeatureValue>;
  features: Feature[];
}

const tierStyles: Record<PremiumTier, { gradient: string; text: string; badge: string }> = {
  free: { gradient: 'from-zinc-600 to-zinc-700', text: 'text-zinc-300', badge: 'bg-zinc-700 text-zinc-300' },
  supporter: { gradient: 'from-cyan-500 to-cyan-600', text: 'text-cyan-400', badge: 'bg-cyan-500/20 text-cyan-400' },
  pro: { gradient: 'from-blue-500 to-blue-600', text: 'text-blue-400', badge: 'bg-blue-500/20 text-blue-400' },
  vip: { gradient: 'from-purple-500 to-pink-500', text: 'text-purple-400', badge: 'bg-purple-500/20 text-purple-400' },
};

// Render helper for cell values
function renderValue(value: FeatureValue, tier: PremiumTier) {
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
}

export default function ComparisonTable({ currentTier }: ComparisonTableProps) {
  const t = useTranslations('support');
  const [expandedTools, setExpandedTools] = useState<Record<string, boolean>>({});

  const tiers: PremiumTier[] = ['free', 'supporter', 'pro', 'vip'];

  const toggleTool = (key: string) => {
    setExpandedTools((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Tools with their sub-features grouped
  const toolsWithFeatures: ToolWithFeatures[] = [
    {
      key: 'channelAnalyzer',
      href: '/tools/channel-analyzer/about',
      minTier: 'free',
      values: { free: true, supporter: true, pro: true, vip: true },
      features: [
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
          key: 'uploadSchedule',
          values: {
            free: TIER_CONFIG.free.features.uploadScheduleAnalysis,
            supporter: TIER_CONFIG.supporter.features.uploadScheduleAnalysis,
            pro: TIER_CONFIG.pro.features.uploadScheduleAnalysis,
            vip: TIER_CONFIG.vip.features.uploadScheduleAnalysis,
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
          key: 'viralDetection',
          values: {
            free: TIER_CONFIG.free.features.viralDetection,
            supporter: TIER_CONFIG.supporter.features.viralDetection,
            pro: TIER_CONFIG.pro.features.viralDetection,
            vip: TIER_CONFIG.vip.features.viralDetection,
          },
        },
        {
          key: 'categoryPerformance',
          values: {
            free: TIER_CONFIG.free.features.categoryPerformance,
            supporter: TIER_CONFIG.supporter.features.categoryPerformance,
            pro: TIER_CONFIG.pro.features.categoryPerformance,
            vip: TIER_CONFIG.vip.features.categoryPerformance,
          },
        },
        {
          key: 'benchmarking',
          values: {
            free: TIER_CONFIG.free.features.benchmarking,
            supporter: TIER_CONFIG.supporter.features.benchmarking,
            pro: TIER_CONFIG.pro.features.benchmarking,
            vip: TIER_CONFIG.vip.features.benchmarking,
          },
        },
        {
          key: 'relatedChannels',
          values: {
            free: TIER_CONFIG.free.features.relatedChannels,
            supporter: TIER_CONFIG.supporter.features.relatedChannels,
            pro: TIER_CONFIG.pro.features.relatedChannels,
            vip: TIER_CONFIG.vip.features.relatedChannels,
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
          key: 'commentAnalysis',
          values: {
            free: TIER_CONFIG.free.features.commentAnalysis,
            supporter: TIER_CONFIG.supporter.features.commentAnalysis,
            pro: TIER_CONFIG.pro.features.commentAnalysis,
            vip: TIER_CONFIG.vip.features.commentAnalysis,
          },
        },
      ],
    },
    {
      key: 'compareChannels',
      href: '/compare/about',
      minTier: 'supporter',
      values: {
        free: TIER_CONFIG.free.features.maxChannelsToCompare,
        supporter: TIER_CONFIG.supporter.features.maxChannelsToCompare,
        pro: TIER_CONFIG.pro.features.maxChannelsToCompare,
        vip: TIER_CONFIG.vip.features.maxChannelsToCompare,
      },
      features: [
        {
          key: 'historicalCrossChannel',
          values: {
            free: TIER_CONFIG.free.features.historicalCrossChannel,
            supporter: TIER_CONFIG.supporter.features.historicalCrossChannel,
            pro: TIER_CONFIG.pro.features.historicalCrossChannel,
            vip: TIER_CONFIG.vip.features.historicalCrossChannel,
          },
        },
      ],
    },
    {
      key: 'thumbnailPreviewer',
      href: '/tools/thumbnail-previewer/about',
      minTier: 'supporter',
      values: {
        free: TIER_CONFIG.free.features.thumbnailPreviewer,
        supporter: TIER_CONFIG.supporter.features.thumbnailPreviewer,
        pro: TIER_CONFIG.pro.features.thumbnailPreviewer,
        vip: TIER_CONFIG.vip.features.thumbnailPreviewer,
      },
      features: [],
    },
    {
      key: 'trendingThumbnails',
      href: '/tools/trending-thumbnails/about',
      minTier: 'supporter',
      values: {
        free: TIER_CONFIG.free.features.thumbnailPreviewer,
        supporter: TIER_CONFIG.supporter.features.thumbnailPreviewer,
        pro: TIER_CONFIG.pro.features.thumbnailPreviewer,
        vip: TIER_CONFIG.vip.features.thumbnailPreviewer,
      },
      features: [],
    },
    {
      key: 'titleAnalysis',
      href: '/tools/title-generator/about',
      minTier: 'supporter',
      values: {
        free: TIER_CONFIG.free.features.titleAnalysis,
        supporter: TIER_CONFIG.supporter.features.titleAnalysis,
        pro: TIER_CONFIG.pro.features.titleAnalysis,
        vip: TIER_CONFIG.vip.features.titleAnalysis,
      },
      features: [],
    },
    {
      key: 'tagAnalysis',
      href: '/tools/tags-extractor/about',
      minTier: 'supporter',
      values: {
        free: TIER_CONFIG.free.features.tagAnalysis,
        supporter: TIER_CONFIG.supporter.features.tagAnalysis,
        pro: TIER_CONFIG.pro.features.tagAnalysis,
        vip: TIER_CONFIG.vip.features.tagAnalysis,
      },
      features: [],
    },
    {
      key: 'commentsAnalyzer',
      href: '/tools/comments-analyzer/about',
      minTier: 'pro',
      values: {
        free: false,
        supporter: false,
        pro: TIER_CONFIG.pro.features.commentsAnalyzerBasic,
        vip: TIER_CONFIG.vip.features.commentsAnalyzerBasic,
      },
      features: [
        {
          key: 'commentsAnalyzerAdvanced',
          values: {
            free: false,
            supporter: false,
            pro: TIER_CONFIG.pro.features.commentsAnalyzerAdvanced,
            vip: TIER_CONFIG.vip.features.commentsAnalyzerAdvanced,
          },
        },
      ],
    },
    {
      key: 'adsAnalyzer',
      href: '/tools/ads-analyzer/about',
      minTier: 'pro',
      values: { free: false, supporter: false, pro: true, vip: true },
      features: [],
    },
    {
      key: 'revenueCalculator',
      href: '/tools/revenue-calculator/about',
      minTier: 'vip',
      values: {
        free: TIER_CONFIG.free.features.monetizationInsights,
        supporter: TIER_CONFIG.supporter.features.monetizationInsights,
        pro: TIER_CONFIG.pro.features.monetizationInsights,
        vip: TIER_CONFIG.vip.features.monetizationInsights,
      },
      features: [],
    },
  ];

  // General platform features (not tied to specific tools)
  const platformFeatures: Feature[] = [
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
      key: 'scheduledReports',
      values: {
        free: TIER_CONFIG.free.features.scheduledReports,
        supporter: TIER_CONFIG.supporter.features.scheduledReports,
        pro: TIER_CONFIG.pro.features.scheduledReports,
        vip: TIER_CONFIG.vip.features.scheduledReports,
      },
    },
  ];

  const getFeatureLabel = (key: string): string => {
    const labels: Record<string, string> = {
      // Tools
      channelAnalyzer: t('table.channelAnalyzer'),
      compareChannels: t('table.compareChannels'),
      thumbnailPreviewer: t('table.thumbnailPreviewer'),
      trendingThumbnails: t('table.trendingThumbnails'),
      titleAnalysis: t('features.titleAnalysis'),
      tagAnalysis: t('features.tagAnalysis'),
      commentsAnalyzer: t('table.commentsAnalyzer'),
      adsAnalyzer: t('table.adsAnalyzer'),
      revenueCalculator: t('table.revenueCalculator'),
      commentsAnalyzerAdvanced: t('features.commentsAnalyzerAdvanced'),
      // Channel Analyzer features
      shortsBreakdown: t('features.shortsBreakdown'),
      engagementScore: t('features.engagementScore'),
      uploadSchedule: t('features.uploadSchedule'),
      viralDetection: t('features.viralDetection'),
      categoryPerformance: t('features.categoryPerformance'),
      benchmarking: t('features.benchmarking'),
      relatedChannels: t('features.relatedChannels'),
      channelHealthScore: t('features.channelHealthScore'),
      growthPrediction: t('features.growthPrediction'),
      commentAnalysis: t('features.commentAnalysis'),
      // Compare features
      historicalCrossChannel: t('features.historicalCrossChannel'),
      // Platform features
      noAds: t('table.noAds'),
      exportCsv: t('features.exportCsv'),
      exportPdf: t('features.exportPdf'),
      scheduledReports: t('features.scheduledReports'),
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
            {/* Tools Section */}
            <tr className="bg-zinc-900/80">
              <td colSpan={5} className="px-4 py-2">
                <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
                  {t('table.toolsSection')}
                </span>
              </td>
            </tr>

            {toolsWithFeatures.map((tool, toolIndex) => (
              <>
                {/* Tool Row */}
                <tr
                  key={tool.key}
                  className={`${
                    toolIndex % 2 === 0 ? 'bg-zinc-800/30' : 'bg-zinc-800/50'
                  } bg-cyan-500/5 cursor-pointer hover:bg-cyan-500/10 transition-colors`}
                  onClick={() => tool.features.length > 0 && toggleTool(tool.key)}
                >
                  <td className="px-4 py-3 text-sm text-zinc-300">
                    <div className="flex items-center gap-2">
                      {tool.features.length > 0 && (
                        expandedTools[tool.key] ? (
                          <ChevronDown className="w-4 h-4 text-cyan-400" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-zinc-500" />
                        )
                      )}
                      <span className="inline-block w-2 h-2 bg-cyan-500 rounded-full flex-shrink-0" />
                      {tool.href ? (
                        <Link
                          href={tool.href}
                          className="hover:text-cyan-400 transition-colors inline-flex items-center gap-1 group"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {getFeatureLabel(tool.key)}
                          <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </Link>
                      ) : (
                        getFeatureLabel(tool.key)
                      )}
                      <span className={`px-1.5 py-0.5 text-[10px] font-medium rounded ${tierStyles[tool.minTier].badge}`}>
                        {tool.minTier === 'free' ? 'FREE' : tool.minTier.toUpperCase()}
                      </span>
                      <ToolInfoPopup toolKey={tool.key} />
                    </div>
                  </td>
                  {tiers.map((tier) => (
                    <td
                      key={tier}
                      className={`px-4 py-3 text-center ${
                        tier === currentTier ? 'bg-cyan-500/5' : ''
                      }`}
                    >
                      {renderValue(tool.values[tier], tier)}
                    </td>
                  ))}
                </tr>

                {/* Feature Rows (when expanded) */}
                {expandedTools[tool.key] &&
                  tool.features.map((feature, featureIndex) => (
                    <tr
                      key={feature.key}
                      className={`${
                        featureIndex % 2 === 0 ? 'bg-zinc-800/20' : 'bg-zinc-800/40'
                      }`}
                    >
                      <td className="px-4 py-2 text-sm text-zinc-400 pl-12">
                        <div className="flex items-center gap-2">
                          <span className="text-zinc-600">└</span>
                          {getFeatureLabel(feature.key)}
                        </div>
                      </td>
                      {tiers.map((tier) => (
                        <td
                          key={tier}
                          className={`px-4 py-2 text-center ${
                            tier === currentTier ? 'bg-cyan-500/5' : ''
                          }`}
                        >
                          {renderValue(feature.values[tier], tier)}
                        </td>
                      ))}
                    </tr>
                  ))}
              </>
            ))}

            {/* Platform Features Section */}
            <tr className="bg-zinc-900/80">
              <td colSpan={5} className="px-4 py-2">
                <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
                  {t('table.featuresSection')}
                </span>
              </td>
            </tr>

            {platformFeatures.map((feature, index) => (
              <tr
                key={feature.key}
                className={index % 2 === 0 ? 'bg-zinc-800/30' : 'bg-zinc-800/50'}
              >
                <td className="px-4 py-3 text-sm text-zinc-300">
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
        {/* Tools Section */}
        <div className="mb-2">
          <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
            {t('table.toolsSection')}
          </span>
        </div>
        {toolsWithFeatures.map((tool) => (
          <div key={tool.key} className="space-y-2">
            {/* Tool Card */}
            <div
              className="rounded-xl border border-cyan-500/30 overflow-hidden"
              onClick={() => tool.features.length > 0 && toggleTool(tool.key)}
            >
              <div className="px-4 py-2 bg-cyan-500/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {tool.features.length > 0 && (
                    expandedTools[tool.key] ? (
                      <ChevronDown className="w-4 h-4 text-cyan-400" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-zinc-500" />
                    )
                  )}
                  <span className="inline-block w-2 h-2 bg-cyan-500 rounded-full flex-shrink-0" />
                  {tool.href ? (
                    <Link
                      href={tool.href}
                      className="text-sm font-medium text-zinc-200 hover:text-cyan-400 transition-colors inline-flex items-center gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {getFeatureLabel(tool.key)}
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  ) : (
                    <span className="text-sm font-medium text-zinc-200">
                      {getFeatureLabel(tool.key)}
                    </span>
                  )}
                  <ToolInfoPopup toolKey={tool.key} />
                </div>
                <span className={`px-1.5 py-0.5 text-[10px] font-medium rounded ${tierStyles[tool.minTier].badge}`}>
                  {tool.minTier === 'free' ? 'FREE' : tool.minTier.toUpperCase()}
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
                    {renderValue(tool.values[tier], tier)}
                  </div>
                ))}
              </div>
            </div>

            {/* Expanded Features */}
            {expandedTools[tool.key] && tool.features.length > 0 && (
              <div className="ml-4 space-y-2">
                {tool.features.map((feature) => (
                  <div
                    key={feature.key}
                    className="rounded-lg border border-zinc-700/50 overflow-hidden"
                  >
                    <div className="px-3 py-1.5 bg-zinc-800/80">
                      <span className="text-xs text-zinc-400">{getFeatureLabel(feature.key)}</span>
                    </div>
                    <div className="grid grid-cols-4 divide-x divide-zinc-700/50">
                      {tiers.map((tier) => (
                        <div
                          key={tier}
                          className={`px-2 py-2 text-center ${
                            tier === currentTier ? 'bg-cyan-500/10' : 'bg-zinc-800/30'
                          }`}
                        >
                          {renderValue(feature.values[tier], tier)}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}

        {/* Platform Features Section */}
        <div className="mt-6 mb-2">
          <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
            {t('table.featuresSection')}
          </span>
        </div>
        {platformFeatures.map((feature) => (
          <div
            key={feature.key}
            className="rounded-xl border border-zinc-700/50 overflow-hidden"
          >
            <div className="px-4 py-2 bg-zinc-800/80">
              <span className="text-sm font-medium text-zinc-200">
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

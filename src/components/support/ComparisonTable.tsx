'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Crown } from 'lucide-react';
import { type PremiumTier, TIER_CONFIG } from '@/lib/kofi';
import {
  StickyHeader,
  ToolRow,
  CTAFooter,
  MobileComparison,
  type ToolWithFeatures,
  type Feature,
  tiers,
} from './comparison';
import TierCell from './comparison/TierCell';

interface ComparisonTableProps {
  currentTier: PremiumTier;
}

export default function ComparisonTable({ currentTier }: ComparisonTableProps) {
  const t = useTranslations('support');
  const [expandedTools, setExpandedTools] = useState<Record<string, boolean>>({});
  const [exportsExpanded, setExportsExpanded] = useState(false);

  const toggleTool = (key: string) => {
    setExpandedTools((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleExports = () => {
    setExportsExpanded((prev) => !prev);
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
      key: 'descriptionAnalyzer',
      href: '/tools/description-analyzer/about',
      minTier: 'free',
      values: { free: true, supporter: true, pro: true, vip: true },
      features: [
        {
          key: 'descriptionChannelAnalysis',
          values: { free: false, supporter: true, pro: true, vip: true },
        },
      ],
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

  // Export features (collapsible section)
  const exportFeatures: Feature[] = [
    {
      key: 'exportTxt',
      values: {
        free: TIER_CONFIG.free.features.canExportTxt,
        supporter: TIER_CONFIG.supporter.features.canExportTxt,
        pro: TIER_CONFIG.pro.features.canExportTxt,
        vip: TIER_CONFIG.vip.features.canExportTxt,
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
      key: 'exportXlsx',
      values: {
        free: TIER_CONFIG.free.features.canExportXlsx,
        supporter: TIER_CONFIG.supporter.features.canExportXlsx,
        pro: TIER_CONFIG.pro.features.canExportXlsx,
        vip: TIER_CONFIG.vip.features.canExportXlsx,
      },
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
      descriptionAnalyzer: t('table.descriptionAnalyzer'),
      descriptionChannelAnalysis: t('features.descriptionChannelAnalysis'),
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
      // Export features
      exportTxt: t('features.exportTxt'),
      exportCsv: t('features.exportCsv'),
      exportPdf: t('features.exportPdf'),
      exportXlsx: t('features.exportXlsx'),
      // Platform features
      noAds: t('table.noAds'),
      scheduledReports: t('features.scheduledReports'),
    };
    return labels[key] || key;
  };

  return (
    <div className="w-full">
      {/* Title */}
      <motion.h3
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-xl font-bold text-zinc-100 text-center mb-6"
      >
        {t('table.title')}
      </motion.h3>

      {/* Desktop Table */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="hidden md:block relative"
      >
        {/* Most Popular Badge - positioned above Pro column (3rd of 4 tier columns) */}
        {/* Feature column = 33.33%, each tier = 16.67%, Pro center = 33.33% + 16.67%*2 + 8.33% = 75% */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-0 z-20 -translate-x-1/2 pointer-events-none"
          style={{ left: '75%' }}
        >
          <span className="inline-flex items-center gap-1 px-3 py-1 text-xs font-bold text-white bg-gradient-to-r from-purple-500 to-purple-600 rounded-full shadow-lg shadow-purple-500/30">
            <Crown className="w-3 h-3" />
            {t('mostPopular')}
          </span>
        </motion.div>

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/40 backdrop-blur-xl shadow-2xl mt-4">
        <table className="w-full">
          <StickyHeader currentTier={currentTier} showProBadge={false} />

          <tbody>
            {/* Tools Section Header */}
            <tr className="bg-zinc-900/80 border-y border-white/5">
              <td colSpan={5} className="px-4 py-3">
                <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
                  {t('table.toolsSection')}
                </span>
              </td>
            </tr>

            {/* Tool Rows */}
            {toolsWithFeatures.map((tool, index) => (
              <ToolRow
                key={tool.key}
                tool={tool}
                isExpanded={expandedTools[tool.key] || false}
                onToggle={() => toggleTool(tool.key)}
                currentTier={currentTier}
                index={index}
                getLabel={getFeatureLabel}
              />
            ))}

            {/* Exports Section Header (Collapsible) */}
            <tr
              className="bg-zinc-900/80 border-y border-white/5 cursor-pointer hover:bg-zinc-800/80 transition-colors"
              onClick={toggleExports}
            >
              <td colSpan={5} className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <svg
                    className={`w-4 h-4 text-cyan-400 transition-transform ${exportsExpanded ? 'rotate-90' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                  <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
                    {t('table.exportsSection')}
                  </span>
                </div>
              </td>
            </tr>

            {/* Export Features Rows (Collapsible) */}
            {exportsExpanded && exportFeatures.map((feature, index) => (
              <motion.tr
                key={feature.key}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className={`
                  ${index % 2 === 0 ? 'bg-zinc-800/20' : 'bg-zinc-800/40'}
                  hover:bg-zinc-700/30 transition-colors
                `}
              >
                <td className="px-4 py-3 text-sm text-zinc-300 pl-8">
                  {getFeatureLabel(feature.key)}
                </td>
                {tiers.map((tier) => (
                  <TierCell
                    key={tier}
                    value={feature.values[tier]}
                    tier={tier}
                    isCurrentTier={tier === currentTier}
                    isHighlighted={tier === 'pro'}
                  />
                ))}
              </motion.tr>
            ))}

            {/* Platform Features Section Header */}
            <tr className="bg-zinc-900/80 border-y border-white/5">
              <td colSpan={5} className="px-4 py-3">
                <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
                  {t('table.featuresSection')}
                </span>
              </td>
            </tr>

            {/* Platform Features Rows */}
            {platformFeatures.map((feature, index) => (
              <motion.tr
                key={feature.key}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: (toolsWithFeatures.length + index) * 0.03 }}
                className={`
                  ${index % 2 === 0 ? 'bg-zinc-800/20' : 'bg-zinc-800/40'}
                  hover:bg-zinc-700/30 transition-colors
                `}
              >
                <td className="px-4 py-3 text-sm text-zinc-300">
                  {getFeatureLabel(feature.key)}
                </td>
                {tiers.map((tier) => (
                  <TierCell
                    key={tier}
                    value={feature.values[tier]}
                    tier={tier}
                    isCurrentTier={tier === currentTier}
                    isHighlighted={tier === 'pro'}
                  />
                ))}
              </motion.tr>
            ))}
          </tbody>

          <CTAFooter currentTier={currentTier} />
        </table>
        </div>
      </motion.div>

      {/* Mobile Comparison */}
      <MobileComparison
        toolsWithFeatures={toolsWithFeatures}
        exportFeatures={exportFeatures}
        platformFeatures={platformFeatures}
        currentTier={currentTier}
        getLabel={getFeatureLabel}
      />
    </div>
  );
}

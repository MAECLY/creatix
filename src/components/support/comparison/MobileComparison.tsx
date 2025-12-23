'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { ChevronRight, ExternalLink, Check, X, Infinity, Crown } from 'lucide-react';
import { type PremiumTier, TIER_CONFIG } from '@/lib/kofi';
import { type ToolWithFeatures, type Feature, tierStyles, tiers } from './types';
import ToolInfoPopup from '@/components/shared/ToolInfoPopup';

interface MobileComparisonProps {
  toolsWithFeatures: ToolWithFeatures[];
  exportFeatures: Feature[];
  platformFeatures: Feature[];
  currentTier: PremiumTier;
  getLabel: (key: string) => string;
}

function MobileValue({ value, tier }: { value: boolean | number | string; tier: PremiumTier }) {
  const style = tierStyles[tier];

  if (typeof value === 'boolean') {
    return value ? (
      <Check className="w-4 h-4 text-green-500 mx-auto" />
    ) : (
      <X className="w-4 h-4 text-zinc-600 mx-auto" />
    );
  }

  if (typeof value === 'number') {
    if (value === -1) {
      return <Infinity className={`w-4 h-4 mx-auto ${style.text}`} />;
    }
    if (value === 0) {
      return <span className="text-zinc-600 text-xs">-</span>;
    }
    return <span className={`font-semibold text-sm ${style.text}`}>{value}</span>;
  }

  return <span className="text-zinc-300 text-xs">{value}</span>;
}

export default function MobileComparison({
  toolsWithFeatures,
  exportFeatures,
  platformFeatures,
  currentTier,
  getLabel,
}: MobileComparisonProps) {
  const t = useTranslations('support');
  const [expandedTools, setExpandedTools] = useState<Record<string, boolean>>({});
  const [exportsExpanded, setExportsExpanded] = useState(false);

  const toggleTool = (key: string) => {
    setExpandedTools((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="md:hidden space-y-4">
      {/* Tools Section */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
          {t('table.toolsSection')}
        </span>
      </div>

      {toolsWithFeatures.map((tool, index) => {
        const style = tierStyles[tool.minTier];
        const hasFeatures = tool.features.length > 0;
        const isExpanded = expandedTools[tool.key];

        return (
          <motion.div
            key={tool.key}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.03 }}
            className="space-y-2"
          >
            {/* Tool Card */}
            <div
              className="rounded-xl border border-white/10 overflow-hidden bg-zinc-900/40 backdrop-blur-sm"
              onClick={() => hasFeatures && toggleTool(tool.key)}
            >
              {/* Tool Header */}
              <div className="px-4 py-3 bg-zinc-800/50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {hasFeatures && (
                    <motion.div animate={{ rotate: isExpanded ? 90 : 0 }}>
                      <ChevronRight className={`w-4 h-4 ${isExpanded ? 'text-cyan-400' : 'text-zinc-500'}`} />
                    </motion.div>
                  )}
                  <span className={`inline-block w-2 h-2 rounded-full bg-gradient-to-r ${style.gradient}`} />
                  {tool.href ? (
                    <Link
                      href={tool.href}
                      className="text-sm font-medium text-zinc-200 hover:text-cyan-400 inline-flex items-center gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {getLabel(tool.key)}
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  ) : (
                    <span className="text-sm font-medium text-zinc-200">{getLabel(tool.key)}</span>
                  )}
                  <ToolInfoPopup toolKey={tool.key} />
                </div>
                <span className={`px-1.5 py-0.5 text-[10px] font-medium rounded ${style.badge}`}>
                  {tool.minTier === 'free' ? 'FREE' : tool.minTier.toUpperCase()}
                </span>
              </div>

              {/* Tier values grid */}
              <div className="grid grid-cols-4 divide-x divide-zinc-700/50">
                {tiers.map((tier) => {
                  const tierStyle = tierStyles[tier];
                  const isPro = tier === 'pro';

                  return (
                    <div
                      key={tier}
                      className={`
                        px-2 py-3 text-center
                        ${tier === currentTier ? 'bg-cyan-500/10' : 'bg-zinc-800/20'}
                        ${isPro ? 'bg-purple-500/10' : ''}
                      `}
                    >
                      <div className={`text-[10px] uppercase font-bold mb-1 ${tierStyle.text}`}>
                        {tier}
                        {isPro && <Crown className="w-2.5 h-2.5 inline ml-0.5 text-purple-400" />}
                      </div>
                      <MobileValue value={tool.values[tier]} tier={tier} />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Expanded Features */}
            <AnimatePresence>
              {isExpanded && tool.features.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="ml-4 space-y-2"
                >
                  {tool.features.map((feature) => (
                    <div
                      key={feature.key}
                      className="rounded-lg border border-zinc-700/50 overflow-hidden bg-zinc-800/30"
                    >
                      <div className="px-3 py-1.5 bg-zinc-800/60">
                        <span className="text-xs text-zinc-400">{getLabel(feature.key)}</span>
                      </div>
                      <div className="grid grid-cols-4 divide-x divide-zinc-700/50">
                        {tiers.map((tier) => (
                          <div
                            key={tier}
                            className={`
                              px-2 py-2 text-center
                              ${tier === currentTier ? 'bg-cyan-500/10' : 'bg-zinc-800/20'}
                            `}
                          >
                            <MobileValue value={feature.values[tier]} tier={tier} />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}

      {/* Exports Section (Collapsible) */}
      <div className="mt-8 mb-3">
        <button
          onClick={() => setExportsExpanded(!exportsExpanded)}
          className="flex items-center gap-2 text-xs font-bold text-cyan-400 uppercase tracking-wider"
        >
          <motion.div animate={{ rotate: exportsExpanded ? 90 : 0 }}>
            <ChevronRight className="w-4 h-4" />
          </motion.div>
          {t('table.exportsSection')}
        </button>
      </div>

      <AnimatePresence>
        {exportsExpanded && exportFeatures.map((feature, index) => (
          <motion.div
            key={feature.key}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ delay: index * 0.03 }}
            className="rounded-xl border border-white/10 overflow-hidden bg-zinc-900/40 backdrop-blur-sm mb-4"
          >
            <div className="px-4 py-2 bg-zinc-800/50">
              <span className="text-sm font-medium text-zinc-200">{getLabel(feature.key)}</span>
            </div>
            <div className="grid grid-cols-4 divide-x divide-zinc-700/50">
              {tiers.map((tier) => {
                const tierStyle = tierStyles[tier];
                const isPro = tier === 'pro';

                return (
                  <div
                    key={tier}
                    className={`
                      px-2 py-3 text-center
                      ${tier === currentTier ? 'bg-cyan-500/10' : 'bg-zinc-800/20'}
                      ${isPro ? 'bg-purple-500/10' : ''}
                    `}
                  >
                    <div className={`text-[10px] uppercase font-bold mb-1 ${tierStyle.text}`}>
                      {tier}
                    </div>
                    <MobileValue value={feature.values[tier]} tier={tier} />
                  </div>
                );
              })}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Platform Features Section */}
      <div className="mt-8 mb-3">
        <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
          {t('table.featuresSection')}
        </span>
      </div>

      {platformFeatures.map((feature, index) => (
        <motion.div
          key={feature.key}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.03 }}
          className="rounded-xl border border-white/10 overflow-hidden bg-zinc-900/40 backdrop-blur-sm"
        >
          <div className="px-4 py-2 bg-zinc-800/50">
            <span className="text-sm font-medium text-zinc-200">{getLabel(feature.key)}</span>
          </div>
          <div className="grid grid-cols-4 divide-x divide-zinc-700/50">
            {tiers.map((tier) => {
              const tierStyle = tierStyles[tier];
              const isPro = tier === 'pro';

              return (
                <div
                  key={tier}
                  className={`
                    px-2 py-3 text-center
                    ${tier === currentTier ? 'bg-cyan-500/10' : 'bg-zinc-800/20'}
                    ${isPro ? 'bg-purple-500/10' : ''}
                  `}
                >
                  <div className={`text-[10px] uppercase font-bold mb-1 ${tierStyle.text}`}>
                    {tier}
                  </div>
                  <MobileValue value={feature.values[tier]} tier={tier} />
                </div>
              );
            })}
          </div>
        </motion.div>
      ))}

      {/* CTA Section */}
      <div className="mt-8 grid grid-cols-2 gap-3">
        {tiers.filter((tier) => tier !== 'free').map((tier) => {
          const style = tierStyles[tier];
          const isCurrentTier = tier === currentTier;
          const isPro = tier === 'pro';

          return (
            <motion.div
              key={tier}
              whileHover={{ scale: 1.02 }}
              className={`
                relative rounded-xl p-4 text-center
                bg-zinc-900/60 backdrop-blur-sm
                border ${isPro ? 'border-purple-500/30' : 'border-white/10'}
              `}
            >
              {isPro && (
                <div className="absolute -top-2 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold text-white bg-purple-500 rounded-full">
                    <Crown className="w-2.5 h-2.5" />
                    {t('mostPopular')}
                  </span>
                </div>
              )}

              <div className={`text-lg font-bold ${style.text} capitalize mb-1`}>
                {tier}
              </div>
              <div className="text-2xl font-bold text-white mb-2">
                ${TIER_CONFIG[tier].minAmount}
              </div>

              {isCurrentTier ? (
                <div className="inline-flex items-center gap-1 px-3 py-2 text-xs text-cyan-400 border border-cyan-500/30 rounded-lg bg-cyan-500/10">
                  <Check className="w-3 h-3" />
                  {t('currentPlan')}
                </div>
              ) : (
                <a
                  href="https://ko-fi.com/migelangelec"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`
                    inline-flex items-center gap-1 px-4 py-2
                    text-xs font-semibold text-white
                    bg-gradient-to-r ${style.gradient}
                    rounded-lg
                  `}
                >
                  {t('selectPlan')}
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslations } from 'next-intl';
import {
  BarChart3,
  FileText,
  Image as ImageIcon,
  Type,
  TrendingUp,
  GitCompare,
  MessageSquare,
  Tag,
  DollarSign,
  Calculator,
  Mail,
  Lock,
} from 'lucide-react';
import { type PremiumTier } from '@/lib/kofi';

interface ToolsListProps {
  tier: PremiumTier;
}

interface Tool {
  key: string;
  icon: React.ReactNode;
  minTier: PremiumTier;
}

const tierOrder: PremiumTier[] = ['free', 'supporter', 'pro', 'vip'];

const allTools: Tool[] = [
  { key: 'channelAnalyzer', icon: <BarChart3 className="w-4 h-4" />, minTier: 'free' },
  { key: 'descriptionAnalyzer', icon: <FileText className="w-4 h-4" />, minTier: 'free' },
  { key: 'thumbnailPreviewer', icon: <ImageIcon className="w-4 h-4" />, minTier: 'supporter' },
  { key: 'titleGenerator', icon: <Type className="w-4 h-4" />, minTier: 'supporter' },
  { key: 'trendingThumbnails', icon: <TrendingUp className="w-4 h-4" />, minTier: 'supporter' },
  { key: 'channelCompare', icon: <GitCompare className="w-4 h-4" />, minTier: 'supporter' },
  { key: 'commentsAnalyzer', icon: <MessageSquare className="w-4 h-4" />, minTier: 'pro' },
  { key: 'tagsExtractor', icon: <Tag className="w-4 h-4" />, minTier: 'pro' },
  { key: 'adsAnalyzer', icon: <DollarSign className="w-4 h-4" />, minTier: 'pro' },
  { key: 'revenueCalculator', icon: <Calculator className="w-4 h-4" />, minTier: 'vip' },
  { key: 'scheduledReports', icon: <Mail className="w-4 h-4" />, minTier: 'vip' },
];

const tierColors: Record<PremiumTier, { activeBg: string; activeText: string; lockedBg: string }> = {
  free: {
    activeBg: 'bg-zinc-700/50',
    activeText: 'text-zinc-300',
    lockedBg: 'bg-zinc-800/30',
  },
  supporter: {
    activeBg: 'bg-cyan-500/20',
    activeText: 'text-cyan-400',
    lockedBg: 'bg-zinc-800/30',
  },
  pro: {
    activeBg: 'bg-purple-500/20',
    activeText: 'text-purple-400',
    lockedBg: 'bg-zinc-800/30',
  },
  vip: {
    activeBg: 'bg-amber-500/20',
    activeText: 'text-amber-400',
    lockedBg: 'bg-zinc-800/30',
  },
};

function isToolAvailable(toolMinTier: PremiumTier, currentTier: PremiumTier): boolean {
  return tierOrder.indexOf(toolMinTier) <= tierOrder.indexOf(currentTier);
}

export default function ToolsList({ tier }: ToolsListProps) {
  const t = useTranslations('support');
  const [hoveredTool, setHoveredTool] = useState<string | null>(null);
  const colors = tierColors[tier];

  // Get tools available at this tier level
  const availableTools = allTools.filter((tool) => isToolAvailable(tool.minTier, tier));
  const lockedTools = allTools.filter((tool) => !isToolAvailable(tool.minTier, tier));

  return (
    <div className="mb-4">
      <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2">
        {t('toolsIncluded')}
      </p>

      {/* Available Tools Grid */}
      <div className="grid grid-cols-3 gap-2 mb-2">
        {availableTools.map((tool) => (
          <motion.div
            key={tool.key}
            onMouseEnter={() => setHoveredTool(tool.key)}
            onMouseLeave={() => setHoveredTool(null)}
            whileHover={{ scale: 1.05 }}
            className={`
              relative flex flex-col items-center justify-center
              p-2 rounded-lg
              ${colors.activeBg}
              cursor-pointer
              transition-colors
            `}
          >
            <div className={colors.activeText}>
              {tool.icon}
            </div>
            <span className="text-[10px] text-zinc-400 mt-1 text-center leading-tight truncate w-full">
              {t(`tools.${tool.key}`)}
            </span>

            {/* Tooltip */}
            <AnimatePresence>
              {hoveredTool === tool.key && (
                <motion.div
                  initial={{ opacity: 0, y: 5, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 5, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 pointer-events-none"
                >
                  <div className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 shadow-xl max-w-[200px]">
                    <p className="text-xs font-medium text-white mb-1">
                      {t(`tools.${tool.key}`)}
                    </p>
                    <p className="text-[10px] text-zinc-400 leading-snug">
                      {t(`toolPreviews.${tool.key}`)}
                    </p>
                    {/* Arrow */}
                    <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-px">
                      <div className="border-4 border-transparent border-t-zinc-900" />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>

      {/* Locked Tools (smaller, grayed out) */}
      {lockedTools.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {lockedTools.slice(0, 4).map((tool) => (
            <div
              key={tool.key}
              className={`
                flex items-center gap-1
                px-2 py-1 rounded-md
                ${colors.lockedBg}
                text-zinc-600
              `}
            >
              <Lock className="w-3 h-3" />
              <span className="text-[10px]">{t(`tools.${tool.key}`)}</span>
            </div>
          ))}
          {lockedTools.length > 4 && (
            <div className="flex items-center px-2 py-1 text-[10px] text-zinc-600">
              +{lockedTools.length - 4} {t('more')}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

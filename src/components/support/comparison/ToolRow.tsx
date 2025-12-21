'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Link } from '@/i18n/routing';
import { ChevronRight, ExternalLink } from 'lucide-react';
import { type PremiumTier } from '@/lib/kofi';
import { type ToolWithFeatures, tierStyles, tiers } from './types';
import TierCell from './TierCell';
import FeatureRow from './FeatureRow';
import ToolInfoPopup from '@/components/shared/ToolInfoPopup';

interface ToolRowProps {
  tool: ToolWithFeatures;
  isExpanded: boolean;
  onToggle: () => void;
  currentTier: PremiumTier;
  index: number;
  getLabel: (key: string) => string;
}

export default function ToolRow({
  tool,
  isExpanded,
  onToggle,
  currentTier,
  index,
  getLabel,
}: ToolRowProps) {
  const style = tierStyles[tool.minTier];
  const hasFeatures = tool.features.length > 0;

  return (
    <>
      <motion.tr
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.03 }}
        onClick={() => hasFeatures && onToggle()}
        className={`
          ${index % 2 === 0 ? 'bg-zinc-800/20' : 'bg-zinc-800/40'}
          ${hasFeatures ? 'cursor-pointer' : ''}
          hover:bg-zinc-700/30 transition-colors group
        `}
      >
        <td className="px-4 py-3 text-sm text-zinc-300">
          <div className="flex items-center gap-2">
            {/* Expand/Collapse icon */}
            {hasFeatures && (
              <motion.div
                animate={{ rotate: isExpanded ? 90 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <ChevronRight className={`w-4 h-4 ${isExpanded ? 'text-cyan-400' : 'text-zinc-500'}`} />
              </motion.div>
            )}

            {/* Tool indicator */}
            <span className={`inline-block w-2 h-2 rounded-full flex-shrink-0 bg-gradient-to-r ${style.gradient}`} />

            {/* Tool name with link */}
            {tool.href ? (
              <Link
                href={tool.href}
                className="hover:text-cyan-400 transition-colors inline-flex items-center gap-1 group/link"
                onClick={(e) => e.stopPropagation()}
              >
                {getLabel(tool.key)}
                <ExternalLink className="w-3 h-3 opacity-0 group-hover/link:opacity-100 transition-opacity" />
              </Link>
            ) : (
              getLabel(tool.key)
            )}

            {/* Tier badge */}
            <span className={`px-1.5 py-0.5 text-[10px] font-medium rounded ${style.badge}`}>
              {tool.minTier === 'free' ? 'FREE' : tool.minTier.toUpperCase()}
            </span>

            {/* Info popup */}
            <ToolInfoPopup toolKey={tool.key} />
          </div>
        </td>

        {/* Tier values */}
        {tiers.map((tier) => (
          <TierCell
            key={tier}
            value={tool.values[tier]}
            tier={tier}
            isCurrentTier={tier === currentTier}
            isHighlighted={tier === 'pro'}
          />
        ))}
      </motion.tr>

      {/* Expanded features */}
      <AnimatePresence>
        {isExpanded && tool.features.map((feature, featureIndex) => (
          <FeatureRow
            key={feature.key}
            feature={feature}
            currentTier={currentTier}
            index={featureIndex}
            getLabel={getLabel}
          />
        ))}
      </AnimatePresence>
    </>
  );
}

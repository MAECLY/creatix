'use client';

import { motion } from 'framer-motion';
import { type PremiumTier } from '@/lib/kofi';
import { type Feature, tiers } from './types';
import TierCell from './TierCell';

interface FeatureRowProps {
  feature: Feature;
  currentTier: PremiumTier;
  index: number;
  getLabel: (key: string) => string;
}

export default function FeatureRow({
  feature,
  currentTier,
  index,
  getLabel,
}: FeatureRowProps) {
  return (
    <motion.tr
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.2, delay: index * 0.05 }}
      className={`${index % 2 === 0 ? 'bg-zinc-800/10' : 'bg-zinc-800/20'}`}
    >
      <td className="px-4 py-2 text-sm text-zinc-400 pl-12">
        <div className="flex items-center gap-2">
          <span className="text-zinc-600">└</span>
          {getLabel(feature.key)}
        </div>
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
  );
}

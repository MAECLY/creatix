'use client';

import { motion } from 'framer-motion';
import { Check, X, Infinity } from 'lucide-react';
import { type PremiumTier } from '@/lib/kofi';
import { type FeatureValue, tierStyles } from './types';

interface TierCellProps {
  value: FeatureValue;
  tier: PremiumTier;
  isCurrentTier?: boolean;
  isHighlighted?: boolean;
}

export default function TierCell({
  value,
  tier,
  isCurrentTier = false,
  isHighlighted = false,
}: TierCellProps) {
  const style = tierStyles[tier];

  const renderValue = () => {
    if (typeof value === 'boolean') {
      return value ? (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 25 }}
        >
          <Check className="w-5 h-5 text-green-500 mx-auto" />
        </motion.div>
      ) : (
        <X className="w-5 h-5 text-zinc-600 mx-auto" />
      );
    }

    if (typeof value === 'number') {
      if (value === -1) {
        return (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`font-bold ${style.text}`}
          >
            <Infinity className="w-5 h-5 mx-auto" />
          </motion.div>
        );
      }
      if (value === 0) {
        return <span className="text-zinc-600">-</span>;
      }
      return (
        <motion.span
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className={`font-semibold ${style.text}`}
        >
          {value}
        </motion.span>
      );
    }

    return <span className="text-zinc-300 text-sm">{value}</span>;
  };

  return (
    <td
      className={`
        px-4 py-3 text-center transition-colors
        ${isCurrentTier ? 'bg-cyan-500/10' : ''}
        ${isHighlighted ? `${style.bg} border-x border-purple-500/20` : ''}
      `}
    >
      {renderValue()}
    </td>
  );
}

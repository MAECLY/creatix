'use client';

import { type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { type PremiumTier } from '@/lib/kofi';

interface GlassCardProps {
  tier: PremiumTier;
  isHighlighted?: boolean;
  isCurrentPlan?: boolean;
  isAnimatedHighlight?: boolean;
  children: ReactNode;
  id?: string;
}

const tierGlowColors: Record<PremiumTier, { glow: string; border: string; shadow: string }> = {
  free: {
    glow: 'hover:border-zinc-500/30',
    border: 'border-zinc-700/50',
    shadow: 'hover:shadow-zinc-500/10',
  },
  supporter: {
    glow: 'hover:border-cyan-500/40',
    border: 'border-cyan-500/20',
    shadow: 'hover:shadow-cyan-500/20',
  },
  pro: {
    glow: 'hover:border-purple-500/40',
    border: 'border-purple-500/20',
    shadow: 'hover:shadow-purple-500/25',
  },
  vip: {
    glow: 'hover:border-amber-500/40',
    border: 'border-amber-500/20',
    shadow: 'hover:shadow-amber-500/25',
  },
};

export default function GlassCard({
  tier,
  isHighlighted = false,
  isCurrentPlan = false,
  isAnimatedHighlight = false,
  children,
  id,
}: GlassCardProps) {
  const colors = tierGlowColors[tier];

  return (
    <motion.div
      id={id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      whileHover={{ scale: 1.02 }}
      className={`
        relative flex flex-col overflow-visible
        bg-zinc-900/40 backdrop-blur-xl
        border ${isHighlighted ? colors.border : 'border-white/10'}
        rounded-2xl
        shadow-xl shadow-black/20
        ${colors.glow} ${colors.shadow}
        transition-all duration-300
        ${isCurrentPlan ? 'ring-2 ring-cyan-500 ring-offset-2 ring-offset-zinc-900' : ''}
        ${isAnimatedHighlight ? 'animate-pulse-highlight ring-2 ring-cyan-400 ring-offset-2 ring-offset-zinc-900' : ''}
        ${isHighlighted ? 'scale-[1.02] shadow-2xl' : ''}
      `}
    >
      {/* Glassmorphism gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/[0.07] via-transparent to-transparent pointer-events-none" />

      {/* Inner glow effect for highlighted cards */}
      {isHighlighted && (
        <div className="absolute inset-0 bg-gradient-to-t from-purple-500/5 via-transparent to-transparent pointer-events-none" />
      )}

      {/* Content */}
      <div className="relative z-10 flex flex-col h-full p-6">
        {children}
      </div>
    </motion.div>
  );
}

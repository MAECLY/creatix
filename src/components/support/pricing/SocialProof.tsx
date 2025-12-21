'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Users, TrendingUp, Zap } from 'lucide-react';
import { type PremiumTier } from '@/lib/kofi';

interface SocialProofProps {
  tier: PremiumTier;
}

// Counter animation hook
function useCountUp(end: number, duration: number = 1500): number {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime: number | null = null;
    let animationFrame: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);

      // Easing function for smooth animation
      const easeOut = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(easeOut * end));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [end, duration]);

  return count;
}

const tierData: Record<PremiumTier, { userCount: number; savingsKey: string; savingsValue?: string }> = {
  free: {
    userCount: 5000,
    savingsKey: 'freeUsers',
  },
  supporter: {
    userCount: 500,
    savingsKey: 'supporterUsers',
    savingsValue: '0.10',
  },
  pro: {
    userCount: 0, // Uses special text instead
    savingsKey: 'proUsers',
    savingsValue: '70',
  },
  vip: {
    userCount: 100,
    savingsKey: 'vipUsers',
    savingsValue: '0.27',
  },
};

const tierColors: Record<PremiumTier, { bg: string; text: string; icon: string }> = {
  free: {
    bg: 'bg-zinc-800/50',
    text: 'text-zinc-400',
    icon: 'text-zinc-500',
  },
  supporter: {
    bg: 'bg-cyan-500/10',
    text: 'text-cyan-400',
    icon: 'text-cyan-500',
  },
  pro: {
    bg: 'bg-purple-500/10',
    text: 'text-purple-400',
    icon: 'text-purple-500',
  },
  vip: {
    bg: 'bg-amber-500/10',
    text: 'text-amber-400',
    icon: 'text-amber-500',
  },
};

export default function SocialProof({ tier }: SocialProofProps) {
  const t = useTranslations('support');
  const data = tierData[tier];
  const colors = tierColors[tier];
  const animatedCount = useCountUp(data.userCount);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.4 }}
      className={`
        rounded-xl p-3 mb-4
        ${colors.bg}
        border border-white/5
      `}
    >
      {/* User counter */}
      <div className="flex items-center gap-2 mb-2">
        <Users className={`w-4 h-4 ${colors.icon}`} />
        <span className={`text-sm font-medium ${colors.text}`}>
          {tier === 'pro' ? (
            t('socialProof.proUsers')
          ) : (
            t(`socialProof.${data.savingsKey}`, { count: animatedCount.toLocaleString() })
          )}
        </span>
      </div>

      {/* Savings indicator */}
      {tier !== 'free' && data.savingsValue && (
        <div className="flex items-center gap-2">
          {tier === 'pro' ? (
            <>
              <TrendingUp className={`w-4 h-4 ${colors.icon}`} />
              <span className="text-xs text-zinc-400">
                {t('socialProof.savingsVsCompetitors', { percent: data.savingsValue })}
              </span>
            </>
          ) : tier === 'vip' ? (
            <>
              <Zap className={`w-4 h-4 ${colors.icon}`} />
              <span className="text-xs text-zinc-400">
                {t('socialProof.bestValue', { amount: data.savingsValue })}
              </span>
            </>
          ) : (
            <>
              <Zap className={`w-4 h-4 ${colors.icon}`} />
              <span className="text-xs text-zinc-400">
                {t('socialProof.savingsPerDay', { amount: data.savingsValue })}
              </span>
            </>
          )}
        </div>
      )}
    </motion.div>
  );
}

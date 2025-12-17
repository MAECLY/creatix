'use client';

import { useTranslations } from 'next-intl';
import type { PatternStats } from '@/types/titleGenerator';

interface PatternCardProps {
  title: string;
  icon: React.ReactNode;
  stats: PatternStats;
  channelAvgViews: number;
}

export function PatternCard({
  title,
  icon,
  stats,
  channelAvgViews: _channelAvgViews,
}: PatternCardProps) {
  const t = useTranslations('tools.titleGenerator');

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    }
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toLocaleString();
  };

  const performanceDiff = Math.round((stats.performanceMultiplier - 1) * 100);
  const isPositive = performanceDiff > 0;
  const isNeutral = performanceDiff === 0;

  return (
    <div className="bg-zinc-800/50 rounded-xl border border-zinc-700/50 p-4 hover:border-zinc-600/50 transition-colors">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-zinc-700/50 rounded-lg text-cyan-400">
            {icon}
          </div>
          <h4 className="font-medium text-white">{title}</h4>
        </div>
        <span
          className={`px-2 py-0.5 rounded-full text-xs font-medium ${
            isPositive
              ? 'bg-green-500/20 text-green-400'
              : isNeutral
              ? 'bg-zinc-500/20 text-zinc-400'
              : 'bg-amber-500/20 text-amber-400'
          }`}
        >
          {isPositive ? '+' : ''}
          {performanceDiff}%
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-zinc-500 text-xs mb-1">{t('patterns.count')}</p>
          <p className="text-white font-semibold">
            {stats.count}{' '}
            <span className="text-zinc-400 text-sm font-normal">
              ({stats.percentage}%)
            </span>
          </p>
        </div>
        <div>
          <p className="text-zinc-500 text-xs mb-1">{t('patterns.avgViews')}</p>
          <p className="text-white font-semibold">{formatNumber(stats.avgViews)}</p>
        </div>
      </div>

      {stats.count > 0 && (
        <div className="mt-3 pt-3 border-t border-zinc-700/50">
          <p className="text-xs text-zinc-400">
            {isPositive
              ? t('patterns.betterThanAvg', { percent: performanceDiff })
              : isNeutral
              ? t('patterns.sameAsAvg')
              : t('patterns.belowAvg', { percent: Math.abs(performanceDiff) })}
          </p>
        </div>
      )}
    </div>
  );
}

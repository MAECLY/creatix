'use client';

import { useTranslations } from 'next-intl';
import type { RevenueEstimate } from '@/types/revenue';

interface RevenueBreakdownCardProps {
  estimate: RevenueEstimate;
}

export function RevenueBreakdownCard({ estimate }: RevenueBreakdownCardProps) {
  const t = useTranslations('tools.revenueCalculator');

  const formatMultiplier = (value: number) => {
    if (value >= 1) {
      return `+${Math.round((value - 1) * 100)}%`;
    }
    return `-${Math.round((1 - value) * 100)}%`;
  };

  const getMultiplierColor = (value: number) => {
    if (value > 1.2) return 'text-green-400';
    if (value > 0.9) return 'text-zinc-400';
    if (value > 0.5) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <div className="bg-zinc-800/50 rounded-xl border border-zinc-700/50 p-5">
      <h3 className="text-lg font-semibold text-white mb-4">
        {t('breakdown.title')}
      </h3>

      <div className="space-y-4">
        {/* Base CPM */}
        <div className="flex justify-between items-center pb-3 border-b border-zinc-700/50">
          <span className="text-zinc-400">{t('breakdown.baseCPM')}</span>
          <span className="text-white font-medium">
            ${estimate.baseCPM.toFixed(2)}
          </span>
        </div>

        {/* Multipliers */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-zinc-400">{t('breakdown.country')}</span>
            <span className={getMultiplierColor(estimate.breakdown.countryMultiplier)}>
              {formatMultiplier(estimate.breakdown.countryMultiplier)}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-zinc-400">{t('breakdown.niche')}</span>
            <span className={getMultiplierColor(estimate.breakdown.nicheMultiplier)}>
              {formatMultiplier(estimate.breakdown.nicheMultiplier)}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-zinc-400">{t('breakdown.format')}</span>
            <span className={getMultiplierColor(estimate.breakdown.formatMultiplier)}>
              {formatMultiplier(estimate.breakdown.formatMultiplier)}
            </span>
          </div>

          {estimate.breakdown.seasonalMultiplier !== undefined && (
            <div className="flex justify-between items-center">
              <span className="text-zinc-400">{t('breakdown.seasonal')}</span>
              <span className={getMultiplierColor(estimate.breakdown.seasonalMultiplier)}>
                {formatMultiplier(estimate.breakdown.seasonalMultiplier)}
              </span>
            </div>
          )}
        </div>

        {/* Final CPM */}
        <div className="flex justify-between items-center pt-3 border-t border-zinc-700/50">
          <span className="text-zinc-400">{t('breakdown.adjustedCPM')}</span>
          <span className="text-cyan-400 font-semibold">
            ${estimate.adjustedCPM.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Info note */}
      <div className="mt-4 p-3 bg-zinc-900/50 rounded-lg">
        <p className="text-xs text-zinc-500">
          {t('breakdown.note')}
        </p>
      </div>
    </div>
  );
}

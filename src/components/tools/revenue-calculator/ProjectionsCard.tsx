'use client';

import { useTranslations } from 'next-intl';
import type { ChannelRevenueAnalysis } from '@/types/revenue';

interface ProjectionsCardProps {
  projections: ChannelRevenueAnalysis['projections'];
  growthRate: number;
}

export function ProjectionsCard({ projections, growthRate }: ProjectionsCardProps) {
  const t = useTranslations('tools.revenueCalculator');

  const formatCurrency = (amount: number) => {
    if (amount >= 1000) {
      return `$${(amount / 1000).toFixed(1)}K`;
    }
    return `$${amount.toFixed(0)}`;
  };

  const formatViews = (views: number) => {
    if (views >= 1000000) {
      return `${(views / 1000000).toFixed(1)}M`;
    }
    if (views >= 1000) {
      return `${(views / 1000).toFixed(0)}K`;
    }
    return views.toString();
  };

  const periods = [
    { key: 'threeMonth', data: projections.threeMonth, label: t('projections.period_threeMonth') },
    { key: 'sixMonth', data: projections.sixMonth, label: t('projections.period_sixMonth') },
    { key: 'twelveMonth', data: projections.twelveMonth, label: t('projections.period_twelveMonth') },
  ];

  return (
    <div className="bg-zinc-800/50 rounded-xl border border-zinc-700/50 p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <svg
            className="w-5 h-5 text-blue-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
            />
          </svg>
          <h3 className="text-lg font-semibold text-white">
            {t('projections.title')}
          </h3>
        </div>
        {growthRate !== 0 && (
          <span
            className={`text-sm px-2 py-1 rounded-full ${
              growthRate > 0
                ? 'bg-green-500/20 text-green-400'
                : 'bg-red-500/20 text-red-400'
            }`}
          >
            {growthRate > 0 ? '+' : ''}
            {growthRate}% {t('projections.growthRate')}
          </span>
        )}
      </div>

      <div className="grid grid-cols-3 gap-4">
        {periods.map(({ key, data, label }) => (
          <div
            key={key}
            className="p-4 bg-zinc-900/50 rounded-lg text-center"
          >
            <p className="text-xs text-zinc-500 mb-2">{label}</p>
            <p className="text-2xl font-bold text-white mb-1">
              {formatCurrency(data.estimatedRevenue.mid)}
            </p>
            <p className="text-xs text-zinc-400">
              {formatCurrency(data.estimatedRevenue.low)} -{' '}
              {formatCurrency(data.estimatedRevenue.high)}
            </p>
            <p className="text-xs text-zinc-500 mt-2">
              {formatViews(data.estimatedViews)} {t('projections.views')}
            </p>
          </div>
        ))}
      </div>

      {/* Projection Chart */}
      <div className="mt-4 h-32 flex items-end justify-between gap-2">
        {periods.map(({ key, data }, index) => {
          const maxRevenue = projections.twelveMonth.estimatedRevenue.high;
          const height = (data.estimatedRevenue.mid / maxRevenue) * 100;

          return (
            <div key={key} className="flex-1 flex flex-col items-center">
              <div
                className="w-full bg-gradient-to-t from-cyan-600 to-cyan-400 rounded-t-lg transition-all duration-500"
                style={{ height: `${Math.max(height, 10)}%` }}
              />
              <span className="text-xs text-zinc-500 mt-2">
                {index === 0 ? '3m' : index === 1 ? '6m' : '12m'}
              </span>
            </div>
          );
        })}
      </div>

      {/* Note */}
      <p className="text-xs text-zinc-500 mt-4 text-center">
        {t('projections.note')}
      </p>
    </div>
  );
}

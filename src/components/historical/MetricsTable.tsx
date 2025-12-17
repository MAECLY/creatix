'use client';

import { useTranslations } from 'next-intl';
import { format, parse } from 'date-fns';
import { es, enUS } from 'date-fns/locale';
import { useLocale } from 'next-intl';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import type { MonthlySnapshot } from '@/app/api/historical/route';
import type { PremiumTier } from '@/lib/kofi';

interface MetricsTableProps {
  snapshots: MonthlySnapshot[];
  tier: PremiumTier;
}

export default function MetricsTable({ snapshots, tier }: MetricsTableProps) {
  const t = useTranslations('historical');
  const locale = useLocale();
  const dateLocale = locale === 'es' ? es : enUS;

  const isVip = tier === 'vip';

  const formatMonth = (monthKey: string) => {
    const date = parse(monthKey, 'yyyy-MM', new Date());
    return format(date, 'MMM yyyy', { locale: dateLocale });
  };

  const formatNumber = (value: number) => {
    if (value >= 1_000_000) {
      return `${(value / 1_000_000).toFixed(2)}M`;
    }
    if (value >= 1_000) {
      return `${(value / 1_000).toFixed(1)}K`;
    }
    return value.toLocaleString();
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    if (minutes >= 60) {
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      return `${hours}h ${mins}m`;
    }
    return `${minutes}m`;
  };

  // Sort snapshots chronologically (oldest first for table display)
  const sortedSnapshots = [...snapshots].sort((a, b) =>
    a.month_key.localeCompare(b.month_key)
  );

  // Calculate change percentage between consecutive months
  const getChange = (current: number, previous: number) => {
    if (previous === 0) return null;
    return ((current - previous) / previous) * 100;
  };

  const renderChange = (change: number | null) => {
    if (change === null) return <Minus className="w-4 h-4 text-zinc-500" />;

    if (change > 0) {
      return (
        <span className="flex items-center gap-1 text-green-400 text-xs">
          <TrendingUp className="w-3 h-3" />
          +{change.toFixed(1)}%
        </span>
      );
    }
    if (change < 0) {
      return (
        <span className="flex items-center gap-1 text-red-400 text-xs">
          <TrendingDown className="w-3 h-3" />
          {change.toFixed(1)}%
        </span>
      );
    }
    return <span className="text-zinc-500 text-xs">0%</span>;
  };

  return (
    <div className="bg-zinc-800/50 rounded-xl border border-zinc-700 overflow-hidden">
      <div className="p-4 border-b border-zinc-700">
        <h3 className="text-lg font-semibold text-zinc-100">{t('metricsTable')}</h3>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-zinc-800">
              <th className="px-4 py-3 text-left text-zinc-400 font-medium">{t('month')}</th>
              <th className="px-4 py-3 text-right text-zinc-400 font-medium">{t('metrics.videos')}</th>
              <th className="px-4 py-3 text-right text-zinc-400 font-medium">{t('metrics.totalViews')}</th>
              <th className="px-4 py-3 text-right text-zinc-400 font-medium">{t('metrics.avgViews')}</th>
              <th className="px-4 py-3 text-right text-zinc-400 font-medium">{t('metrics.avgDuration')}</th>
              {isVip && (
                <>
                  <th className="px-4 py-3 text-right text-zinc-400 font-medium">{t('metrics.shorts')}</th>
                  <th className="px-4 py-3 text-right text-zinc-400 font-medium">{t('metrics.engagement')}</th>
                  <th className="px-4 py-3 text-right text-zinc-400 font-medium">{t('metrics.topVideo')}</th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {sortedSnapshots.map((snapshot, index) => {
              const prevSnapshot = index > 0 ? sortedSnapshots[index - 1] : null;

              return (
                <tr
                  key={snapshot.month_key}
                  className="border-t border-zinc-700/50 hover:bg-zinc-700/30 transition-colors"
                >
                  <td className="px-4 py-3 text-zinc-100 font-medium capitalize">
                    {formatMonth(snapshot.month_key)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex flex-col items-end">
                      <span className="text-zinc-100">{snapshot.video_count}</span>
                      {prevSnapshot && renderChange(getChange(snapshot.video_count, prevSnapshot.video_count))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex flex-col items-end">
                      <span className="text-zinc-100">{formatNumber(snapshot.total_views)}</span>
                      {prevSnapshot && renderChange(getChange(snapshot.total_views, prevSnapshot.total_views))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex flex-col items-end">
                      <span className="text-zinc-100">{formatNumber(snapshot.avg_views)}</span>
                      {prevSnapshot && renderChange(getChange(snapshot.avg_views, prevSnapshot.avg_views))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right text-zinc-100">
                    {formatDuration(snapshot.avg_duration)}
                  </td>
                  {isVip && (
                    <>
                      <td className="px-4 py-3 text-right">
                        <div className="flex flex-col items-end">
                          <span className="text-zinc-100">{snapshot.shorts_count}</span>
                          <span className="text-xs text-zinc-500">
                            ({Math.round((snapshot.shorts_count / (snapshot.video_count || 1)) * 100)}%)
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex flex-col items-end">
                          <span className="text-zinc-100">{snapshot.engagement_rate.toFixed(2)}%</span>
                          {prevSnapshot && renderChange(getChange(snapshot.engagement_rate, prevSnapshot.engagement_rate))}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right text-zinc-100">
                        {formatNumber(snapshot.top_video_views)}
                      </td>
                    </>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

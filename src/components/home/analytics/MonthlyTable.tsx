'use client';

import { useTranslations } from 'next-intl';
import { MonthlyStats, formatDuration } from '@/lib/youtube';
import { format, parse } from 'date-fns';
import { useLocaleFormat } from '@/hooks/useLocaleFormat';

interface MonthlyTableProps {
  data: Record<string, MonthlyStats>;
}

export default function MonthlyTable({ data }: MonthlyTableProps) {
  const t = useTranslations('table');
  const { formatNumber, dateLocale } = useLocaleFormat();
  const sortedMonths = Object.entries(data).sort(([a], [b]) => b.localeCompare(a));

  return (
    <div className="bg-zinc-800/50 rounded-2xl border border-zinc-700/50 overflow-hidden">
      <div className="p-4 border-b border-zinc-700/50">
        <h3 className="text-lg font-semibold text-zinc-200">{t('monthlyTitle')}</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-zinc-900/50">
              <th className="px-4 py-3 text-left text-sm font-medium text-zinc-400">{t('month')}</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-zinc-400">{t('count')}</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-zinc-400">{t('totalViews')}</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-zinc-400">{t('avgViews')}</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-zinc-400">{t('totalDuration')}</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-zinc-400">{t('avgDuration')}</th>
            </tr>
          </thead>
          <tbody>
            {sortedMonths.map(([month, stats]) => {
              const date = parse(month, 'yyyy-MM', new Date());
              const monthName = format(date, 'MMMM yyyy', { locale: dateLocale });

              return (
                <tr
                  key={month}
                  className="border-t border-zinc-700/30 hover:bg-zinc-700/30 transition-colors"
                >
                  <td className="px-4 py-3 text-sm text-zinc-200 capitalize">{monthName}</td>
                  <td className="px-4 py-3 text-right text-sm text-cyan-400 font-medium">
                    {stats.count}
                  </td>
                  <td className="px-4 py-3 text-right text-sm text-zinc-300">
                    {formatNumber(stats.totalViews)}
                  </td>
                  <td className="px-4 py-3 text-right text-sm text-zinc-400">
                    {formatNumber(Math.round(stats.avgViews))}
                  </td>
                  <td className="px-4 py-3 text-right text-sm text-zinc-300">
                    {formatDuration(stats.totalDuration)}
                  </td>
                  <td className="px-4 py-3 text-right text-sm text-zinc-400">
                    {formatDuration(Math.round(stats.avgDuration))}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

'use client';

import { motion } from 'framer-motion';
import { Trophy, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { EnhancedChannelData, formatNumber, formatPercentage, CHANNEL_COLORS } from '@/types/compare';

interface MetricsTableProps {
  channels: EnhancedChannelData[];
}

interface MetricRow {
  labelKey: string;
  key: string;
  getValue: (ch: EnhancedChannelData) => number;
  format: (value: number) => string;
  higherIsBetter: boolean;
}

const METRICS: MetricRow[] = [
  {
    labelKey: 'subscribers',
    key: 'subscribers',
    getValue: (ch) => ch.subscriberCount,
    format: formatNumber,
    higherIsBetter: true,
  },
  {
    labelKey: 'totalVideos',
    key: 'videos',
    getValue: (ch) => ch.videoCount,
    format: formatNumber,
    higherIsBetter: true,
  },
  {
    labelKey: 'totalViews',
    key: 'views',
    getValue: (ch) => ch.viewCount,
    format: formatNumber,
    higherIsBetter: true,
  },
  {
    labelKey: 'avgViewsVideo',
    key: 'avgViews',
    getValue: (ch) => ch.avgViewsPerVideo,
    format: formatNumber,
    higherIsBetter: true,
  },
  {
    labelKey: 'engagementRate',
    key: 'engagement',
    getValue: (ch) => ch.engagementRate,
    format: (v) => v.toFixed(2) + '%',
    higherIsBetter: true,
  },
  {
    labelKey: 'uploadFrequency',
    key: 'uploadFreq',
    getValue: (ch) => ch.uploadFrequency,
    format: (v) => v.toFixed(1) + '/mo',
    higherIsBetter: true,
  },
  {
    labelKey: 'channelAge',
    key: 'age',
    getValue: (ch) => ch.channelAgeMonths,
    format: (v) => {
      if (v >= 12) {
        const years = Math.floor(v / 12);
        return `${years} yr${years > 1 ? 's' : ''}`;
      }
      return `${v} mo`;
    },
    higherIsBetter: false,
  },
  {
    labelKey: 'shortsPercent',
    key: 'shorts',
    getValue: (ch) => ch.shortsPercentage,
    format: (v) => v + '%',
    higherIsBetter: false,
  },
];

export default function MetricsTable({ channels }: MetricsTableProps) {
  const t = useTranslations('comparePage.metricsTable');
  const getWinner = (metric: MetricRow): number | null => {
    if (channels.length < 2) return null;

    const values = channels.map((ch) => metric.getValue(ch));
    const maxValue = Math.max(...values);
    const minValue = Math.min(...values);

    // No winner if all values are the same
    if (maxValue === minValue) return null;

    const winnerValue = metric.higherIsBetter ? maxValue : minValue;
    return values.indexOf(winnerValue);
  };

  const getDifference = (metric: MetricRow): { value: number; isPositive: boolean } | null => {
    if (channels.length !== 2) return null;

    const val1 = metric.getValue(channels[0]);
    const val2 = metric.getValue(channels[1]);

    if (val2 === 0) return null;

    const diff = ((val1 - val2) / val2) * 100;
    return {
      value: Math.abs(diff),
      isPositive: metric.higherIsBetter ? diff > 0 : diff < 0,
    };
  };

  return (
    <div className="bg-zinc-800/50 rounded-2xl border border-zinc-700/50 overflow-hidden">
      <div className="p-5 border-b border-zinc-700/50">
        <h3 className="text-lg font-semibold text-zinc-100">{t('title')}</h3>
        <p className="text-sm text-zinc-400 mt-1">{t('subtitle')}</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-zinc-800/80">
              <th className="text-left text-sm font-medium text-zinc-400 px-5 py-3">{t('metric')}</th>
              {channels.map((ch, i) => (
                <th key={ch.id} className="text-center text-sm font-medium px-5 py-3">
                  <div className="flex items-center justify-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: CHANNEL_COLORS[i % CHANNEL_COLORS.length] }}
                    />
                    <span className="text-zinc-100">
                      {ch.title.length > 15 ? ch.title.substring(0, 15) + '...' : ch.title}
                    </span>
                  </div>
                </th>
              ))}
              {channels.length === 2 && (
                <th className="text-center text-sm font-medium text-zinc-400 px-5 py-3">{t('diff')}</th>
              )}
              <th className="text-center text-sm font-medium text-zinc-400 px-5 py-3">{t('winner')}</th>
            </tr>
          </thead>
          <tbody>
            {METRICS.map((metric, rowIndex) => {
              const winner = getWinner(metric);
              const diff = getDifference(metric);

              return (
                <motion.tr
                  key={metric.key}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: rowIndex * 0.05 }}
                  className="border-t border-zinc-700/30 hover:bg-zinc-700/20 transition-colors"
                >
                  <td className="px-5 py-4 text-sm font-medium text-zinc-300">{t(metric.labelKey)}</td>
                  {channels.map((ch, i) => {
                    const isWinner = winner === i;
                    return (
                      <td key={ch.id} className="px-5 py-4 text-center">
                        <span
                          className={`text-sm font-semibold ${
                            isWinner ? 'text-cyan-400' : 'text-zinc-100'
                          }`}
                        >
                          {metric.format(metric.getValue(ch))}
                        </span>
                      </td>
                    );
                  })}
                  {channels.length === 2 && (
                    <td className="px-5 py-4 text-center">
                      {diff && (
                        <div
                          className={`inline-flex items-center gap-1 text-sm font-medium ${
                            diff.isPositive ? 'text-green-400' : 'text-red-400'
                          }`}
                        >
                          {diff.isPositive ? (
                            <TrendingUp className="w-4 h-4" />
                          ) : (
                            <TrendingDown className="w-4 h-4" />
                          )}
                          {formatPercentage(diff.value)}
                        </div>
                      )}
                      {!diff && <Minus className="w-4 h-4 text-zinc-500 mx-auto" />}
                    </td>
                  )}
                  <td className="px-5 py-4 text-center">
                    {winner !== null ? (
                      <div className="flex items-center justify-center gap-1">
                        <Trophy className="w-4 h-4 text-yellow-500" />
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: CHANNEL_COLORS[winner % CHANNEL_COLORS.length] }}
                        />
                      </div>
                    ) : (
                      <span className="text-zinc-500 text-sm">{t('tie')}</span>
                    )}
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Summary row */}
      <div className="p-5 border-t border-zinc-700/50 bg-zinc-800/30">
        <div className="flex flex-wrap items-center justify-center gap-6">
          {channels.map((ch, i) => {
            const wins = METRICS.filter((m) => getWinner(m) === i).length;
            return (
              <div key={ch.id} className="flex items-center gap-2">
                <div
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: CHANNEL_COLORS[i % CHANNEL_COLORS.length] }}
                />
                <span className="text-sm text-zinc-300">
                  {ch.title.length > 12 ? ch.title.substring(0, 12) + '...' : ch.title}:
                </span>
                <span className="text-sm font-bold text-cyan-400">{wins} {t('wins')}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

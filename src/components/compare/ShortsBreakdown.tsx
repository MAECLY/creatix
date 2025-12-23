'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
} from 'recharts';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Zap, Film, Eye, ThumbsUp } from 'lucide-react';
import { EnhancedChannelData, formatNumber, CHANNEL_COLORS } from '@/types/compare';

interface ShortsBreakdownProps {
  channels: EnhancedChannelData[];
}

export default function ShortsBreakdown({ channels }: ShortsBreakdownProps) {
  const t = useTranslations('comparePage.shortsBreakdown');
  // Prepare comparison data
  const shortsData = channels.map((ch, i) => ({
    name: ch.title.length > 12 ? ch.title.substring(0, 12) + '...' : ch.title,
    shorts: ch.shortsCount,
    longs: ch.longsCount,
    shortsPercentage: ch.shortsPercentage,
    color: CHANNEL_COLORS[i % CHANNEL_COLORS.length],
  }));

  const avgViewsData = channels.map((ch, i) => ({
    name: ch.title.length > 12 ? ch.title.substring(0, 12) + '...' : ch.title,
    shortsAvg: ch.shortsViewsAvg,
    longsAvg: ch.longsViewsAvg,
    color: CHANNEL_COLORS[i % CHANNEL_COLORS.length],
  }));

  return (
    <div className="bg-zinc-800/50 rounded-2xl border border-zinc-700/50 overflow-hidden">
      <div className="p-5 border-b border-zinc-700/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
            <Zap className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-zinc-100">{t('title')}</h3>
            <p className="text-sm text-zinc-400">{t('subtitle')}</p>
          </div>
        </div>
      </div>

      <div className="p-5 space-y-8">
        {/* Channel Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {channels.map((ch, i) => (
            <motion.div
              key={ch.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-zinc-900/50 rounded-xl p-4 border border-zinc-700/30"
            >
              <div className="flex items-center gap-2 mb-4">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: CHANNEL_COLORS[i % CHANNEL_COLORS.length] }}
                />
                <h4 className="text-sm font-medium text-zinc-200 truncate">{ch.title}</h4>
              </div>

              {/* Mini Pie Chart */}
              <div className="flex items-center gap-4">
                <div className="w-24 h-24">
                  <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Shorts', value: ch.shortsCount, color: '#a855f7' },
                          { name: 'Long', value: ch.longsCount, color: '#3b82f6' },
                        ]}
                        cx="50%"
                        cy="50%"
                        innerRadius={25}
                        outerRadius={40}
                        dataKey="value"
                      >
                        <Cell fill="#a855f7" />
                        <Cell fill="#3b82f6" />
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="flex-1 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-purple-400" />
                      <span className="text-xs text-zinc-400">{t('shorts')}</span>
                    </div>
                    <span className="text-sm font-bold text-zinc-100">{ch.shortsPercentage}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Film className="w-4 h-4 text-blue-400" />
                      <span className="text-xs text-zinc-400">{t('longForm')}</span>
                    </div>
                    <span className="text-sm font-bold text-zinc-100">{100 - ch.shortsPercentage}%</span>
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="mt-4 pt-4 border-t border-zinc-700/30 grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center gap-1 text-zinc-400 mb-1">
                    <Eye className="w-3 h-3" />
                    <span className="text-xs">{t('shortsAvg')}</span>
                  </div>
                  <p className="text-sm font-semibold text-purple-400">
                    {formatNumber(ch.shortsViewsAvg)}
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-1 text-zinc-400 mb-1">
                    <Eye className="w-3 h-3" />
                    <span className="text-xs">{t('longAvg')}</span>
                  </div>
                  <p className="text-sm font-semibold text-blue-400">
                    {formatNumber(ch.longsViewsAvg)}
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-1 text-zinc-400 mb-1">
                    <ThumbsUp className="w-3 h-3" />
                    <span className="text-xs">{t('shortsEng')}</span>
                  </div>
                  <p className="text-sm font-semibold text-purple-400">
                    {ch.shortsEngagementRate.toFixed(2)}%
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-1 text-zinc-400 mb-1">
                    <ThumbsUp className="w-3 h-3" />
                    <span className="text-xs">{t('longEng')}</span>
                  </div>
                  <p className="text-sm font-semibold text-blue-400">
                    {ch.longsEngagementRate.toFixed(2)}%
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Comparison Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Content Distribution */}
          <div className="bg-zinc-900/30 rounded-xl p-4">
            <h4 className="text-sm font-medium text-zinc-300 mb-4">{t('contentDistribution')}</h4>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={shortsData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
                <XAxis type="number" tick={{ fill: '#a1a1aa', fontSize: 11 }} />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={{ fill: '#a1a1aa', fontSize: 11 }}
                  width={80}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#27272a', border: '1px solid #3f3f46' }}
                  labelStyle={{ color: '#f4f4f5' }}
                />
                <Bar dataKey="shorts" name="Shorts" fill="#a855f7" stackId="stack" />
                <Bar dataKey="longs" name="Long-form" fill="#3b82f6" stackId="stack" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Average Views by Type */}
          <div className="bg-zinc-900/30 rounded-xl p-4">
            <h4 className="text-sm font-medium text-zinc-300 mb-4">{t('avgViewsByType')}</h4>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={avgViewsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
                <XAxis dataKey="name" tick={{ fill: '#a1a1aa', fontSize: 11 }} />
                <YAxis tick={{ fill: '#a1a1aa', fontSize: 11 }} tickFormatter={formatNumber} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#27272a', border: '1px solid #3f3f46' }}
                  labelStyle={{ color: '#f4f4f5' }}
                  formatter={(value) => formatNumber(value as number)}
                />
                <Bar dataKey="shortsAvg" name="Shorts Avg" fill="#a855f7" radius={[4, 4, 0, 0]} />
                <Bar dataKey="longsAvg" name="Long Avg" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Insights */}
        <div className="bg-gradient-to-r from-purple-500/10 to-blue-500/10 rounded-xl p-4 border border-purple-500/20">
          <h4 className="text-sm font-medium text-zinc-200 mb-2">{t('keyInsights')}</h4>
          <ul className="space-y-2 text-sm text-zinc-400">
            {channels.length >= 2 && (
              <>
                <li>
                  • {channels.reduce((max, ch) => ch.shortsPercentage > max.shortsPercentage ? ch : max).title}{' '}
                  {t('highestShortsFocus')} ({Math.max(...channels.map(c => c.shortsPercentage))}%)
                </li>
                <li>
                  • {channels.reduce((max, ch) => ch.shortsViewsAvg > max.shortsViewsAvg ? ch : max).title}{' '}
                  {t('mostViewsShorts')} ({formatNumber(Math.max(...channels.map(c => c.shortsViewsAvg)))})
                </li>
                <li>
                  • {channels.reduce((max, ch) => ch.longsViewsAvg > max.longsViewsAvg ? ch : max).title}{' '}
                  {t('bestLongForm')} ({formatNumber(Math.max(...channels.map(c => c.longsViewsAvg)))})
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}

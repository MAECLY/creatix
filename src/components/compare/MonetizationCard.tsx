'use client';

import { motion } from 'framer-motion';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadialBarChart,
  RadialBar,
  Legend,
} from 'recharts';
import { useTranslations } from 'next-intl';
import {
  DollarSign,
  TrendingUp,
  Heart,
  Sparkles,
  BadgeCheck,
  ArrowUp,
  ArrowDown,
  Minus,
  Target,
} from 'lucide-react';
import { EnhancedChannelData, formatCurrency, formatNumber, CHANNEL_COLORS } from '@/types/compare';

interface MonetizationCardProps {
  channels: EnhancedChannelData[];
}

export default function MonetizationCard({ channels }: MonetizationCardProps) {
  const t = useTranslations('comparePage.monetization');
  // Health score data for radial chart
  const healthScoreData = channels.map((ch, i) => ({
    name: ch.title.length > 12 ? ch.title.substring(0, 12) + '...' : ch.title,
    value: ch.healthScore,
    fill: CHANNEL_COLORS[i % CHANNEL_COLORS.length],
  }));

  // Revenue comparison data
  const revenueData = channels.map((ch, i) => ({
    name: ch.title.length > 10 ? ch.title.substring(0, 10) + '...' : ch.title,
    minRevenue: ch.estimatedMonthlyRevenue.min,
    maxRevenue: ch.estimatedMonthlyRevenue.max,
    avgRevenue: (ch.estimatedMonthlyRevenue.min + ch.estimatedMonthlyRevenue.max) / 2,
    color: CHANNEL_COLORS[i % CHANNEL_COLORS.length],
  }));

  const getSponsorLabel = (potential: string) => {
    switch (potential) {
      case 'very_high':
        return { label: t('veryHigh'), color: 'text-green-400', bg: 'bg-green-500/20' };
      case 'high':
        return { label: t('high'), color: 'text-emerald-400', bg: 'bg-emerald-500/20' };
      case 'medium':
        return { label: t('medium'), color: 'text-yellow-400', bg: 'bg-yellow-500/20' };
      default:
        return { label: t('low'), color: 'text-zinc-400', bg: 'bg-zinc-500/20' };
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'explosive':
        return <ArrowUp className="w-4 h-4 text-green-400" />;
      case 'growing':
        return <TrendingUp className="w-4 h-4 text-emerald-400" />;
      case 'declining':
        return <ArrowDown className="w-4 h-4 text-red-400" />;
      default:
        return <Minus className="w-4 h-4 text-zinc-400" />;
    }
  };

  const getTrendLabel = (trend: string) => {
    switch (trend) {
      case 'explosive':
        return t('explosiveGrowth');
      case 'growing':
        return t('growing');
      case 'declining':
        return t('declining');
      default:
        return t('stable');
    }
  };

  const getHealthScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-emerald-400';
    if (score >= 40) return 'text-yellow-400';
    if (score >= 20) return 'text-orange-400';
    return 'text-red-400';
  };

  return (
    <div className="bg-zinc-800/50 rounded-2xl border border-zinc-700/50 overflow-hidden">
      <div className="p-5 border-b border-zinc-700/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 flex items-center justify-center">
            <DollarSign className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-semibold text-zinc-100">{t('title')}</h3>
              <span className="text-xs bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full">VIP</span>
            </div>
            <p className="text-sm text-zinc-400">{t('subtitle')}</p>
          </div>
        </div>
      </div>

      <div className="p-5 space-y-6">
        {/* Revenue Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {channels.map((ch, i) => (
            <motion.div
              key={ch.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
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

              {/* Monthly Revenue */}
              <div className="mb-4">
                <div className="flex items-center gap-1 text-zinc-400 mb-1">
                  <DollarSign className="w-3 h-3" />
                  <span className="text-xs">{t('estMonthlyRevenue')}</span>
                </div>
                <p className="text-xl font-bold text-amber-400">
                  {formatCurrency(ch.estimatedMonthlyRevenue.min)} - {formatCurrency(ch.estimatedMonthlyRevenue.max)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* RPM */}
                <div>
                  <div className="flex items-center gap-1 text-zinc-400 mb-1">
                    <Target className="w-3 h-3" />
                    <span className="text-xs">{t('estRpm')}</span>
                  </div>
                  <p className="text-sm font-semibold text-zinc-100">
                    ${ch.estimatedRPM.toFixed(2)}
                  </p>
                </div>

                {/* Sponsor Potential */}
                <div>
                  <div className="flex items-center gap-1 text-zinc-400 mb-1">
                    <BadgeCheck className="w-3 h-3" />
                    <span className="text-xs">{t('sponsorPotential')}</span>
                  </div>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${getSponsorLabel(ch.sponsorPotential).bg} ${getSponsorLabel(ch.sponsorPotential).color}`}
                  >
                    {getSponsorLabel(ch.sponsorPotential).label}
                  </span>
                </div>

                {/* Health Score */}
                <div>
                  <div className="flex items-center gap-1 text-zinc-400 mb-1">
                    <Heart className="w-3 h-3" />
                    <span className="text-xs">{t('healthScore')}</span>
                  </div>
                  <p className={`text-sm font-bold ${getHealthScoreColor(ch.healthScore)}`}>
                    {ch.healthScore}/100
                  </p>
                </div>

                {/* Growth Trend */}
                <div>
                  <div className="flex items-center gap-1 text-zinc-400 mb-1">
                    {getTrendIcon(ch.growthTrend.trend)}
                    <span className="text-xs">{t('trend')}</span>
                  </div>
                  <p className="text-sm font-semibold text-zinc-100">
                    {getTrendLabel(ch.growthTrend.trend)}
                  </p>
                </div>
              </div>

              {/* Prediction */}
              <div className="mt-4 pt-4 border-t border-zinc-700/30">
                <div className="flex items-center gap-1 text-zinc-400 mb-1">
                  <Sparkles className="w-3 h-3" />
                  <span className="text-xs">{t('predictedSubs')}</span>
                </div>
                <p className="text-sm font-semibold text-cyan-400">
                  {formatNumber(ch.predictedSubsIn6Months)}
                  <span className="text-xs text-zinc-500 ml-1">
                    ({ch.growthTrend.percentageChange > 0 ? '+' : ''}
                    {ch.growthTrend.percentageChange.toFixed(1)}%)
                  </span>
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Health Score Radial Chart */}
          <div className="bg-zinc-900/30 rounded-xl p-4">
            <h4 className="text-sm font-medium text-zinc-300 mb-4">{t('channelHealthComparison')}</h4>
            <ResponsiveContainer width="100%" height={250}>
              <RadialBarChart
                cx="50%"
                cy="50%"
                innerRadius="30%"
                outerRadius="90%"
                data={healthScoreData}
                startAngle={180}
                endAngle={0}
              >
                <RadialBar
                  background={{ fill: '#27272a' }}
                  dataKey="value"
                  cornerRadius={10}
                />
                <Legend
                  iconSize={10}
                  layout="horizontal"
                  verticalAlign="bottom"
                  formatter={(value) => <span className="text-zinc-400 text-xs">{value}</span>}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#27272a', border: '1px solid #3f3f46' }}
                  labelStyle={{ color: '#f4f4f5' }}
                  formatter={(value) => [`${value}/100`, t('healthScore')]}
                />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="mt-2 text-center">
              <p className="text-xs text-zinc-500">
                {t('basedOnConsistency')}
              </p>
            </div>
          </div>

          {/* Revenue Range Chart */}
          <div className="bg-zinc-900/30 rounded-xl p-4">
            <h4 className="text-sm font-medium text-zinc-300 mb-4">{t('estMonthlyRevenueRange')}</h4>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
                <XAxis dataKey="name" tick={{ fill: '#a1a1aa', fontSize: 11 }} />
                <YAxis
                  tick={{ fill: '#a1a1aa', fontSize: 11 }}
                  tickFormatter={(v) => `$${(v / 1000).toFixed(0)}K`}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#27272a', border: '1px solid #3f3f46' }}
                  labelStyle={{ color: '#f4f4f5' }}
                  formatter={(value, name) => [
                    formatCurrency(value as number),
                    name === 'minRevenue' ? t('min') : name === 'maxRevenue' ? t('max') : t('avg'),
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="maxRevenue"
                  stackId="1"
                  stroke="#fbbf24"
                  fill="#fbbf24"
                  fillOpacity={0.3}
                  name="Max"
                />
                <Area
                  type="monotone"
                  dataKey="minRevenue"
                  stackId="2"
                  stroke="#f59e0b"
                  fill="#f59e0b"
                  fillOpacity={0.3}
                  name="Min"
                />
              </AreaChart>
            </ResponsiveContainer>
            <p className="text-xs text-zinc-500 mt-2">
              {t('estimatesBasedOnRpm')}
            </p>
          </div>
        </div>

        {/* Consistency Score */}
        <div className="bg-zinc-900/30 rounded-xl p-4">
          <h4 className="text-sm font-medium text-zinc-300 mb-4">{t('uploadConsistencyScore')}</h4>
          <div className="space-y-3">
            {channels.map((ch, i) => (
              <div key={ch.id} className="space-y-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: CHANNEL_COLORS[i % CHANNEL_COLORS.length] }}
                    />
                    <span className="text-sm text-zinc-300 truncate max-w-[150px]">{ch.title}</span>
                  </div>
                  <span className="text-sm font-semibold text-zinc-100">{ch.consistencyScore}/100</span>
                </div>
                <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${ch.consistencyScore}%` }}
                    transition={{ duration: 0.8, delay: i * 0.2 }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: CHANNEL_COLORS[i % CHANNEL_COLORS.length] }}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-zinc-500 mt-3">
            {t('higherConsistency')}
          </p>
        </div>

        {/* Insights */}
        <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 rounded-xl p-4 border border-amber-500/20">
          <h4 className="text-sm font-medium text-zinc-200 mb-2">{t('monetizationInsights')}</h4>
          <ul className="space-y-2 text-sm text-zinc-400">
            {channels.length >= 2 && (
              <>
                <li>
                  {channels.reduce((max, ch) =>
                    ch.estimatedMonthlyRevenue.max > max.estimatedMonthlyRevenue.max ? ch : max
                  ).title}{' '}
                  {t('hasHighestRevenue')} (
                  {formatCurrency(Math.max(...channels.map((c) => c.estimatedMonthlyRevenue.max)))}/month)
                </li>
                <li>
                  {channels.reduce((max, ch) => (ch.healthScore > max.healthScore ? ch : max)).title}{' '}
                  {t('hasHighestHealth')} ({Math.max(...channels.map((c) => c.healthScore))}/100)
                </li>
                {channels.some((ch) => ch.sponsorPotential === 'very_high' || ch.sponsorPotential === 'high') && (
                  <li>
                    {channels.filter((ch) => ch.sponsorPotential === 'very_high' || ch.sponsorPotential === 'high').map((ch) => ch.title).join(', ')}{' '}
                    {t('hasBestSponsor')}
                  </li>
                )}
                <li>
                  {channels.reduce((max, ch) => (ch.consistencyScore > max.consistencyScore ? ch : max)).title}{' '}
                  {t('hasMostConsistent')}
                </li>
              </>
            )}
          </ul>
        </div>

        {/* Disclaimer */}
        <p className="text-xs text-zinc-500 text-center">
          {t('revenueDisclaimer')} {t('revenueDisclaimer2')}
        </p>
      </div>
    </div>
  );
}

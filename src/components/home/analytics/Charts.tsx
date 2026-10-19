'use client';

import { useTranslations } from 'next-intl';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { MonthlyStats, YearlyStats } from '@/lib/youtube';

interface MonthlyChartProps {
  data: Record<string, MonthlyStats>;
  dataKey: 'count' | 'totalViews' | 'avgViews';
  title: string;
  color?: string;
}

export function MonthlyBarChart({ data, dataKey, title, color = '#06b6d4' }: MonthlyChartProps) {
  const t = useTranslations('charts');
  const chartData = Object.entries(data)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-24) // Last 24 months
    .map(([month, stats]) => ({
      month: month.slice(2), // Remove year prefix for shorter labels
      [dataKey]: Math.round(stats[dataKey]),
      fullMonth: month,
    }));

  const formatValue = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
    return value.toString();
  };

  return (
    <div className="bg-zinc-800/50 rounded-2xl p-6 border border-zinc-700/50">
      <h3 className="text-lg font-semibold text-zinc-200 mb-4">{title}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis
            dataKey="month"
            stroke="#9ca3af"
            fontSize={12}
            tickLine={false}
          />
          <YAxis
            stroke="#9ca3af"
            fontSize={12}
            tickLine={false}
            tickFormatter={formatValue}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1f2937',
              border: '1px solid #374151',
              borderRadius: '8px',
            }}
            labelStyle={{ color: '#e5e7eb' }}
            formatter={(value) => [formatValue(value as number), dataKey === 'count' ? t('seriesVideos') : t('seriesViews')]}
          />
          <Bar dataKey={dataKey} fill={color} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

interface YearlyChartProps {
  data: Record<string, YearlyStats>;
}

export function YearlyBarChart({ data }: YearlyChartProps) {
  const t = useTranslations('charts');
  const chartData = Object.entries(data)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([year, stats]) => ({
      year,
      videos: stats.count,
      views: stats.totalViews,
    }));

  const formatValue = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
    return value.toString();
  };

  return (
    <div className="bg-zinc-800/50 rounded-2xl p-6 border border-zinc-700/50">
      <h3 className="text-lg font-semibold text-zinc-200 mb-4">{t('videosByYear')}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis dataKey="year" stroke="#9ca3af" fontSize={12} tickLine={false} />
          <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1f2937',
              border: '1px solid #374151',
              borderRadius: '8px',
            }}
            labelStyle={{ color: '#e5e7eb' }}
          />
          <Bar dataKey="videos" fill="#06b6d4" radius={[4, 4, 0, 0]} name={t('seriesVideos')} />
        </BarChart>
      </ResponsiveContainer>
      <ResponsiveContainer width="100%" height={300} className="mt-4">
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis dataKey="year" stroke="#9ca3af" fontSize={12} tickLine={false} />
          <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} tickFormatter={formatValue} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1f2937',
              border: '1px solid #374151',
              borderRadius: '8px',
            }}
            labelStyle={{ color: '#e5e7eb' }}
            formatter={(value) => [formatValue(value as number), t('seriesViews')]}
          />
          <Bar dataKey="views" fill="#8b5cf6" radius={[4, 4, 0, 0]} name={t('seriesViews')} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

interface TrendChartProps {
  data: Record<string, MonthlyStats>;
}

export function ViewsTrendChart({ data }: TrendChartProps) {
  const t = useTranslations('charts');
  const chartData = Object.entries(data)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-24)
    .map(([month, stats]) => ({
      month: month.slice(2),
      avgViews: Math.round(stats.avgViews),
      totalViews: stats.totalViews,
    }));

  const formatValue = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
    return value.toString();
  };

  return (
    <div className="bg-zinc-800/50 rounded-2xl p-6 border border-zinc-700/50">
      <h3 className="text-lg font-semibold text-zinc-200 mb-4">{t('avgViewsTrend')}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis dataKey="month" stroke="#9ca3af" fontSize={12} tickLine={false} />
          <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} tickFormatter={formatValue} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1f2937',
              border: '1px solid #374151',
              borderRadius: '8px',
            }}
            labelStyle={{ color: '#e5e7eb' }}
            formatter={(value) => [formatValue(value as number), t('seriesAverage')]}
          />
          <Line
            type="monotone"
            dataKey="avgViews"
            stroke="#10b981"
            strokeWidth={2}
            dot={{ fill: '#10b981', strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

interface YearDistributionProps {
  data: Record<string, YearlyStats>;
}

const COLORS = ['#06b6d4', '#8b5cf6', '#f59e0b', '#10b981', '#ef4444', '#ec4899'];

export function YearDistributionPie({ data }: YearDistributionProps) {
  const t = useTranslations('charts');
  const chartData = Object.entries(data)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([year, stats]) => ({
      name: year,
      value: stats.count,
    }));

  return (
    <div className="bg-zinc-800/50 rounded-2xl p-6 border border-zinc-700/50">
      <h3 className="text-lg font-semibold text-zinc-200 mb-4">{t('yearDistribution')}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={5}
            dataKey="value"
            label={({ name, percent, x, y }) => (
              <text
                x={x}
                y={y}
                fill="#e5e7eb"
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={12}
              >
                {`${name ?? ''}: ${((percent ?? 0) * 100).toFixed(0)}%`}
              </text>
            )}
            labelLine={{ stroke: '#9ca3af' }}
          >
            {chartData.map((_, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: '#1f2937',
              border: '1px solid #374151',
              borderRadius: '8px',
            }}
            labelStyle={{ color: '#e5e7eb' }}
            itemStyle={{ color: '#e5e7eb' }}
            formatter={(value) => [t('videosCount', { count: value as number }), '']}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

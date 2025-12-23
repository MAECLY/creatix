'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { format, parse } from 'date-fns';
import { es, enUS } from 'date-fns/locale';
import { useLocale } from 'next-intl';
import type { MonthlySnapshot } from '@/app/api/historical/route';

interface ComparisonChartProps {
  snapshots: MonthlySnapshot[];
}

type MetricKey = 'video_count' | 'total_views' | 'avg_views' | 'engagement_rate';

const METRICS: { key: MetricKey; color: string }[] = [
  { key: 'video_count', color: '#06b6d4' },
  { key: 'total_views', color: '#8b5cf6' },
  { key: 'avg_views', color: '#10b981' },
  { key: 'engagement_rate', color: '#f59e0b' },
];

export default function ComparisonChart({ snapshots }: ComparisonChartProps) {
  const t = useTranslations('historical');
  const locale = useLocale();
  const dateLocale = locale === 'es' ? es : enUS;
  const [activeMetric, setActiveMetric] = useState<MetricKey>('video_count');

  const formatMonth = (monthKey: string) => {
    const date = parse(monthKey, 'yyyy-MM', new Date());
    return format(date, 'MMM yy', { locale: dateLocale });
  };

  const formatValue = (value: number, metric: MetricKey) => {
    if (metric === 'engagement_rate') {
      return `${value.toFixed(2)}%`;
    }
    if (value >= 1_000_000) {
      return `${(value / 1_000_000).toFixed(1)}M`;
    }
    if (value >= 1_000) {
      return `${(value / 1_000).toFixed(1)}K`;
    }
    return value.toString();
  };

  // Sort snapshots chronologically
  const sortedSnapshots = [...snapshots].sort((a, b) =>
    a.month_key.localeCompare(b.month_key)
  );

  const chartData = sortedSnapshots.map((s) => ({
    name: formatMonth(s.month_key),
    monthKey: s.month_key,
    video_count: s.video_count,
    total_views: s.total_views,
    avg_views: s.avg_views,
    engagement_rate: s.engagement_rate,
  }));

  const activeMetricConfig = METRICS.find((m) => m.key === activeMetric)!;

  return (
    <div className="bg-zinc-800/50 rounded-xl p-6 border border-zinc-700">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h3 className="text-lg font-semibold text-zinc-100">{t('comparisonChart')}</h3>

        {/* Metric selector */}
        <div className="flex flex-wrap gap-2">
          {METRICS.map((metric) => (
            <button
              key={metric.key}
              onClick={() => setActiveMetric(metric.key)}
              className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                activeMetric === metric.key
                  ? 'bg-zinc-700 text-zinc-100'
                  : 'bg-zinc-800 text-zinc-400 hover:text-zinc-300'
              }`}
              style={{
                borderLeft:
                  activeMetric === metric.key ? `3px solid ${metric.color}` : 'none',
              }}
            >
              {t(`metrics.${metric.key}`)}
            </button>
          ))}
        </div>
      </div>

      <div className="h-64 md:h-80">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
            <XAxis
              dataKey="name"
              tick={{ fill: '#a1a1aa', fontSize: 12 }}
              axisLine={{ stroke: '#52525b' }}
            />
            <YAxis
              tick={{ fill: '#a1a1aa', fontSize: 12 }}
              axisLine={{ stroke: '#52525b' }}
              tickFormatter={(value) => formatValue(value, activeMetric)}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#27272a',
                border: '1px solid #3f3f46',
                borderRadius: '8px',
              }}
              labelStyle={{ color: '#f4f4f5' }}
              formatter={(value) => [
                formatValue(Number(value) || 0, activeMetric),
                t(`metrics.${activeMetric}`),
              ]}
            />
            <Legend />
            <Bar
              dataKey={activeMetric}
              fill={activeMetricConfig.color}
              radius={[4, 4, 0, 0]}
              name={t(`metrics.${activeMetric}`)}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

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
  Cell,
} from 'recharts';
import type { TagFrequency } from '@/types/tags';

interface TopTagsChartProps {
  tags: TagFrequency[];
}

interface ChartDataItem {
  name: string;
  fullName: string;
  count: number;
  avgViews: number;
  percentage: number;
}

const formatNumber = (num: number) => {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  return num.toString();
};

// Extracted outside to avoid creating component during render
function CustomTooltip({
  active,
  payload,
  labels,
}: {
  active?: boolean;
  payload?: Array<{ payload: ChartDataItem }>;
  labels: { usedIn: string; videos: string; avgViews: string; percentage: string };
}) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-3 shadow-xl">
        <p className="text-white font-medium mb-1">{data.fullName}</p>
        <p className="text-zinc-400 text-sm">
          {labels.usedIn}: <span className="text-cyan-400">{data.count} {labels.videos}</span>
        </p>
        <p className="text-zinc-400 text-sm">
          {labels.avgViews}: <span className="text-cyan-400">{formatNumber(data.avgViews)}</span>
        </p>
        <p className="text-zinc-400 text-sm">
          {labels.percentage}: <span className="text-cyan-400">{data.percentage}%</span>
        </p>
      </div>
    );
  }
  return null;
}

export function TopTagsChart({ tags }: TopTagsChartProps) {
  const t = useTranslations('tools.tagsExtractor');

  const chartData: ChartDataItem[] = tags.slice(0, 10).map((tag) => ({
    name: tag.tag.length > 15 ? tag.tag.slice(0, 15) + '...' : tag.tag,
    fullName: tag.tag,
    count: tag.count,
    avgViews: tag.avgViews,
    percentage: tag.percentage,
  }));

  const tooltipLabels = {
    usedIn: t('stats.usedIn'),
    videos: t('videos'),
    avgViews: t('stats.avgViews'),
    percentage: t('stats.percentage'),
  };

  if (tags.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-zinc-500">
        {t('noTags')}
      </div>
    );
  }

  return (
    <div className="h-80">
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 5, right: 30, left: 80, bottom: 5 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            horizontal={true}
            vertical={false}
            stroke="#3f3f46"
          />
          <XAxis
            type="number"
            stroke="#71717a"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            stroke="#71717a"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            width={75}
          />
          <Tooltip
            content={<CustomTooltip labels={tooltipLabels} />}
            cursor={{ fill: 'rgba(6, 182, 212, 0.1)' }}
          />
          <Bar dataKey="count" radius={[0, 4, 4, 0]}>
            {chartData.map((_, index) => (
              <Cell
                key={`cell-${index}`}
                fill={`rgba(6, 182, 212, ${1 - index * 0.08})`}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

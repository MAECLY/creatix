'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useTranslations } from 'next-intl';
import { EnhancedChannelData, formatNumber, CHANNEL_COLORS } from '@/types/compare';

interface ComparisonChartsProps {
  channels: EnhancedChannelData[];
}

// Tooltip component extracted to avoid re-creation during render
function CustomTooltip({ active, payload }: { active?: boolean; payload?: Array<{ value: number; name: string }> }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-3 shadow-xl">
        <p className="text-zinc-100 font-medium">{formatNumber(payload[0].value)}</p>
      </div>
    );
  }
  return null;
}

export default function ComparisonCharts({ channels }: ComparisonChartsProps) {
  const t = useTranslations('comparePage.charts');
  // Prepare data for bar charts
  const subscriberData = channels.map((ch, i) => ({
    name: ch.title.length > 15 ? ch.title.substring(0, 15) + '...' : ch.title,
    value: ch.subscriberCount,
    fill: CHANNEL_COLORS[i % CHANNEL_COLORS.length],
  }));

  const viewsData = channels.map((ch, i) => ({
    name: ch.title.length > 15 ? ch.title.substring(0, 15) + '...' : ch.title,
    value: ch.viewCount,
    fill: CHANNEL_COLORS[i % CHANNEL_COLORS.length],
  }));

  const avgViewsData = channels.map((ch, i) => ({
    name: ch.title.length > 15 ? ch.title.substring(0, 15) + '...' : ch.title,
    value: ch.avgViewsPerVideo,
    fill: CHANNEL_COLORS[i % CHANNEL_COLORS.length],
  }));

  // Prepare data for radar chart (normalized metrics)
  const maxSubs = Math.max(...channels.map(c => c.subscriberCount));
  const maxViews = Math.max(...channels.map(c => c.viewCount));
  const maxEngagement = Math.max(...channels.map(c => c.engagementRate));
  const maxFrequency = Math.max(...channels.map(c => c.uploadFrequency));
  const maxAvgViews = Math.max(...channels.map(c => c.avgViewsPerVideo));

  const radarData = [
    {
      metric: t('subscribers'),
      ...Object.fromEntries(
        channels.map((ch, i) => [`ch${i}`, maxSubs > 0 ? (ch.subscriberCount / maxSubs) * 100 : 0])
      ),
    },
    {
      metric: t('totalViews'),
      ...Object.fromEntries(
        channels.map((ch, i) => [`ch${i}`, maxViews > 0 ? (ch.viewCount / maxViews) * 100 : 0])
      ),
    },
    {
      metric: t('engagement'),
      ...Object.fromEntries(
        channels.map((ch, i) => [`ch${i}`, maxEngagement > 0 ? (ch.engagementRate / maxEngagement) * 100 : 0])
      ),
    },
    {
      metric: t('uploadFreq'),
      ...Object.fromEntries(
        channels.map((ch, i) => [`ch${i}`, maxFrequency > 0 ? (ch.uploadFrequency / maxFrequency) * 100 : 0])
      ),
    },
    {
      metric: t('avgViews'),
      ...Object.fromEntries(
        channels.map((ch, i) => [`ch${i}`, maxAvgViews > 0 ? (ch.avgViewsPerVideo / maxAvgViews) * 100 : 0])
      ),
    },
  ];

  // Prepare data for pie chart (views distribution)
  const totalViews = channels.reduce((sum, ch) => sum + ch.viewCount, 0);
  const pieData = channels.map((ch, i) => ({
    name: ch.title.length > 12 ? ch.title.substring(0, 12) + '...' : ch.title,
    value: ch.viewCount,
    percentage: totalViews > 0 ? ((ch.viewCount / totalViews) * 100).toFixed(1) : '0',
    color: CHANNEL_COLORS[i % CHANNEL_COLORS.length],
  }));

  return (
    <div className="space-y-8">
      {/* Bar Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Subscribers Chart */}
        <div className="bg-zinc-800/50 rounded-2xl p-5 border border-zinc-700/50">
          <h3 className="text-lg font-semibold text-zinc-100 mb-4">{t('subscribersComparison')}</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={subscriberData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
              <XAxis
                type="number"
                tick={{ fill: '#a1a1aa', fontSize: 12 }}
                tickFormatter={(value) => formatNumber(value)}
              />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fill: '#a1a1aa', fontSize: 12 }}
                width={100}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {subscriberData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Total Views Chart */}
        <div className="bg-zinc-800/50 rounded-2xl p-5 border border-zinc-700/50">
          <h3 className="text-lg font-semibold text-zinc-100 mb-4">{t('totalViewsComparison')}</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={viewsData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
              <XAxis
                type="number"
                tick={{ fill: '#a1a1aa', fontSize: 12 }}
                tickFormatter={(value) => formatNumber(value)}
              />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fill: '#a1a1aa', fontSize: 12 }}
                width={100}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {viewsData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Radar and Pie Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Radar Chart */}
        <div className="bg-zinc-800/50 rounded-2xl p-5 border border-zinc-700/50">
          <h3 className="text-lg font-semibold text-zinc-100 mb-4">{t('performanceComparison')}</h3>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
              <PolarGrid stroke="#3f3f46" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: '#a1a1aa', fontSize: 11 }} />
              <PolarRadiusAxis tick={{ fill: '#71717a', fontSize: 10 }} />
              {channels.map((ch, i) => (
                <Radar
                  key={ch.id}
                  name={ch.title.length > 12 ? ch.title.substring(0, 12) + '...' : ch.title}
                  dataKey={`ch${i}`}
                  stroke={CHANNEL_COLORS[i % CHANNEL_COLORS.length]}
                  fill={CHANNEL_COLORS[i % CHANNEL_COLORS.length]}
                  fillOpacity={0.2}
                  strokeWidth={2}
                />
              ))}
              <Legend
                wrapperStyle={{ fontSize: '12px' }}
                formatter={(value) => <span style={{ color: '#a1a1aa' }}>{value}</span>}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart - Views Distribution */}
        <div className="bg-zinc-800/50 rounded-2xl p-5 border border-zinc-700/50">
          <h3 className="text-lg font-semibold text-zinc-100 mb-4">{t('viewsDistribution')}</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
                label={({ percent }) => `${((percent ?? 0) * 100).toFixed(0)}%`}
                labelLine={{ stroke: '#71717a' }}
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-3 shadow-xl">
                        <p className="text-zinc-100 font-medium">{data.name}</p>
                        <p className="text-zinc-400 text-sm">{formatNumber(data.value)} {t('views')}</p>
                        <p className="text-cyan-400 text-sm">{data.percentage}%</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend
                formatter={(value) => <span style={{ color: '#a1a1aa', fontSize: '12px' }}>{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Average Views Comparison */}
      <div className="bg-zinc-800/50 rounded-2xl p-5 border border-zinc-700/50">
        <h3 className="text-lg font-semibold text-zinc-100 mb-4">{t('avgViewsPerVideo')}</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={avgViewsData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
            <XAxis dataKey="name" tick={{ fill: '#a1a1aa', fontSize: 12 }} />
            <YAxis tick={{ fill: '#a1a1aa', fontSize: 12 }} tickFormatter={(value) => formatNumber(value)} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
              {avgViewsData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

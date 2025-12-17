'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts';
import { useTranslations } from 'next-intl';
import {
  type ShortsBreakdown,
  type UploadScheduleAnalysis,
  type EngagementMetrics,
  type MonetizationInsights,
  formatNumber,
} from '@/lib/youtube';

// Shorts vs Long-form Breakdown Component
interface ShortsBreakdownCardProps {
  data: ShortsBreakdown;
}

const FORMAT_COLORS = {
  shorts: '#f43f5e',    // Rose
  standard: '#06b6d4',  // Cyan
  longForm: '#8b5cf6',  // Purple
};

export function ShortsBreakdownCard({ data }: ShortsBreakdownCardProps) {
  const t = useTranslations('premium');

  const pieData = [
    { name: t('shorts'), value: data.shorts.count, color: FORMAT_COLORS.shorts },
    { name: t('standard'), value: data.standard.count, color: FORMAT_COLORS.standard },
    { name: t('longForm'), value: data.longForm.count, color: FORMAT_COLORS.longForm },
  ].filter(item => item.value > 0);

  const barData = [
    {
      format: t('shorts'),
      views: data.shorts.avgViews,
      engagement: data.shorts.engagementRate,
      color: FORMAT_COLORS.shorts,
    },
    {
      format: t('standard'),
      views: data.standard.avgViews,
      engagement: data.standard.engagementRate,
      color: FORMAT_COLORS.standard,
    },
    {
      format: t('longForm'),
      views: data.longForm.avgViews,
      engagement: data.longForm.engagementRate,
      color: FORMAT_COLORS.longForm,
    },
  ].filter(item => item.views > 0);

  const formatValue = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
    return value.toString();
  };

  return (
    <div className="bg-zinc-800/50 rounded-2xl p-6 border border-zinc-700/50">
      <div className="flex items-center gap-2 mb-4">
        <h3 className="text-lg font-semibold text-zinc-200">{t('shortsBreakdown')}</h3>
        <span className="px-2 py-0.5 text-xs font-medium bg-cyan-500/20 text-cyan-400 rounded-full">
          {t('supporter')}
        </span>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Pie Chart - Distribution */}
        <div>
          <p className="text-sm text-zinc-400 mb-2">{t('videoDistribution')}</p>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={70}
                paddingAngle={5}
                dataKey="value"
                label={({ name, percent }) => `${name}: ${((percent ?? 0) * 100).toFixed(0)}%`}
                labelLine={{ stroke: '#9ca3af' }}
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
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
                formatter={(value) => [`${value as number} videos`, '']}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Bar Chart - Average Views */}
        <div>
          <p className="text-sm text-zinc-400 mb-2">{t('avgViewsByFormat')}</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={barData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis type="number" stroke="#9ca3af" fontSize={12} tickFormatter={formatValue} />
              <YAxis type="category" dataKey="format" stroke="#9ca3af" fontSize={12} width={80} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1f2937',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                }}
                labelStyle={{ color: '#e5e7eb' }}
                itemStyle={{ color: '#e5e7eb' }}
                formatter={(value) => [formatValue(value as number), t('avgViews')]}
              />
              <Bar dataKey="views" radius={[0, 4, 4, 0]}>
                {barData.map((entry, index) => (
                  <Cell key={`bar-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-4 mt-4">
        <div className="bg-zinc-900/50 rounded-xl p-3 border border-rose-500/20">
          <p className="text-xs text-zinc-400">{t('shorts')}</p>
          <p className="text-xl font-bold text-rose-400">{data.shorts.count}</p>
          <p className="text-xs text-zinc-500">{formatNumber(data.shorts.totalViews)} {t('views')}</p>
        </div>
        <div className="bg-zinc-900/50 rounded-xl p-3 border border-cyan-500/20">
          <p className="text-xs text-zinc-400">{t('standard')}</p>
          <p className="text-xl font-bold text-cyan-400">{data.standard.count}</p>
          <p className="text-xs text-zinc-500">{formatNumber(data.standard.totalViews)} {t('views')}</p>
        </div>
        <div className="bg-zinc-900/50 rounded-xl p-3 border border-purple-500/20">
          <p className="text-xs text-zinc-400">{t('longForm')}</p>
          <p className="text-xl font-bold text-purple-400">{data.longForm.count}</p>
          <p className="text-xs text-zinc-500">{formatNumber(data.longForm.totalViews)} {t('views')}</p>
        </div>
      </div>

      {/* Recommendation */}
      <div className="mt-4 p-3 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 rounded-xl border border-cyan-500/20">
        <p className="text-sm text-cyan-300">{data.recommendation}</p>
      </div>
    </div>
  );
}

// Upload Schedule Analysis Component
interface UploadScheduleCardProps {
  data: UploadScheduleAnalysis;
}

const _DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function UploadScheduleCard({ data }: UploadScheduleCardProps) {
  const t = useTranslations('premium');

  const dayData = Object.entries(data.avgViewsByDay).map(([day, avgViews]) => ({
    day: day.slice(0, 3),
    views: Math.round(avgViews),
    uploads: data.uploadsByDay[day] || 0,
  }));

  // Reorder to start from Monday
  const orderedDayData = [
    ...dayData.slice(1), // Mon-Sat
    dayData[0], // Sun
  ];

  const _hourData = Object.entries(data.avgViewsByHour)
    .map(([hour, avgViews]) => ({
      hour: `${hour}:00`,
      views: Math.round(avgViews),
      uploads: data.uploadsByHour[parseInt(hour)] || 0,
    }))
    .filter((_, i) => i % 2 === 0); // Show every 2 hours for readability

  const formatValue = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
    return value.toString();
  };

  const consistencyColor =
    data.consistency === 'high' ? 'text-green-400' :
    data.consistency === 'medium' ? 'text-yellow-400' : 'text-red-400';

  return (
    <div className="bg-zinc-800/50 rounded-2xl p-6 border border-zinc-700/50">
      <div className="flex items-center gap-2 mb-4">
        <h3 className="text-lg font-semibold text-zinc-200">{t('uploadSchedule')}</h3>
        <span className="px-2 py-0.5 text-xs font-medium bg-cyan-500/20 text-cyan-400 rounded-full">
          {t('supporter')}
        </span>
      </div>

      {/* Best Time Summary */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-zinc-900/50 rounded-xl p-3">
          <p className="text-xs text-zinc-400">{t('bestDay')}</p>
          <p className="text-lg font-bold text-green-400">{data.bestDayOfWeek}</p>
        </div>
        <div className="bg-zinc-900/50 rounded-xl p-3">
          <p className="text-xs text-zinc-400">{t('bestHour')}</p>
          <p className="text-lg font-bold text-blue-400">{data.bestHour}:00</p>
        </div>
        <div className="bg-zinc-900/50 rounded-xl p-3">
          <p className="text-xs text-zinc-400">{t('consistency')}</p>
          <p className={`text-lg font-bold capitalize ${consistencyColor}`}>{data.consistency}</p>
        </div>
      </div>

      {/* Views by Day Chart */}
      <div className="mb-4">
        <p className="text-sm text-zinc-400 mb-2">{t('viewsByDay')}</p>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={orderedDayData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="day" stroke="#9ca3af" fontSize={12} />
            <YAxis stroke="#9ca3af" fontSize={12} tickFormatter={formatValue} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1f2937',
                border: '1px solid #374151',
                borderRadius: '8px',
              }}
              labelStyle={{ color: '#e5e7eb' }}
              itemStyle={{ color: '#e5e7eb' }}
              formatter={(value, name) => [
                formatValue(value as number),
                name === 'views' ? t('avgViews') : t('uploads'),
              ]}
            />
            <Bar dataKey="views" fill="#10b981" radius={[4, 4, 0, 0]} name="views" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Recommendation */}
      <div className="p-3 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-xl border border-green-500/20">
        <p className="text-sm text-green-300">{data.recommendation}</p>
      </div>
    </div>
  );
}

// Engagement Score Component
interface EngagementScoreCardProps {
  data: EngagementMetrics;
}

export function EngagementScoreCard({ data }: EngagementScoreCardProps) {
  const t = useTranslations('premium');

  const ratingColors = {
    excellent: { bg: 'bg-green-500/20', text: 'text-green-400', border: 'border-green-500/20' },
    good: { bg: 'bg-blue-500/20', text: 'text-blue-400', border: 'border-blue-500/20' },
    average: { bg: 'bg-yellow-500/20', text: 'text-yellow-400', border: 'border-yellow-500/20' },
    low: { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/20' },
  };

  const colors = ratingColors[data.rating];

  // Radar chart data
  const radarData = [
    { metric: t('likeRatio'), value: Math.min(100, (data.likeToViewRatio / 4) * 100), fullMark: 100 },
    { metric: t('commentRatio'), value: Math.min(100, (data.commentToViewRatio / 0.5) * 100), fullMark: 100 },
    { metric: t('avgLikes'), value: Math.min(100, (data.avgLikesPerVideo / 10000) * 100), fullMark: 100 },
    { metric: t('avgComments'), value: Math.min(100, (data.avgCommentsPerVideo / 500) * 100), fullMark: 100 },
  ];

  return (
    <div className="bg-zinc-800/50 rounded-2xl p-6 border border-zinc-700/50">
      <div className="flex items-center gap-2 mb-4">
        <h3 className="text-lg font-semibold text-zinc-200">{t('engagementScore')}</h3>
        <span className="px-2 py-0.5 text-xs font-medium bg-cyan-500/20 text-cyan-400 rounded-full">
          {t('supporter')}
        </span>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Score Circle */}
        <div className="flex flex-col items-center justify-center">
          <div className={`relative w-32 h-32 rounded-full ${colors.bg} flex items-center justify-center border-4 ${colors.border}`}>
            <div className="text-center">
              <p className={`text-4xl font-bold ${colors.text}`}>{data.overallScore}</p>
              <p className="text-xs text-zinc-400">/100</p>
            </div>
          </div>
          <p className={`mt-3 text-lg font-semibold capitalize ${colors.text}`}>
            {t(`rating_${data.rating}`)}
          </p>
        </div>

        {/* Radar Chart */}
        <div>
          <ResponsiveContainer width="100%" height={200}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#374151" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: '#9ca3af', fontSize: 10 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#9ca3af', fontSize: 10 }} />
              <Radar
                name="Engagement"
                dataKey="value"
                stroke="#06b6d4"
                fill="#06b6d4"
                fillOpacity={0.3}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
        <div className="bg-zinc-900/50 rounded-xl p-3 text-center">
          <p className="text-xs text-zinc-400">{t('likeRatio')}</p>
          <p className="text-lg font-bold text-cyan-400">{data.likeToViewRatio}%</p>
        </div>
        <div className="bg-zinc-900/50 rounded-xl p-3 text-center">
          <p className="text-xs text-zinc-400">{t('commentRatio')}</p>
          <p className="text-lg font-bold text-purple-400">{data.commentToViewRatio}%</p>
        </div>
        <div className="bg-zinc-900/50 rounded-xl p-3 text-center">
          <p className="text-xs text-zinc-400">{t('avgLikes')}</p>
          <p className="text-lg font-bold text-green-400">{formatNumber(data.avgLikesPerVideo)}</p>
        </div>
        <div className="bg-zinc-900/50 rounded-xl p-3 text-center">
          <p className="text-xs text-zinc-400">{t('avgComments')}</p>
          <p className="text-lg font-bold text-yellow-400">{formatNumber(data.avgCommentsPerVideo)}</p>
        </div>
      </div>
    </div>
  );
}

// Monetization Insights Component (VIP)
interface MonetizationInsightsCardProps {
  data: MonetizationInsights;
}

export function MonetizationInsightsCard({ data }: MonetizationInsightsCardProps) {
  const t = useTranslations('premium');

  const revenueData = [
    { name: t('shorts'), value: data.revenueByFormat.shorts, color: '#f43f5e' },
    { name: t('standard'), value: data.revenueByFormat.standard, color: '#06b6d4' },
    { name: t('longForm'), value: data.revenueByFormat.longForm, color: '#8b5cf6' },
  ].filter(item => item.value > 0);

  const sponsorshipColors = {
    very_high: 'text-green-400',
    high: 'text-blue-400',
    medium: 'text-yellow-400',
    low: 'text-red-400',
  };

  return (
    <div className="bg-zinc-800/50 rounded-2xl p-6 border border-zinc-700/50">
      <div className="flex items-center gap-2 mb-4">
        <h3 className="text-lg font-semibold text-zinc-200">{t('monetization')}</h3>
        <span className="px-2 py-0.5 text-xs font-medium bg-purple-500/20 text-purple-400 rounded-full">
          VIP
        </span>
      </div>

      {/* Partner Program Status */}
      <div className={`p-4 rounded-xl mb-4 ${data.isPartnerEligible ? 'bg-green-500/10 border border-green-500/20' : 'bg-yellow-500/10 border border-yellow-500/20'}`}>
        <div className="flex items-center gap-2 mb-2">
          <span className={`text-2xl ${data.isPartnerEligible ? '' : 'grayscale'}`}>
            {data.isPartnerEligible ? '✅' : '⏳'}
          </span>
          <p className={`font-semibold ${data.isPartnerEligible ? 'text-green-400' : 'text-yellow-400'}`}>
            {data.isPartnerEligible ? t('partnerEligible') : t('partnerNotEligible')}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 mt-3">
          <div>
            <p className="text-xs text-zinc-400">{t('subscribers')}</p>
            <p className={`text-sm font-medium ${data.partnerRequirements.subscribers.met ? 'text-green-400' : 'text-zinc-300'}`}>
              {formatNumber(data.partnerRequirements.subscribers.current)} / {formatNumber(data.partnerRequirements.subscribers.required)}
              {data.partnerRequirements.subscribers.met && ' ✓'}
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-400">{t('watchHours')}</p>
            <p className={`text-sm font-medium ${data.partnerRequirements.watchHours.met ? 'text-green-400' : 'text-zinc-300'}`}>
              {formatNumber(data.partnerRequirements.watchHours.estimated)} / {formatNumber(data.partnerRequirements.watchHours.required)}
              {data.partnerRequirements.watchHours.met && ' ✓'}
            </p>
          </div>
        </div>
      </div>

      {/* Revenue Estimates */}
      <div className="grid md:grid-cols-2 gap-6 mb-4">
        <div>
          <p className="text-sm text-zinc-400 mb-2">{t('estimatedRevenue')}</p>
          <div className="space-y-2">
            <div className="bg-zinc-900/50 rounded-xl p-3">
              <p className="text-xs text-zinc-400">{t('monthly')}</p>
              <p className="text-2xl font-bold text-green-400">${data.estimatedMonthlyRevenue.toFixed(2)}</p>
            </div>
            <div className="bg-zinc-900/50 rounded-xl p-3">
              <p className="text-xs text-zinc-400">{t('yearly')}</p>
              <p className="text-2xl font-bold text-cyan-400">${data.estimatedYearlyRevenue.toFixed(2)}</p>
            </div>
          </div>
        </div>

        {/* Revenue by Format */}
        <div>
          <p className="text-sm text-zinc-400 mb-2">{t('revenueByFormat')}</p>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie
                data={revenueData}
                cx="50%"
                cy="50%"
                innerRadius={30}
                outerRadius={60}
                paddingAngle={5}
                dataKey="value"
                label={({ name, value }) => `${name}: $${value.toFixed(0)}`}
                labelLine={{ stroke: '#9ca3af' }}
              >
                {revenueData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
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
                formatter={(value) => [`$${(value as number).toFixed(2)}`, t('revenue')]}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Sponsorship Potential */}
      <div className="p-4 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-xl border border-purple-500/20">
        <p className="text-sm text-zinc-400 mb-1">{t('sponsorshipPotential')}</p>
        <div className="flex items-center justify-between">
          <p className={`text-lg font-semibold capitalize ${sponsorshipColors[data.sponsorshipPotential]}`}>
            {t(`sponsorship_${data.sponsorshipPotential}`)}
          </p>
          <div className="text-right">
            <p className="text-xs text-zinc-400">{t('estimatedRate')}</p>
            <p className="text-xl font-bold text-purple-400">${formatNumber(data.estimatedSponsorshipRate)}</p>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <p className="text-xs text-zinc-500 mt-4 italic">
        {t('monetizationDisclaimer')}
      </p>
    </div>
  );
}

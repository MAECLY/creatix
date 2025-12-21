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
  type ViralVideoAnalysis,
  type ChannelHealthScore,
  type GrowthPrediction,
  type CategoryPerformance,
  formatNumber,
} from '@/lib/youtube';
import { type BenchmarkComparison } from '@/lib/benchmarks';
import { type CommentAnalysisResult } from '@/lib/comments';
import Image from 'next/image';
import { Link } from '@/i18n/routing';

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
        <p className="text-sm text-cyan-300">
          {t(`recommendations.${data.recommendation.key}`, data.recommendation.params)}
        </p>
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
        <p className="text-sm text-green-300">
          {(() => {
            const params = data.recommendation.params || {};
            // Translate the day name if present
            if (params.day) {
              return t(`recommendations.${data.recommendation.key}`, {
                ...params,
                day: t(`days.${params.day}`),
              });
            }
            return t(`recommendations.${data.recommendation.key}`, params);
          })()}
        </p>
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

// Viral Videos Detection Component (Pro+)
interface ViralVideosCardProps {
  data: ViralVideoAnalysis;
}

export function ViralVideosCard({ data }: ViralVideosCardProps) {
  const t = useTranslations('premium');

  if (data.viralVideos.length === 0) {
    return (
      <div className="bg-zinc-800/50 rounded-2xl p-6 border border-zinc-700/50">
        <div className="flex items-center gap-2 mb-4">
          <h3 className="text-lg font-semibold text-zinc-200">{t('viralDetection')}</h3>
          <span className="px-2 py-0.5 text-xs font-medium bg-amber-500/20 text-amber-400 rounded-full">
            Pro+
          </span>
        </div>
        <div className="text-center py-8">
          <div className="w-16 h-16 mx-auto mb-4 bg-zinc-700/50 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
          <p className="text-zinc-400">{t('noViralVideos')}</p>
          <p className="text-sm text-zinc-500 mt-2">{t('viralThreshold')}: {formatNumber(data.viralThreshold)} {t('views')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-zinc-800/50 rounded-2xl p-6 border border-zinc-700/50">
      <div className="flex items-center gap-2 mb-4">
        <h3 className="text-lg font-semibold text-zinc-200">{t('viralDetection')}</h3>
        <span className="px-2 py-0.5 text-xs font-medium bg-amber-500/20 text-amber-400 rounded-full">
          Pro+
        </span>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-zinc-900/50 rounded-xl p-3 border border-orange-500/20">
          <p className="text-xs text-zinc-400">{t('viralVideosFound')}</p>
          <p className="text-2xl font-bold text-orange-400">{data.viralVideos.length}</p>
        </div>
        <div className="bg-zinc-900/50 rounded-xl p-3 border border-cyan-500/20">
          <p className="text-xs text-zinc-400">{t('viralRate')}</p>
          <p className="text-2xl font-bold text-cyan-400">{data.viralRate}%</p>
        </div>
        <div className="bg-zinc-900/50 rounded-xl p-3 border border-purple-500/20">
          <p className="text-xs text-zinc-400">{t('viralThreshold')}</p>
          <p className="text-lg font-bold text-purple-400">{formatNumber(data.viralThreshold)}</p>
        </div>
      </div>

      {/* Viral Videos List */}
      <div className="space-y-3">
        {data.viralVideos.slice(0, 5).map((item, index) => (
          <div
            key={item.video.id}
            className="flex items-start gap-3 p-3 bg-zinc-900/50 rounded-xl border border-zinc-700/50 hover:border-orange-500/30 transition-colors"
          >
            {/* Rank */}
            <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-orange-500 to-amber-500 rounded-full flex items-center justify-center text-sm font-bold text-white">
              {index + 1}
            </div>

            {/* Thumbnail */}
            <div className="flex-shrink-0 w-24 h-14 bg-zinc-700 rounded overflow-hidden relative">
              {item.video.thumbnailUrl && (
                <Image
                  src={item.video.thumbnailUrl}
                  alt={item.video.title}
                  fill
                  className="object-cover"
                  unoptimized
                />
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-medium text-white line-clamp-1">{item.video.title}</h4>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-zinc-400">{formatNumber(item.video.viewCount)} {t('views')}</span>
                <span className="text-xs font-semibold text-orange-400">{item.viralScore}x {t('avgViews')}</span>
              </div>
              <div className="flex flex-wrap gap-1 mt-2">
                {item.possibleReasons.slice(0, 2).map((reason, i) => (
                  <span key={i} className="px-2 py-0.5 bg-orange-500/10 text-orange-300 text-xs rounded-full">
                    {t(`viralReasons.${reason.key}`)}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {data.viralVideos.length > 5 && (
        <p className="text-center text-sm text-zinc-500 mt-4">
          +{data.viralVideos.length - 5} {t('moreViralVideos')}
        </p>
      )}
    </div>
  );
}

// Channel Health Score Component (VIP)
interface ChannelHealthCardProps {
  data: ChannelHealthScore;
}

export function ChannelHealthCard({ data }: ChannelHealthCardProps) {
  const t = useTranslations('premium');

  const healthColors = {
    thriving: { bg: 'bg-green-500/20', text: 'text-green-400', border: 'border-green-500/30', stroke: '#22c55e' },
    healthy: { bg: 'bg-blue-500/20', text: 'text-blue-400', border: 'border-blue-500/30', stroke: '#3b82f6' },
    needs_attention: { bg: 'bg-yellow-500/20', text: 'text-yellow-400', border: 'border-yellow-500/30', stroke: '#eab308' },
    critical: { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/30', stroke: '#ef4444' },
  };

  const colors = healthColors[data.healthRating];

  const radarData = [
    { metric: t('uploadConsistency'), value: data.metrics.uploadConsistency.score, fullMark: 100 },
    { metric: t('engagementHealth'), value: data.metrics.engagementHealth.score, fullMark: 100 },
    { metric: t('growthMomentum'), value: data.metrics.growthMomentum.score, fullMark: 100 },
    { metric: t('contentQuality'), value: data.metrics.contentQuality.score, fullMark: 100 },
    { metric: t('audienceRetention'), value: data.metrics.audienceRetention.score, fullMark: 100 },
  ];

  return (
    <div className="bg-zinc-800/50 rounded-2xl p-6 border border-zinc-700/50">
      <div className="flex items-center gap-2 mb-4">
        <h3 className="text-lg font-semibold text-zinc-200">{t('channelHealth')}</h3>
        <span className="px-2 py-0.5 text-xs font-medium bg-purple-500/20 text-purple-400 rounded-full">
          VIP
        </span>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Health Score Circle */}
        <div className="flex flex-col items-center justify-center">
          <div className={`relative w-36 h-36 rounded-full ${colors.bg} flex items-center justify-center border-4 ${colors.border}`}>
            <div className="text-center">
              <p className={`text-5xl font-bold ${colors.text}`}>{data.overallScore}</p>
              <p className="text-xs text-zinc-400">/100</p>
            </div>
          </div>
          <p className={`mt-3 text-lg font-semibold capitalize ${colors.text}`}>
            {t(`health_${data.healthRating}`)}
          </p>
        </div>

        {/* Radar Chart */}
        <div>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#374151" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: '#9ca3af', fontSize: 9 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#9ca3af', fontSize: 10 }} />
              <Radar
                name="Health"
                dataKey="value"
                stroke={colors.stroke}
                fill={colors.stroke}
                fillOpacity={0.3}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-5 gap-2 mt-4">
        {Object.entries(data.metrics).map(([key, value]) => (
          <div key={key} className="bg-zinc-900/50 rounded-lg p-2 text-center">
            <p className="text-xs text-zinc-500 truncate">{t(key)}</p>
            <p className={`text-lg font-bold ${
              value.score >= 70 ? 'text-green-400' :
              value.score >= 40 ? 'text-yellow-400' : 'text-red-400'
            }`}>
              {value.score}
            </p>
          </div>
        ))}
      </div>

      {/* Strengths & Improvements */}
      <div className="grid md:grid-cols-2 gap-4 mt-4">
        {data.strengths.length > 0 && (
          <div className="p-3 bg-green-500/10 rounded-xl border border-green-500/20">
            <p className="text-sm font-medium text-green-400 mb-2">{t('strengths')}</p>
            <ul className="space-y-1">
              {data.strengths.map((s, i) => (
                <li key={i} className="text-xs text-zinc-300 flex items-start gap-2">
                  <span className="text-green-400 mt-0.5">✓</span>
                  {t(`insights.${s.key}`, s.params)}
                </li>
              ))}
            </ul>
          </div>
        )}
        {data.improvements.length > 0 && (
          <div className="p-3 bg-amber-500/10 rounded-xl border border-amber-500/20">
            <p className="text-sm font-medium text-amber-400 mb-2">{t('improvements')}</p>
            <ul className="space-y-1">
              {data.improvements.map((s, i) => (
                <li key={i} className="text-xs text-zinc-300 flex items-start gap-2">
                  <span className="text-amber-400 mt-0.5">→</span>
                  {t(`insights.${s.key}`, s.params)}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

// Growth Prediction Component (VIP)
interface GrowthPredictionCardProps {
  data: GrowthPrediction;
}

export function GrowthPredictionCard({ data }: GrowthPredictionCardProps) {
  const t = useTranslations('premium');

  const trendColors = {
    declining: { bg: 'bg-red-500/20', text: 'text-red-400', icon: '📉' },
    stable: { bg: 'bg-yellow-500/20', text: 'text-yellow-400', icon: '📊' },
    growing: { bg: 'bg-green-500/20', text: 'text-green-400', icon: '📈' },
    accelerating: { bg: 'bg-cyan-500/20', text: 'text-cyan-400', icon: '🚀' },
  };

  const colors = trendColors[data.growthTrend];

  const chartData = [
    { period: t('now'), subscribers: data.currentSubscribers, views: data.currentViews },
    ...data.predictions.map(p => ({
      period: p.period,
      subscribers: p.subscribers,
      views: p.views,
    })),
  ];

  return (
    <div className="bg-zinc-800/50 rounded-2xl p-6 border border-zinc-700/50">
      <div className="flex items-center gap-2 mb-4">
        <h3 className="text-lg font-semibold text-zinc-200">{t('growthPrediction')}</h3>
        <span className="px-2 py-0.5 text-xs font-medium bg-purple-500/20 text-purple-400 rounded-full">
          VIP
        </span>
      </div>

      {/* Growth Trend */}
      <div className={`p-4 rounded-xl mb-4 ${colors.bg} border border-zinc-700/50`}>
        <div className="flex items-center gap-3">
          <span className="text-3xl">{colors.icon}</span>
          <div>
            <p className={`font-semibold ${colors.text} capitalize`}>{t(`trend_${data.growthTrend}`)}</p>
            <p className="text-sm text-zinc-400">
              {t('monthlyGrowth')}:
              <span className={`ml-1 font-medium ${data.monthlySubGrowthRate >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {data.monthlySubGrowthRate >= 0 ? '+' : ''}{data.monthlySubGrowthRate}%
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Projection Chart */}
      <div className="mb-4">
        <p className="text-sm text-zinc-400 mb-2">{t('subscriberProjection')}</p>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="period" stroke="#9ca3af" fontSize={10} />
            <YAxis stroke="#9ca3af" fontSize={10} tickFormatter={(v) => formatNumber(v)} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1f2937',
                border: '1px solid #374151',
                borderRadius: '8px',
              }}
              labelStyle={{ color: '#e5e7eb' }}
              itemStyle={{ color: '#e5e7eb' }}
              formatter={(value) => [formatNumber(value as number), t('subscribers')]}
            />
            <Bar dataKey="subscribers" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Milestones */}
      {data.milestones.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-zinc-300">{t('upcomingMilestones')}</p>
          {data.milestones.map((milestone, i) => (
            <div key={i} className="flex items-center justify-between p-3 bg-zinc-900/50 rounded-xl border border-zinc-700/50">
              <div className="flex items-center gap-3">
                <span className="text-xl">🎯</span>
                <div>
                  <p className="text-sm font-medium text-white">
                    {formatNumber(milestone.target)} {milestone.type === 'subscribers' ? t('subscribers') : t('views')}
                  </p>
                  <p className="text-xs text-zinc-400">{milestone.type === 'subscribers' ? t('subscriberMilestone') : t('viewMilestone')}</p>
                </div>
              </div>
              {milestone.estimatedDate && (
                <div className="text-right">
                  <p className="text-sm font-medium text-purple-400">{milestone.estimatedDate}</p>
                  <p className="text-xs text-zinc-500">~{milestone.daysAway} {t('daysAway')}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Disclaimer */}
      <p className="text-xs text-zinc-500 mt-4 italic">
        {t('predictionDisclaimer')}
      </p>
    </div>
  );
}

// Category Performance Component (Pro+)
interface CategoryPerformanceCardProps {
  data: CategoryPerformance;
}

export function CategoryPerformanceCard({ data }: CategoryPerformanceCardProps) {
  const t = useTranslations('premium');

  if (data.categories.length === 0) {
    return (
      <div className="bg-zinc-800/50 rounded-2xl p-6 border border-zinc-700/50">
        <div className="flex items-center gap-2 mb-4">
          <h3 className="text-lg font-semibold text-zinc-200">{t('categoryPerformance')}</h3>
          <span className="px-2 py-0.5 text-xs font-medium bg-amber-500/20 text-amber-400 rounded-full">
            Pro+
          </span>
        </div>
        <div className="text-center py-8">
          <p className="text-zinc-400">{t('noCategoryData')}</p>
        </div>
      </div>
    );
  }

  const chartData = data.categories.slice(0, 6).map(cat => {
    const translatedName = t(`categories.${cat.categoryId}`);
    return {
      name: translatedName.length > 12 ? translatedName.slice(0, 12) + '...' : translatedName,
      avgViews: cat.avgViews,
      videoCount: cat.videoCount,
      engagement: cat.avgEngagement,
    };
  });

  const COLORS = ['#06b6d4', '#8b5cf6', '#f43f5e', '#22c55e', '#eab308', '#f97316'];

  return (
    <div className="bg-zinc-800/50 rounded-2xl p-6 border border-zinc-700/50">
      <div className="flex items-center gap-2 mb-4">
        <h3 className="text-lg font-semibold text-zinc-200">{t('categoryPerformance')}</h3>
        <span className="px-2 py-0.5 text-xs font-medium bg-amber-500/20 text-amber-400 rounded-full">
          Pro+
        </span>
      </div>

      {/* Best Category */}
      {data.bestCategory && (
        <div className="p-4 bg-gradient-to-r from-cyan-500/10 to-purple-500/10 rounded-xl border border-cyan-500/20 mb-4">
          <p className="text-xs text-zinc-400 mb-1">{t('bestPerformingCategory')}</p>
          <p className="text-lg font-semibold text-cyan-400">{t(`categories.${data.bestCategory.categoryId}`)}</p>
        </div>
      )}

      {/* Chart */}
      <div className="mb-4">
        <p className="text-sm text-zinc-400 mb-2">{t('avgViewsByCategory')}</p>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis type="number" stroke="#9ca3af" fontSize={10} tickFormatter={(v) => formatNumber(v)} />
            <YAxis type="category" dataKey="name" stroke="#9ca3af" fontSize={10} width={100} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1f2937',
                border: '1px solid #374151',
                borderRadius: '8px',
              }}
              labelStyle={{ color: '#e5e7eb' }}
              itemStyle={{ color: '#e5e7eb' }}
              formatter={(value, name) => [
                formatNumber(value as number),
                name === 'avgViews' ? t('avgViews') : name,
              ]}
            />
            <Bar dataKey="avgViews" radius={[0, 4, 4, 0]}>
              {chartData.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Category Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {data.categories.slice(0, 6).map((cat, i) => (
          <div
            key={cat.categoryId}
            className="p-3 bg-zinc-900/50 rounded-xl border border-zinc-700/50"
            style={{ borderLeftColor: COLORS[i % COLORS.length], borderLeftWidth: '3px' }}
          >
            <p className="text-xs text-zinc-400 truncate">{t(`categories.${cat.categoryId}`)}</p>
            <p className="text-sm font-medium text-white">{cat.videoCount} {t('videos')}</p>
            <p className="text-xs text-zinc-500">{cat.avgEngagement}% {t('engagement')}</p>
          </div>
        ))}
      </div>

      {/* Recommendations */}
      {data.recommendations.length > 0 && (
        <div className="mt-4 p-3 bg-gradient-to-r from-amber-500/10 to-orange-500/10 rounded-xl border border-amber-500/20">
          <p className="text-sm font-medium text-amber-400 mb-2">{t('categoryRecommendations')}</p>
          <ul className="space-y-1">
            {data.recommendations.map((rec, i) => (
              <li key={i} className="text-xs text-zinc-300 flex items-start gap-2">
                <span className="text-amber-400">💡</span>
                {(() => {
                  const params = rec.params || {};
                  if (params.categoryId) {
                    return t(`categoryRecs.${rec.key}`, {
                      ...params,
                      category: t(`categories.${params.categoryId}`),
                    });
                  }
                  return t(`categoryRecs.${rec.key}`, params);
                })()}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// Benchmarking Component (Pro+)
interface BenchmarkingCardProps {
  data: BenchmarkComparison;
}

export function BenchmarkingCard({ data }: BenchmarkingCardProps) {
  const t = useTranslations('premium');

  const ratingColors = {
    below_average: { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/30' },
    average: { bg: 'bg-yellow-500/20', text: 'text-yellow-400', border: 'border-yellow-500/30' },
    above_average: { bg: 'bg-green-500/20', text: 'text-green-400', border: 'border-green-500/30' },
    top_performer: { bg: 'bg-cyan-500/20', text: 'text-cyan-400', border: 'border-cyan-500/30' },
  };

  const metricRatingColors = {
    below: 'text-red-400',
    average: 'text-yellow-400',
    above: 'text-green-400',
    excellent: 'text-cyan-400',
  };

  const colors = ratingColors[data.overallRating];

  const metricsData = [
    { key: 'viewsPerVideo', label: t('viewsPerVideo'), ...data.metrics.viewsPerVideo },
    { key: 'engagementRate', label: t('engagementRate'), ...data.metrics.engagementRate },
    { key: 'uploadsPerMonth', label: t('uploadsPerMonth'), ...data.metrics.uploadsPerMonth },
    { key: 'videoDuration', label: t('videoDuration'), ...data.metrics.videoDuration },
    { key: 'viewsToSubRatio', label: t('viewsToSubRatio'), ...data.metrics.viewsToSubRatio },
  ];

  return (
    <div className="bg-zinc-800/50 rounded-2xl p-6 border border-zinc-700/50">
      <div className="flex items-center gap-2 mb-4">
        <h3 className="text-lg font-semibold text-zinc-200">{t('benchmarking')}</h3>
        <span className="px-2 py-0.5 text-xs font-medium bg-amber-500/20 text-amber-400 rounded-full">
          Pro+
        </span>
      </div>

      {/* Category & Overall Rating */}
      <div className="grid md:grid-cols-2 gap-4 mb-6">
        <div className="p-4 bg-zinc-900/50 rounded-xl border border-zinc-700/50">
          <p className="text-xs text-zinc-400 mb-1">{t('comparedTo')}</p>
          <p className="text-lg font-semibold text-white">{t(`categories.${data.categoryId}`)}</p>
          <p className="text-xs text-zinc-500">{t('industryBenchmarks')}</p>
        </div>
        <div className={`p-4 rounded-xl border ${colors.bg} ${colors.border}`}>
          <p className="text-xs text-zinc-400 mb-1">{t('overallRating')}</p>
          <p className={`text-lg font-semibold capitalize ${colors.text}`}>
            {t(`benchmark_${data.overallRating}`)}
          </p>
        </div>
      </div>

      {/* Metrics Comparison */}
      <div className="space-y-4 mb-6">
        {metricsData.map((metric) => (
          <div key={metric.key} className="bg-zinc-900/50 rounded-xl p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-zinc-300">{metric.label}</span>
              <span className={`text-xs font-medium px-2 py-0.5 rounded ${metricRatingColors[metric.rating]}`}>
                {metric.percentDiff >= 0 ? '+' : ''}{metric.percentDiff}%
              </span>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-zinc-500">{t('yourChannel')}</span>
                  <span className="text-white font-medium">
                    {metric.key === 'engagementRate' || metric.key === 'viewsToSubRatio'
                      ? `${metric.channel.toFixed(1)}%`
                      : formatNumber(metric.channel)}
                  </span>
                </div>
                <div className="h-2 bg-zinc-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      metric.rating === 'excellent' ? 'bg-cyan-500' :
                      metric.rating === 'above' ? 'bg-green-500' :
                      metric.rating === 'average' ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${Math.min(100, (metric.channel / Math.max(metric.channel, metric.benchmark)) * 100)}%` }}
                  />
                </div>
              </div>
              <div className="text-right w-20">
                <p className="text-xs text-zinc-500">{t('benchmark')}</p>
                <p className="text-xs text-zinc-400">
                  {metric.key === 'engagementRate' || metric.key === 'viewsToSubRatio'
                    ? `${metric.benchmark.toFixed(1)}%`
                    : formatNumber(metric.benchmark)}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Strengths & Improvements */}
      <div className="grid md:grid-cols-2 gap-4">
        {data.strengths.length > 0 && (
          <div className="p-3 bg-green-500/10 rounded-xl border border-green-500/20">
            <p className="text-sm font-medium text-green-400 mb-2">{t('strengths')}</p>
            <ul className="space-y-1">
              {data.strengths.map((s, i) => (
                <li key={i} className="text-xs text-zinc-300 flex items-start gap-2">
                  <span className="text-green-400 mt-0.5">✓</span>
                  {t(`insights.${s.key}`, s.params)}
                </li>
              ))}
            </ul>
          </div>
        )}
        {data.improvements.length > 0 && (
          <div className="p-3 bg-amber-500/10 rounded-xl border border-amber-500/20">
            <p className="text-sm font-medium text-amber-400 mb-2">{t('improvements')}</p>
            <ul className="space-y-1">
              {data.improvements.map((s, i) => (
                <li key={i} className="text-xs text-zinc-300 flex items-start gap-2">
                  <span className="text-amber-400 mt-0.5">→</span>
                  {t(`insights.${s.key}`, s.params)}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

// Related Channels Component (Pro+)
export interface RelatedChannel {
  id: string;
  title: string;
  thumbnailUrl: string;
  subscriberCount: number;
  videoCount: number;
  description: string;
}

interface RelatedChannelsCardProps {
  channels: RelatedChannel[];
  loading?: boolean;
}

export function RelatedChannelsCard({ channels, loading }: RelatedChannelsCardProps) {
  const t = useTranslations('premium');

  if (loading) {
    return (
      <div className="bg-zinc-800/50 rounded-2xl p-6 border border-zinc-700/50">
        <div className="flex items-center gap-2 mb-4">
          <h3 className="text-lg font-semibold text-zinc-200">{t('relatedChannels')}</h3>
          <span className="px-2 py-0.5 text-xs font-medium bg-amber-500/20 text-amber-400 rounded-full">
            Pro+
          </span>
        </div>
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (channels.length === 0) {
    return (
      <div className="bg-zinc-800/50 rounded-2xl p-6 border border-zinc-700/50">
        <div className="flex items-center gap-2 mb-4">
          <h3 className="text-lg font-semibold text-zinc-200">{t('relatedChannels')}</h3>
          <span className="px-2 py-0.5 text-xs font-medium bg-amber-500/20 text-amber-400 rounded-full">
            Pro+
          </span>
        </div>
        <div className="text-center py-8">
          <p className="text-zinc-400">{t('noRelatedChannels')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-zinc-800/50 rounded-2xl p-6 border border-zinc-700/50">
      <div className="flex items-center gap-2 mb-4">
        <h3 className="text-lg font-semibold text-zinc-200">{t('relatedChannels')}</h3>
        <span className="px-2 py-0.5 text-xs font-medium bg-amber-500/20 text-amber-400 rounded-full">
          Pro+
        </span>
      </div>

      <p className="text-sm text-zinc-400 mb-4">{t('relatedChannelsDesc')}</p>

      <div className="space-y-3">
        {channels.slice(0, 6).map((channel) => (
          <div
            key={channel.id}
            className="flex items-center gap-3 p-3 bg-zinc-900/50 rounded-xl border border-zinc-700/50 hover:border-purple-500/30 transition-colors"
          >
            {/* Thumbnail */}
            <div className="flex-shrink-0 w-12 h-12 bg-zinc-700 rounded-full overflow-hidden relative">
              {channel.thumbnailUrl && (
                <Image
                  src={channel.thumbnailUrl}
                  alt={channel.title}
                  fill
                  className="object-cover"
                  unoptimized
                />
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-medium text-white truncate">{channel.title}</h4>
              <div className="flex items-center gap-3 mt-1 text-xs text-zinc-400">
                <span>{formatNumber(channel.subscriberCount)} {t('subscribers')}</span>
                <span>·</span>
                <span>{channel.videoCount} {t('videos')}</span>
              </div>
            </div>

            {/* Analyze Button */}
            <Link
              href={`/?channel=https://youtube.com/channel/${channel.id}`}
              className="flex-shrink-0 px-3 py-1.5 bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/30 rounded-lg text-sm text-purple-400 hover:text-purple-300 transition-colors"
            >
              {t('analyzeChannel')}
            </Link>
          </div>
        ))}
      </div>

      {channels.length > 6 && (
        <p className="text-center text-sm text-zinc-500 mt-4">
          +{channels.length - 6} {t('moreChannels')}
        </p>
      )}
    </div>
  );
}

// Comment Analysis Component (VIP)
interface CommentAnalysisCardProps {
  data: CommentAnalysisResult;
  loading?: boolean;
}

const SENTIMENT_COLORS = {
  positive: '#22c55e',
  neutral: '#eab308',
  negative: '#ef4444',
};

export function CommentAnalysisCard({ data, loading }: CommentAnalysisCardProps) {
  const t = useTranslations('premium');

  if (loading) {
    return (
      <div className="bg-zinc-800/50 rounded-2xl p-6 border border-zinc-700/50">
        <div className="flex items-center gap-2 mb-4">
          <h3 className="text-lg font-semibold text-zinc-200">{t('commentAnalysis')}</h3>
          <span className="px-2 py-0.5 text-xs font-medium bg-purple-500/20 text-purple-400 rounded-full">
            VIP
          </span>
        </div>
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (data.totalComments === 0) {
    return (
      <div className="bg-zinc-800/50 rounded-2xl p-6 border border-zinc-700/50">
        <div className="flex items-center gap-2 mb-4">
          <h3 className="text-lg font-semibold text-zinc-200">{t('commentAnalysis')}</h3>
          <span className="px-2 py-0.5 text-xs font-medium bg-purple-500/20 text-purple-400 rounded-full">
            VIP
          </span>
        </div>
        <div className="text-center py-8">
          <p className="text-zinc-400">{t('noCommentsToAnalyze')}</p>
        </div>
      </div>
    );
  }

  const pieData = [
    { name: t('positive'), value: data.sentimentBreakdown.positive, color: SENTIMENT_COLORS.positive },
    { name: t('neutral'), value: data.sentimentBreakdown.neutral, color: SENTIMENT_COLORS.neutral },
    { name: t('negative'), value: data.sentimentBreakdown.negative, color: SENTIMENT_COLORS.negative },
  ].filter(item => item.value > 0);

  const overallColors = {
    positive: { bg: 'bg-green-500/20', text: 'text-green-400', border: 'border-green-500/30' },
    neutral: { bg: 'bg-yellow-500/20', text: 'text-yellow-400', border: 'border-yellow-500/30' },
    negative: { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/30' },
  };

  const colors = overallColors[data.overallSentiment];

  return (
    <div className="bg-zinc-800/50 rounded-2xl p-6 border border-zinc-700/50">
      <div className="flex items-center gap-2 mb-4">
        <h3 className="text-lg font-semibold text-zinc-200">{t('commentAnalysis')}</h3>
        <span className="px-2 py-0.5 text-xs font-medium bg-purple-500/20 text-purple-400 rounded-full">
          VIP
        </span>
      </div>

      {/* Overall Sentiment & Stats */}
      <div className="grid md:grid-cols-2 gap-6 mb-6">
        {/* Pie Chart */}
        <div>
          <p className="text-sm text-zinc-400 mb-2">{t('sentimentDistribution')}</p>
          <ResponsiveContainer width="100%" height={180}>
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
                formatter={(value) => [`${value as number} ${t('comments')}`, '']}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Stats */}
        <div className="space-y-3">
          <div className={`p-4 rounded-xl border ${colors.bg} ${colors.border}`}>
            <p className="text-xs text-zinc-400 mb-1">{t('overallSentiment')}</p>
            <p className={`text-xl font-semibold capitalize ${colors.text}`}>
              {t(`sentiment_${data.overallSentiment}`)}
            </p>
            <p className="text-xs text-zinc-500 mt-1">
              {t('avgScore')}: {data.averageSentimentScore.toFixed(2)}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-zinc-900/50 rounded-xl border border-zinc-700/50">
              <p className="text-xs text-zinc-400">{t('totalComments')}</p>
              <p className="text-lg font-bold text-white">{formatNumber(data.totalComments)}</p>
            </div>
            <div className="p-3 bg-zinc-900/50 rounded-xl border border-zinc-700/50">
              <p className="text-xs text-zinc-400">{t('avgLikes')}</p>
              <p className="text-lg font-bold text-white">{data.engagementMetrics.avgLikesPerComment}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Sentiment Breakdown Bar */}
      <div className="mb-6">
        <p className="text-sm text-zinc-400 mb-2">{t('sentimentBreakdown')}</p>
        <div className="h-4 bg-zinc-700 rounded-full overflow-hidden flex">
          <div
            className="bg-green-500 transition-all"
            style={{ width: `${data.sentimentPercentages.positive}%` }}
            title={`${t('positive')}: ${data.sentimentPercentages.positive}%`}
          />
          <div
            className="bg-yellow-500 transition-all"
            style={{ width: `${data.sentimentPercentages.neutral}%` }}
            title={`${t('neutral')}: ${data.sentimentPercentages.neutral}%`}
          />
          <div
            className="bg-red-500 transition-all"
            style={{ width: `${data.sentimentPercentages.negative}%` }}
            title={`${t('negative')}: ${data.sentimentPercentages.negative}%`}
          />
        </div>
        <div className="flex justify-between mt-2 text-xs">
          <span className="text-green-400">{data.sentimentPercentages.positive}% {t('positive')}</span>
          <span className="text-yellow-400">{data.sentimentPercentages.neutral}% {t('neutral')}</span>
          <span className="text-red-400">{data.sentimentPercentages.negative}% {t('negative')}</span>
        </div>
      </div>

      {/* Top Keywords */}
      {data.topKeywords.length > 0 && (
        <div className="mb-6">
          <p className="text-sm text-zinc-400 mb-2">{t('topKeywords')}</p>
          <div className="flex flex-wrap gap-2">
            {data.topKeywords.slice(0, 15).map((keyword, i) => (
              <span
                key={i}
                className={`px-2 py-1 rounded-full text-xs font-medium ${
                  keyword.sentiment === 'positive'
                    ? 'bg-green-500/10 text-green-400'
                    : keyword.sentiment === 'negative'
                    ? 'bg-red-500/10 text-red-400'
                    : 'bg-zinc-700 text-zinc-300'
                }`}
              >
                {keyword.word}
                <span className="ml-1 opacity-60">({keyword.count})</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Sample Comments */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* Top Positive */}
        {data.topPositiveComments.length > 0 && (
          <div className="p-3 bg-green-500/10 rounded-xl border border-green-500/20">
            <p className="text-sm font-medium text-green-400 mb-2">{t('topPositiveComments')}</p>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {data.topPositiveComments.slice(0, 3).map((item, i) => (
                <div key={i} className="text-xs text-zinc-300 p-2 bg-zinc-900/50 rounded">
                  <p className="line-clamp-2">&quot;{item.comment.text}&quot;</p>
                  <p className="text-zinc-500 mt-1">
                    {item.comment.likeCount} {t('likes')}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Top Negative */}
        {data.topNegativeComments.length > 0 && (
          <div className="p-3 bg-red-500/10 rounded-xl border border-red-500/20">
            <p className="text-sm font-medium text-red-400 mb-2">{t('topNegativeComments')}</p>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {data.topNegativeComments.slice(0, 3).map((item, i) => (
                <div key={i} className="text-xs text-zinc-300 p-2 bg-zinc-900/50 rounded">
                  <p className="line-clamp-2">&quot;{item.comment.text}&quot;</p>
                  <p className="text-zinc-500 mt-1">
                    {item.comment.likeCount} {t('likes')}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Disclaimer */}
      <p className="text-xs text-zinc-500 mt-4 italic">
        {t('commentAnalysisDisclaimer')}
      </p>
    </div>
  );
}

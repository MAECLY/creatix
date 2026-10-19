'use client';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { ChannelRevenueInput } from './ChannelRevenueInput';
import { ProjectionsCard } from './ProjectionsCard';
import { SponsorshipRateCard } from './SponsorshipRateCard';
import { CountrySelect } from './CountrySelect';
import type { ChannelRevenueAnalysis, NicheCategory } from '@/types/revenue';
import { COUNTRIES, NICHE_MULTIPLIERS } from '@/lib/revenue';

interface AnalysisTabProps {
  analysis: ChannelRevenueAnalysis | null;
  loading: boolean;
  error: string | null;
  countryCode: string;
  niche: NicheCategory;
  onCountryChange: (code: string) => void;
  onNicheChange: (niche: NicheCategory) => void;
  onAnalyze: (channelUrl: string) => Promise<void>;
  onReset: () => void;
}

export function AnalysisTab({
  analysis,
  loading,
  error,
  countryCode,
  niche,
  onCountryChange,
  onNicheChange,
  onAnalyze,
  onReset,
}: AnalysisTabProps) {
  const t = useTranslations('tools.revenueCalculator');
  const tc = useTranslations('toolConnections');
  const router = useRouter();

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    }
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (!analysis) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-zinc-800/50 rounded-xl border border-zinc-700/50 p-6 mb-6">
          <h3 className="text-lg font-semibold text-white mb-4">
            {t('analysis.settings')}
          </h3>

          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">
                {t('analysis.audienceCountry')}
              </label>
              <CountrySelect
                value={countryCode}
                onChange={onCountryChange}
                countries={COUNTRIES}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">
                {t('analysis.channelNiche')}
              </label>
              <select
                value={niche}
                onChange={(e) => onNicheChange(e.target.value as NicheCategory)}
                className="w-full px-4 py-2.5 bg-zinc-800 border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-cyan-500"
              >
                {NICHE_MULTIPLIERS.map((n) => (
                  <option key={n.id} value={n.id}>
                    {t(`niches.${n.labelKey}`)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <ChannelRevenueInput
            onSubmit={onAnalyze}
            loading={loading}
            error={error}
          />
        </div>

        {/* Empty State */}
        <div className="text-center py-12">
          <div className="w-20 h-20 mx-auto mb-6 bg-zinc-800 rounded-full flex items-center justify-center">
            <svg
              className="w-10 h-10 text-zinc-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">
            {t('analysis.emptyTitle')}
          </h2>
          <p className="text-zinc-400 max-w-md mx-auto">
            {t('analysis.emptyDesc')}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Channel Header */}
      <div className="bg-zinc-800/50 rounded-xl border border-zinc-700/50 p-4">
        <div className="flex items-center gap-4">
          {analysis.channelThumbnail && (
            <div className="relative w-14 h-14 rounded-full overflow-hidden flex-shrink-0">
              <Image
                src={analysis.channelThumbnail}
                alt={analysis.channelTitle}
                fill
                className="object-cover"
                unoptimized
              />
            </div>
          )}
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-white">
              {analysis.channelTitle}
            </h3>
            <div className="flex gap-4 text-sm text-zinc-400">
              <span>{t('analysisSummary.subs', { count: formatNumber(analysis.subscriberCount) })}</span>
              <span>{t('analysisSummary.views', { count: formatNumber(analysis.totalViews) })}</span>
              <span>{t('analysisSummary.videos', { count: analysis.totalVideos })}</span>
            </div>
          </div>
          <button
            onClick={onReset}
            className="px-4 py-2 text-sm text-zinc-400 hover:text-white hover:bg-zinc-700 rounded-lg transition-colors"
          >
            {t('analysis.analyzeAnother')}
          </button>
        </div>

        {/* Tool Connections */}
        <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-zinc-700/50">
          <button
            onClick={() => router.push(`/tools/tags-extractor?channel=${encodeURIComponent(analysis.channelTitle)}`)}
            className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 rounded-lg text-sm text-emerald-400 hover:text-emerald-300 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
            {tc('analyzeTags')}
          </button>
          <button
            onClick={() => router.push(`/tools/ads-analyzer?channel=${encodeURIComponent(analysis.channelTitle)}&tab=selector`)}
            className="flex items-center gap-2 px-3 py-1.5 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 rounded-lg text-sm text-purple-400 hover:text-purple-300 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            {tc('optimizeAds')}
          </button>
          <button
            onClick={() => router.push(`/tools/title-generator?channel=${encodeURIComponent(analysis.channelTitle)}`)}
            className="flex items-center gap-2 px-3 py-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 rounded-lg text-sm text-cyan-400 hover:text-cyan-300 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            {tc('viewPatterns')}
          </button>
        </div>
      </div>

      {/* Revenue Overview */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-cyan-900/30 to-blue-900/30 rounded-xl border border-cyan-500/30 p-5">
          <p className="text-xs text-zinc-400 mb-1">
            {t('analysis.estimatedMonthly')}
          </p>
          <p className="text-3xl font-bold text-white">
            {formatCurrency(analysis.estimatedMonthlyRevenue.mid)}
          </p>
          <p className="text-xs text-zinc-400 mt-1">
            {formatCurrency(analysis.estimatedMonthlyRevenue.low)} -{' '}
            {formatCurrency(analysis.estimatedMonthlyRevenue.high)}
          </p>
        </div>

        <div className="bg-zinc-800/50 rounded-xl border border-zinc-700/50 p-5">
          <p className="text-xs text-zinc-400 mb-1">
            {t('analysis.avgViewsMonth')}
          </p>
          <p className="text-3xl font-bold text-white">
            {formatNumber(analysis.avgViewsPerMonth)}
          </p>
          <p className="text-xs text-zinc-400 mt-1">
            {t('analysis.avgPerVideo')}: {formatNumber(analysis.avgViewsPerVideo)}
          </p>
        </div>

        <div className="bg-zinc-800/50 rounded-xl border border-zinc-700/50 p-5">
          <p className="text-xs text-zinc-400 mb-1">
            {t('analysis.growth')}
          </p>
          <p
            className={`text-3xl font-bold ${
              analysis.viewGrowthRate > 0
                ? 'text-green-400'
                : analysis.viewGrowthRate < 0
                ? 'text-red-400'
                : 'text-zinc-400'
            }`}
          >
            {analysis.viewGrowthRate > 0 ? '+' : ''}
            {analysis.viewGrowthRate}%
          </p>
          <p className="text-xs text-zinc-400 mt-1">
            {t('analysis.vsLastMonth')}
          </p>
        </div>
      </div>

      {/* Format Distribution */}
      <div className="bg-zinc-800/50 rounded-xl border border-zinc-700/50 p-5">
        <h3 className="text-lg font-semibold text-white mb-4">
          {t('analysis.formatDistribution')}
        </h3>

        <div className="flex gap-2 h-4 rounded-full overflow-hidden mb-4">
          {analysis.formatDistribution.shorts > 0 && (
            <div
              className="bg-purple-500 transition-all"
              style={{ width: `${analysis.formatDistribution.shorts}%` }}
              title={t('formatShare.shorts', { percent: analysis.formatDistribution.shorts.toFixed(1) })}
            />
          )}
          {analysis.formatDistribution.regular > 0 && (
            <div
              className="bg-cyan-500 transition-all"
              style={{ width: `${analysis.formatDistribution.regular}%` }}
              title={t('formatShare.regular', { percent: analysis.formatDistribution.regular.toFixed(1) })}
            />
          )}
          {analysis.formatDistribution.long > 0 && (
            <div
              className="bg-green-500 transition-all"
              style={{ width: `${analysis.formatDistribution.long}%` }}
              title={t('formatShare.long', { percent: analysis.formatDistribution.long.toFixed(1) })}
            />
          )}
        </div>

        <div className="flex justify-between text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-purple-500 rounded" />
            <span className="text-zinc-400">
              {t('formatShare.shorts', { percent: analysis.formatDistribution.shorts.toFixed(1) })}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-cyan-500 rounded" />
            <span className="text-zinc-400">
              {t('formatShare.regular', { percent: analysis.formatDistribution.regular.toFixed(1) })}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded" />
            <span className="text-zinc-400">
              {t('formatShare.long', { percent: analysis.formatDistribution.long.toFixed(1) })}
            </span>
          </div>
        </div>
      </div>

      {/* Projections and Sponsorship */}
      <div className="grid md:grid-cols-2 gap-6">
        <ProjectionsCard
          projections={analysis.projections}
          growthRate={analysis.viewGrowthRate}
        />
        <SponsorshipRateCard rates={analysis.sponsorshipRates} />
      </div>

      {/* Insights */}
      {analysis.insights.length > 0 && (
        <div className="bg-zinc-800/50 rounded-xl border border-zinc-700/50 p-5">
          <h3 className="text-lg font-semibold text-white mb-4">
            {t('analysis.insights')}
          </h3>

          <div className="grid md:grid-cols-2 gap-3">
            {analysis.insights.map((insight, index) => (
              <div
                key={index}
                className={`p-3 rounded-lg border ${
                  insight.type === 'positive'
                    ? 'bg-green-500/10 border-green-500/30'
                    : insight.type === 'warning'
                    ? 'bg-yellow-500/10 border-yellow-500/30'
                    : 'bg-zinc-700/50 border-zinc-600/50'
                }`}
              >
                <div className="flex items-start gap-2">
                  <span
                    className={`text-lg ${
                      insight.type === 'positive'
                        ? 'text-green-400'
                        : insight.type === 'warning'
                        ? 'text-yellow-400'
                        : 'text-zinc-400'
                    }`}
                  >
                    {insight.type === 'positive'
                      ? '✓'
                      : insight.type === 'warning'
                      ? '⚠'
                      : '•'}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-white">
                      {t(`insights.${insight.titleKey}`)}
                      {insight.value && (
                        <span className="ml-2 text-cyan-400">{insight.value}</span>
                      )}
                    </p>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      {t(`insights.${insight.descriptionKey}`)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

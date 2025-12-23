'use client';

import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import {
  formatNumber,
  formatDuration,
  detectViralVideos,
  calculateChannelHealthScore,
  predictGrowth,
  analyzeCategoryPerformance,
  generateShortsBreakdown,
  generateUploadScheduleAnalysis,
  generateEngagementMetrics,
  generateMonetizationInsights,
} from '@/lib/youtube';
import { compareToBenchmarks, type ChannelMetrics } from '@/lib/benchmarks';
import { useYouTubeAnalysis } from '@/hooks/useYouTubeAnalysis';
import { useSearchHistory } from '@/hooks/useSearchHistory';
import { useUrlValidation } from '@/hooks/useUrlValidation';
import { usePremium } from '@/contexts/PremiumContext';
import StatsCard from '@/components/home/analytics/StatsCard';
import { MonthlyBarChart, YearlyBarChart, ViewsTrendChart, YearDistributionPie } from '@/components/home/analytics/Charts';
import TopVideos from '@/components/home/analytics/TopVideos';
import MonthlyTable from '@/components/home/analytics/MonthlyTable';
import VideoTable from '@/components/home/analytics/VideoTable';
import AnalysisProgress from '@/components/home/analytics/AnalysisProgress';
import ChannelBanner from '@/components/home/analytics/ChannelBanner';
import SearchHistoryDropdown from '@/components/home/history/SearchHistoryDropdown';
import ExportButtons from '@/components/home/analytics/ExportButtons';
import RegistrationPromptModal from '@/components/shared/modals/RegistrationPromptModal';
import { ToolConnections } from '@/components/channel-analyzer';
import {
  ShortsBreakdownCard,
  UploadScheduleCard,
  EngagementScoreCard,
  MonetizationInsightsCard,
  ViralVideosCard,
  ChannelHealthCard,
  GrowthPredictionCard,
  CategoryPerformanceCard,
  BenchmarkingCard,
  RelatedChannelsCard,
  CommentAnalysisCard,
  type RelatedChannel,
} from '@/components/home/analytics/PremiumFeatures';
import { type CommentAnalysisResult } from '@/lib/comments';
import PremiumGate from '@/components/shared/premium/PremiumGate';
import { X } from 'lucide-react';
import type { PremiumTier } from '@/lib/kofi';

type TabType = 'overview' | 'monthly' | 'yearly' | 'top' | 'all';

interface ChannelAnalyzerContentProps {
  isAuthenticated: boolean;
  tier: PremiumTier;
}

export default function ChannelAnalyzerContent({ isAuthenticated, tier: initialTier }: ChannelAnalyzerContentProps) {
  const tHome = useTranslations('home');
  const tTabs = useTranslations('tabs');
  const tStats = useTranslations('stats');
  const tCharts = useTranslations('charts');
  const tTopVideos = useTranslations('topVideos');
  const tYearly = useTranslations('yearly');
  const tCommon = useTranslations('common');
  const tErrors = useTranslations('errors');
  const tTools = useTranslations('tools.channelAnalyzer');
  const tAbout = useTranslations('toolsAbout');
  const tPremium = useTranslations('premium');

  const searchParams = useSearchParams();
  const hasInitializedFromParams = useRef(false);
  const [url, setUrl] = useState('');

  // Chart refs for export
  const monthlyChartRef = useRef<HTMLDivElement>(null);
  const yearlyChartRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [lastAnalyzedUrl, setLastAnalyzedUrl] = useState('');

  // Premium features
  const { canUseFeature, tier: hookTier, loading: premiumLoading } = usePremium();
  const _tier = premiumLoading ? initialTier : hookTier;

  // State for async premium features (comments and related channels)
  const [relatedChannels, setRelatedChannels] = useState<RelatedChannel[]>([]);
  const [relatedChannelsLoading, setRelatedChannelsLoading] = useState(false);
  const [commentsData, setCommentsData] = useState<CommentAnalysisResult | null>(null);
  const [commentsLoading, setCommentsLoading] = useState(false);

  const { loading, progress, steps, error, data, analyze, reset, limitReached, resetLimit } = useYouTubeAnalysis();
  const { validationState, errorKey, validateRealTime, validateFull, reset: resetValidation } = useUrlValidation();
  const {
    history,
    fetchHistory,
    addToHistory,
    toggleBookmarkByChannelId,
    isBookmarked,
  } = useSearchHistory();

  // Compute premium insights data when analysis data is available
  const premiumInsights = useMemo(() => {
    if (!data) return null;

    const videos = data.videos;
    const channel = data.channel;

    // Supporter tier features
    const shortsBreakdown = generateShortsBreakdown(videos);
    const uploadSchedule = generateUploadScheduleAnalysis(videos);
    const engagementMetrics = generateEngagementMetrics(videos);

    // Pro tier features
    const viralVideos = detectViralVideos(videos);
    const categoryPerformance = analyzeCategoryPerformance(videos);

    // Benchmark data
    const channelMetrics: ChannelMetrics = {
      avgViewsPerVideo: data.avgViews,
      avgEngagementRate: engagementMetrics.likeToViewRatio,
      uploadsPerMonth: videos.length / Math.max(1, Object.keys(data.monthlyStats).length),
      avgVideoDurationMinutes: data.avgDuration / 60,
      viewsToSubRatio: data.totalViews / Math.max(1, channel.subscriberCount),
    };
    const benchmarking = compareToBenchmarks(channelMetrics);

    // VIP tier features
    const channelHealth = calculateChannelHealthScore(channel, videos);
    const growthPrediction = predictGrowth(channel, videos);
    const monetization = generateMonetizationInsights(channel, videos);

    return {
      shortsBreakdown,
      uploadSchedule,
      engagementMetrics,
      viralVideos,
      categoryPerformance,
      benchmarking,
      channelHealth,
      growthPrediction,
      monetization,
    };
  }, [data]);

  // Fetch related channels when data is available and user has access
  const fetchRelatedChannels = useCallback(async () => {
    if (!data || !canUseFeature('relatedChannels')) return;

    setRelatedChannelsLoading(true);
    try {
      const response = await fetch(`/api/youtube/related-channels?channelId=${data.channel.id}`);
      if (response.ok) {
        const result = await response.json();
        setRelatedChannels(result.channels || []);
      }
    } catch (err) {
      console.error('Failed to fetch related channels:', err);
    } finally {
      setRelatedChannelsLoading(false);
    }
  }, [data, canUseFeature]);

  // Fetch comments analysis when data is available and user has access
  const fetchCommentsAnalysis = useCallback(async () => {
    if (!data || !canUseFeature('commentAnalysis')) return;

    setCommentsLoading(true);
    try {
      // Get top 5 video IDs for comment analysis
      const topVideoIds = data.videos
        .sort((a, b) => b.viewCount - a.viewCount)
        .slice(0, 5)
        .map(v => v.id);

      const response = await fetch('/api/youtube/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ videoIds: topVideoIds }),
      });

      if (response.ok) {
        const result = await response.json();
        setCommentsData(result);
      }
    } catch (err) {
      console.error('Failed to fetch comments:', err);
    } finally {
      setCommentsLoading(false);
    }
  }, [data, canUseFeature]);

  // Trigger async fetches when data becomes available
  useEffect(() => {
    if (data && !premiumLoading) {
      fetchRelatedChannels();
      fetchCommentsAnalysis();
    }
  }, [data, premiumLoading, fetchRelatedChannels, fetchCommentsAnalysis]);

  // Handle URL parameters on mount
  useEffect(() => {
    if (hasInitializedFromParams.current) return;

    const channelParam = searchParams.get('channel');
    const urlParam = searchParams.get('url');

    if (urlParam || channelParam) {
      hasInitializedFromParams.current = true;
      const analyzeUrl = urlParam || `https://www.youtube.com/@${channelParam}`;

      // Use requestAnimationFrame to avoid synchronous setState in effect
      requestAnimationFrame(() => {
        setUrl(analyzeUrl);
        setLastAnalyzedUrl(analyzeUrl);
        analyze(analyzeUrl);
      });
    }
  }, [searchParams, analyze]);

  // Fetch history on mount
  useEffect(() => {
    if (isAuthenticated) {
      fetchHistory();
    }
  }, [isAuthenticated, fetchHistory]);

  // Save to history after successful analysis
  useEffect(() => {
    if (data && isAuthenticated && lastAnalyzedUrl) {
      addToHistory({
        channel_id: data.channel.id,
        channel_title: data.channel.title,
        channel_thumbnail_url: data.channel.thumbnailUrl,
        subscriber_count: data.channel.subscriberCount,
        video_count: data.channel.videoCount,
        search_url: lastAnalyzedUrl,
      });
    }
  }, [data, isAuthenticated, lastAnalyzedUrl, addToHistory]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url || !validateFull(url)) return;
    setLastAnalyzedUrl(url);
    analyze(url);
  };

  const handleSelectFromHistory = (searchUrl: string) => {
    setUrl(searchUrl);
    setLastAnalyzedUrl(searchUrl);
    analyze(searchUrl);
  };

  const handleClear = () => {
    setUrl('');
    setLastAnalyzedUrl('');
    setActiveTab('overview');
    reset();
    resetValidation();
  };

  const tabs: { id: TabType; label: string }[] = [
    { id: 'overview', label: tTabs('overview') },
    { id: 'monthly', label: tTabs('monthly') },
    { id: 'yearly', label: tTabs('yearly') },
    { id: 'top', label: tTabs('top') },
    { id: 'all', label: tTabs('all') },
  ];

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-3 mb-2">
          <h1 className="text-3xl md:text-4xl font-bold text-white">
            {tTools('title')}
          </h1>
          <span className="px-2 py-1 bg-gradient-to-r from-emerald-600/20 to-green-600/20 border border-emerald-500/30 rounded text-xs font-medium text-emerald-400">
            {tTools('freeBadge')}
          </span>
        </div>
        <p className="text-zinc-400 text-lg">{tTools('description')}</p>
        <Link
          href="/tools/channel-analyzer/about"
          className="inline-flex items-center gap-1 mt-2 text-sm text-zinc-500 hover:text-cyan-400 transition-colors"
        >
          {tAbout('learnMore')}
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </Link>
      </div>

      {/* Search Form */}
      <form onSubmit={handleSubmit} className={`max-w-2xl mx-auto ${isAuthenticated && history.length > 0 && !loading && !data ? 'mb-6' : 'mb-12'}`}>
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <input
              type="text"
              value={url}
              onChange={(e) => {
                const newUrl = e.target.value;
                setUrl(newUrl);
                validateRealTime(newUrl);
              }}
              aria-label={tHome('placeholder')}
              placeholder={tHome('placeholder')}
              className={`w-full px-6 py-4 pr-12 bg-zinc-800 border rounded-xl text-zinc-200 placeholder-zinc-500 focus:outline-none focus:ring-2 transition-all ${
                validationState === 'valid'
                  ? 'border-green-500 focus:border-green-500 focus:ring-green-500/20'
                  : validationState === 'invalid'
                  ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
                  : 'border-zinc-700 focus:border-cyan-500 focus:ring-cyan-500/20'
              }`}
              disabled={loading}
            />
            {(url || data) && !loading && (
              <button
                type="button"
                onClick={handleClear}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-zinc-500 hover:text-zinc-300 transition-colors"
                aria-label={tCommon('clear')}
              >
                <X size={20} />
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={loading || !url}
            className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl hover:from-cyan-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105 hover:shadow-lg hover:shadow-cyan-500/25"
          >
            {loading ? tHome('analyzing') : tHome('analyze')}
          </button>
        </div>
        {validationState === 'invalid' && errorKey && (
          <p className="mt-2 text-sm text-red-400">{tErrors(errorKey)}</p>
        )}
      </form>

      {/* Search History Dropdown */}
      {isAuthenticated && !loading && !data && history.length > 0 && (
        <div className="max-w-2xl mx-auto mb-12">
          <SearchHistoryDropdown
            history={history}
            onSelectChannel={handleSelectFromHistory}
            onViewAll={() => {}}
          />
        </div>
      )}

      {/* Loading Progress */}
      {loading && (
        <div className="mb-12">
          <AnalysisProgress
            progress={progress}
            steps={steps}
            currentStep={steps.findIndex(s => s.status === 'in_progress') + 1}
          />
        </div>
      )}

      {/* Error Message */}
      {error && !loading && (
        <div className="max-w-2xl mx-auto mb-8 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400">
          <p className="font-medium">{tCommon('error')}:</p>
          <p>{error}</p>
        </div>
      )}

      {/* Results */}
      {data && !loading && (
        <>
          {/* Channel Banner with Bookmark */}
          <ChannelBanner
            channel={data.channel}
            isAuthenticated={isAuthenticated}
            isBookmarked={isBookmarked(data.channel.id)}
            onToggleBookmark={() => toggleBookmarkByChannelId(data.channel.id)}
          />

          {/* Tabs and Export */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div className="flex flex-wrap gap-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-6 py-2 rounded-full font-medium transition-all ${
                    activeTab === tab.id
                      ? 'bg-cyan-500 text-white'
                      : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Export Buttons - Premium Feature */}
            <ExportButtons
              data={data}
              chartRefs={{
                monthlyChart: monthlyChartRef,
                yearlyChart: yearlyChartRef,
              }}
            />
          </div>

          {/* Tab Content */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatsCard title={tStats('totalVideos')} value={data.totalVideos} />
                <StatsCard title={tStats('totalViews')} value={formatNumber(data.totalViews)} />
                <StatsCard
                  title={tStats('avgViews')}
                  value={formatNumber(Math.round(data.avgViews))}
                  subtitle={tStats('perVideo')}
                />
                <StatsCard
                  title={tStats('avgDuration')}
                  value={formatDuration(Math.round(data.avgDuration))}
                />
                <StatsCard
                  title={tStats('totalContent')}
                  value={formatDuration(data.totalDuration)}
                />
                <StatsCard
                  title={tStats('activeMonths')}
                  value={Object.keys(data.monthlyStats).length}
                />
                <StatsCard
                  title={tStats('videosPerMonth')}
                  value={(data.totalVideos / Object.keys(data.monthlyStats).length).toFixed(1)}
                  subtitle={tStats('average')}
                />
                <StatsCard
                  title={tStats('activeYears')}
                  value={Object.keys(data.yearlyStats).length}
                />
              </div>

              {/* Charts Row */}
              <div ref={monthlyChartRef} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <MonthlyBarChart
                  data={data.monthlyStats}
                  dataKey="count"
                  title={tCharts('videosByMonth')}
                  color="#06b6d4"
                />
                <MonthlyBarChart
                  data={data.monthlyStats}
                  dataKey="totalViews"
                  title={tCharts('viewsByMonth')}
                  color="#8b5cf6"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ViewsTrendChart data={data.monthlyStats} />
                <YearDistributionPie data={data.yearlyStats} />
              </div>

              {/* Premium Insights Section */}
              {premiumInsights && (
                <div className="space-y-8">
                  {/* Section Header */}
                  <div className="flex items-center gap-3">
                    <h2 className="text-xl font-semibold text-white">{tPremium('premiumInsights')}</h2>
                    <div className="h-px flex-1 bg-gradient-to-r from-zinc-700 to-transparent" />
                  </div>

                  {/* Supporter Tier Features */}
                  <div className="space-y-6">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-1 text-xs font-medium bg-cyan-500/20 text-cyan-400 rounded-full">
                        {tPremium('supporter')}
                      </span>
                      <span className="text-sm text-zinc-500">{tPremium('tierFeatures')}</span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <PremiumGate requiredTier="supporter" feature="shortsBreakdown">
                        <ShortsBreakdownCard data={premiumInsights.shortsBreakdown} />
                      </PremiumGate>
                      <PremiumGate requiredTier="supporter" feature="uploadScheduleAnalysis">
                        <UploadScheduleCard data={premiumInsights.uploadSchedule} />
                      </PremiumGate>
                    </div>

                    <PremiumGate requiredTier="supporter" feature="engagementScore">
                      <EngagementScoreCard data={premiumInsights.engagementMetrics} />
                    </PremiumGate>
                  </div>

                  {/* Pro Tier Features */}
                  <div className="space-y-6">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-1 text-xs font-medium bg-purple-500/20 text-purple-400 rounded-full">
                        {tPremium('pro')}
                      </span>
                      <span className="text-sm text-zinc-500">{tPremium('tierFeatures')}</span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <PremiumGate requiredTier="pro" feature="viralDetection">
                        <ViralVideosCard data={premiumInsights.viralVideos} />
                      </PremiumGate>
                      <PremiumGate requiredTier="pro" feature="categoryPerformance">
                        <CategoryPerformanceCard data={premiumInsights.categoryPerformance} />
                      </PremiumGate>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <PremiumGate requiredTier="pro" feature="benchmarking">
                        <BenchmarkingCard data={premiumInsights.benchmarking} />
                      </PremiumGate>
                      <PremiumGate requiredTier="pro" feature="relatedChannels">
                        <RelatedChannelsCard
                          channels={relatedChannels}
                          loading={relatedChannelsLoading}
                        />
                      </PremiumGate>
                    </div>
                  </div>

                  {/* VIP Tier Features */}
                  <div className="space-y-6">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-1 text-xs font-medium bg-amber-500/20 text-amber-400 rounded-full">
                        {tPremium('vip')}
                      </span>
                      <span className="text-sm text-zinc-500">{tPremium('tierFeatures')}</span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <PremiumGate requiredTier="vip" feature="channelHealthScore">
                        <ChannelHealthCard data={premiumInsights.channelHealth} />
                      </PremiumGate>
                      <PremiumGate requiredTier="vip" feature="growthPrediction">
                        <GrowthPredictionCard data={premiumInsights.growthPrediction} />
                      </PremiumGate>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <PremiumGate requiredTier="vip" feature="monetizationInsights">
                        <MonetizationInsightsCard data={premiumInsights.monetization} />
                      </PremiumGate>
                      <PremiumGate requiredTier="vip" feature="commentAnalysis">
                        <CommentAnalysisCard
                          data={commentsData || {
                            totalComments: 0,
                            sentimentBreakdown: { positive: 0, neutral: 0, negative: 0 },
                            sentimentPercentages: { positive: 0, neutral: 0, negative: 0 },
                            averageSentimentScore: 0,
                            overallSentiment: 'neutral',
                            topPositiveComments: [],
                            topNegativeComments: [],
                            mostEngagedComments: [],
                            topKeywords: [],
                            engagementMetrics: { avgLikesPerComment: 0, avgRepliesPerComment: 0, totalLikes: 0, totalReplies: 0 },
                          }}
                          loading={commentsLoading}
                        />
                      </PremiumGate>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'monthly' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <MonthlyBarChart
                  data={data.monthlyStats}
                  dataKey="count"
                  title={tCharts('uploadedByMonth')}
                  color="#06b6d4"
                />
                <MonthlyBarChart
                  data={data.monthlyStats}
                  dataKey="totalViews"
                  title={tCharts('totalViewsByMonth')}
                  color="#8b5cf6"
                />
              </div>
              <MonthlyBarChart
                data={data.monthlyStats}
                dataKey="avgViews"
                title={tCharts('avgViewsByMonth')}
                color="#10b981"
              />
              <MonthlyTable data={data.monthlyStats} />
            </div>
          )}

          {activeTab === 'yearly' && (
            <div className="space-y-8">
              <div ref={yearlyChartRef}>
                <YearlyBarChart data={data.yearlyStats} />
              </div>
              <YearDistributionPie data={data.yearlyStats} />

              {/* Yearly Stats Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.entries(data.yearlyStats)
                  .sort(([a], [b]) => b.localeCompare(a))
                  .map(([year, stats]) => (
                    <div
                      key={year}
                      className="bg-zinc-800/50 rounded-2xl p-6 border border-zinc-700/50"
                    >
                      <h3 className="text-3xl font-bold text-cyan-400 mb-2">{year}</h3>
                      <div className="space-y-2 text-sm">
                        <p className="text-zinc-300">
                          <span className="text-zinc-500">{tYearly('videos')}:</span> {stats.count}
                        </p>
                        <p className="text-zinc-300">
                          <span className="text-zinc-500">{tYearly('views')}:</span>{' '}
                          {formatNumber(stats.totalViews)}
                        </p>
                        <p className="text-zinc-300">
                          <span className="text-zinc-500">{tYearly('average')}:</span>{' '}
                          {formatNumber(Math.round(stats.avgViews))} {tYearly('viewsPerVideo')}
                        </p>
                        <p className="text-zinc-300">
                          <span className="text-zinc-500">{tYearly('duration')}:</span>{' '}
                          {formatDuration(stats.totalDuration)}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {activeTab === 'top' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <TopVideos
                videos={data.videos}
                title={tTopVideos('byViews')}
                sortBy="viewCount"
                limit={10}
              />
              <TopVideos
                videos={data.videos}
                title={tTopVideos('byDuration')}
                sortBy="durationSeconds"
                limit={10}
              />
            </div>
          )}

          {activeTab === 'all' && <VideoTable videos={data.videos} />}

          {/* Tool Connections - Cross-selling CTAs */}
          <ToolConnections
            channel={data.channel}
            topVideoId={data.videos[0]?.id}
          />
        </>
      )}

      {/* Registration Prompt Modal */}
      <RegistrationPromptModal
        isOpen={limitReached}
        onClose={resetLimit}
      />
    </div>
  );
}

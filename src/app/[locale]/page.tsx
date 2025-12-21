'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { formatNumber, formatDuration } from '@/lib/youtube';
import { useYouTubeAnalysis } from '@/hooks/useYouTubeAnalysis';
import { useSearchHistory } from '@/hooks/useSearchHistory';
import { useUrlValidation } from '@/hooks/useUrlValidation';
import StatsCard from '@/components/home/analytics/StatsCard';
import { MonthlyBarChart, YearlyBarChart, ViewsTrendChart, YearDistributionPie } from '@/components/home/analytics/Charts';
import TopVideos from '@/components/home/analytics/TopVideos';
import MonthlyTable from '@/components/home/analytics/MonthlyTable';
import VideoTable from '@/components/home/analytics/VideoTable';
import Header from '@/components/shared/layout/Header';
import AnalysisProgress from '@/components/home/analytics/AnalysisProgress';
import ChannelBanner from '@/components/home/analytics/ChannelBanner';
import SearchHistoryDropdown from '@/components/home/history/SearchHistoryDropdown';
import SearchHistoryModal from '@/components/home/history/SearchHistoryModal';
import HeroSection from '@/components/home/HeroSection';
import SocialProofBar from '@/components/home/SocialProofBar';
import ToolsShowcase from '@/components/home/ToolsShowcase';
import FeaturesSection from '@/components/home/FeaturesSection';
import HowItWorks from '@/components/home/HowItWorks';
import TestimonialsSection from '@/components/home/TestimonialsSection';
import HomeFAQ from '@/components/home/HomeFAQ';
import ExampleChannels from '@/components/home/ExampleChannels';
import ExportButtons from '@/components/home/analytics/ExportButtons';
import RegistrationPromptModal from '@/components/shared/modals/RegistrationPromptModal';
import { ToolConnections } from '@/components/channel-analyzer';
import { AdsterraBanner, AdsterraNative, AdWrapper } from '@/components/ads';
import { X } from 'lucide-react';

type TabType = 'overview' | 'monthly' | 'yearly' | 'top' | 'all';

export default function Home() {
  const tHome = useTranslations('home');
  const tTabs = useTranslations('tabs');
  const tStats = useTranslations('stats');
  const tCharts = useTranslations('charts');
  const tTopVideos = useTranslations('topVideos');
  const tYearly = useTranslations('yearly');
  const tCommon = useTranslations('common');
  const tErrors = useTranslations('errors');

  const [url, setUrl] = useState('');
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [lastAnalyzedUrl, setLastAnalyzedUrl] = useState('');

  const { loading, progress, steps, error, data, analyze, reset, limitReached, resetLimit } = useYouTubeAnalysis();
  const { validationState, errorKey, validateRealTime, validateFull, reset: resetValidation } = useUrlValidation();
  const {
    history,
    isAuthenticated,
    fetchHistory,
    addToHistory,
    toggleBookmark,
    toggleBookmarkByChannelId,
    deleteFromHistory,
    clearHistory,
    isBookmarked,
  } = useSearchHistory();

  // Fetch history on mount and when user changes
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
    <main className="min-h-screen bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-800">
      <Header />
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Hero */}
        <HeroSection />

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
                  aria-label="Clear"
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

        {/* Search History Dropdown - Only show when authenticated and not loading/showing results */}
        {isAuthenticated && !loading && !data && history.length > 0 && (
          <SearchHistoryDropdown
            history={history}
            onSelectChannel={handleSelectFromHistory}
            onViewAll={() => setShowHistoryModal(true)}
          />
        )}

        {/* Ad Banner - Below search form */}
        {!loading && (
          <AdWrapper>
            <AdsterraBanner
              adKey={process.env.NEXT_PUBLIC_ADSTERRA_BANNER_KEY || ''}
              width={300}
              height={250}
              className="my-6"
            />
          </AdWrapper>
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
              <ExportButtons data={data} />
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
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
                <YearlyBarChart data={data.yearlyStats} />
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

        {/* Landing Sections - Only show when no results */}
        {!data && !loading && !error && (
          <>
            {/* Social Proof - Trust signals */}
            <SocialProofBar />

            {/* Tools Showcase - Primary selling point */}
            <ToolsShowcase />

            <FeaturesSection />

            {/* Native Ad between sections */}
            <AdWrapper>
              <AdsterraNative
                adKey={process.env.NEXT_PUBLIC_ADSTERRA_NATIVE_KEY || ''}
                className="my-8 max-w-4xl mx-auto"
              />
            </AdWrapper>

            <HowItWorks />

            {/* Testimonials - Social proof */}
            <TestimonialsSection />

            {/* FAQ Section */}
            <HomeFAQ />

            <ExampleChannels onSelectChannel={(channelUrl) => {
              setUrl(channelUrl);
              setLastAnalyzedUrl(channelUrl);
              analyze(channelUrl);
            }} />
          </>
        )}
      </div>

      {/* Search History Modal */}
      {isAuthenticated && (
        <SearchHistoryModal
          isOpen={showHistoryModal}
          onClose={() => setShowHistoryModal(false)}
          history={history}
          onToggleBookmark={toggleBookmark}
          onDelete={deleteFromHistory}
          onClearAll={clearHistory}
          onSelectChannel={handleSelectFromHistory}
        />
      )}

      {/* Registration Prompt Modal - for anonymous users who hit the limit */}
      <RegistrationPromptModal
        isOpen={limitReached}
        onClose={resetLimit}
      />
    </main>
  );
}

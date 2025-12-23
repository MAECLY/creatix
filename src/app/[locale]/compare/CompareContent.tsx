'use client';

import { useState, useEffect, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '@/components/shared/layout/Header';
import PremiumGate from '@/components/shared/premium/PremiumGate';
import {
  ChannelCard,
  ComparisonCharts,
  MetricsTable,
  ShortsBreakdown,
  TitleAnalysis,
  MonetizationCard,
  CompareSidebar,
  ChannelInput,
  HistoricalModeToggle,
  MonthPicker,
} from '@/components/compare';
import { EnhancedChannelData } from '@/types/compare';
import { type PremiumTier, hasFeature, getFeaturesForTier } from '@/lib/kofi';
import { useCompareValidation } from '@/hooks/useCompareValidation';
import { useSearchHistory } from '@/hooks/useSearchHistory';
import { Plus, BarChart3, Loader2, History, Tag, MessageSquare, DollarSign, FileText } from 'lucide-react';
import TierLockedButton from '@/components/shared/premium/TierLockedButton';
import ExportMenu from '@/components/shared/ExportMenu';
import { exportChannelCompareCSV, exportChannelCompareDetailCSV } from '@/lib/export-csv';
import { exportChannelCompareTxt } from '@/lib/export-txt';
import { exportChannelComparePdf } from '@/lib/export-pdf';
import { exportChannelCompareXlsx } from '@/lib/export-xlsx';
import { useLocale } from 'next-intl';

interface ChannelInputData {
  id: string;
  url: string;
  loading: boolean;
  data: EnhancedChannelData | null;
  error: string | null;
}

interface CompareContentProps {
  maxChannels: number;
  isPremium: boolean;
  tier: string;
}

export default function CompareContent({ maxChannels, isPremium, tier }: CompareContentProps) {
  const t = useTranslations('premium');
  const tExport = useTranslations('premium.export');
  const tAbout = useTranslations('toolsAbout');
  const tConn = useTranslations('toolConnections');
  const locale = useLocale() as 'es' | 'en';

  // Determine PDF tier based on current tier
  const pdfTier: 'pro' | 'vip' = tier === 'vip' ? 'vip' : 'pro';

  const [channels, setChannels] = useState<ChannelInputData[]>([
    { id: '1', url: '', loading: false, data: null, error: null },
    { id: '2', url: '', loading: false, data: null, error: null },
  ]);

  const { isAuthenticated, fetchHistory, addToHistory } = useSearchHistory();
  const { validateChannel, validateAllForSubmit, getValidation } = useCompareValidation();

  useEffect(() => {
    if (isAuthenticated) {
      fetchHistory();
    }
  }, [isAuthenticated, fetchHistory]);
  const [comparing, setComparing] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);

  // Historical mode state (VIP only)
  const [isHistoricalMode, setIsHistoricalMode] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);
  const [commonMonths, setCommonMonths] = useState<string[]>([]);
  const [loadingMonths, setLoadingMonths] = useState(false);

  const currentTier = tier as PremiumTier;
  const _features = getFeaturesForTier(currentTier);
  const canUseHistoricalMode = hasFeature(currentTier, 'historicalCrossChannel');

  // Fetch common months when historical mode is enabled and we have channel data
  const fetchCommonMonths = useCallback(async () => {
    const validChannels = channels.filter(c => c.data?.id);
    if (validChannels.length < 2 || !isHistoricalMode) {
      setCommonMonths([]);
      return;
    }

    setLoadingMonths(true);
    try {
      const channelIds = validChannels.slice(0, 2).map(c => c.data!.id).join(',');
      const response = await fetch(`/api/historical/compare?channelIds=${channelIds}`);

      if (response.ok) {
        const data = await response.json();
        setCommonMonths(data.commonMonths || []);
      } else {
        setCommonMonths([]);
      }
    } catch (error) {
      console.error('Error fetching common months:', error);
      setCommonMonths([]);
    } finally {
      setLoadingMonths(false);
    }
  }, [channels, isHistoricalMode]);

  // Fetch common months when historical mode changes or channels are updated
  useEffect(() => {
    if (isHistoricalMode && showResults) {
      fetchCommonMonths();
    }
  }, [isHistoricalMode, showResults, fetchCommonMonths]);

  // Reset historical state when toggling off
  const handleHistoricalModeToggle = useCallback((enabled: boolean) => {
    setIsHistoricalMode(enabled);
    if (!enabled) {
      setSelectedMonth(null);
      setCommonMonths([]);
    }
  }, []);

  const addChannel = useCallback(() => {
    if (channels.length < maxChannels) {
      setChannels([
        ...channels,
        { id: String(Date.now()), url: '', loading: false, data: null, error: null },
      ]);
    }
  }, [channels, maxChannels]);

  const removeChannel = useCallback((id: string) => {
    if (channels.length > 2) {
      setChannels(channels.filter((c) => c.id !== id));
    }
  }, [channels]);

  const updateChannelUrl = useCallback((id: string, url: string) => {
    setChannels((prev) =>
      prev.map((c) => (c.id === id ? { ...c, url, error: null } : c))
    );
    const allChannels = channels.map((c) =>
      c.id === id ? { id: c.id, url } : { id: c.id, url: c.url }
    );
    validateChannel(id, url, allChannels);
  }, [channels, validateChannel]);

  const handleSidebarSelect = useCallback((url: string) => {
    const emptySlot = channels.find((c) => !c.url.trim());
    if (emptySlot) {
      updateChannelUrl(emptySlot.id, url);
      return;
    }

    if (channels.length < maxChannels) {
      const newId = String(Date.now());
      setChannels((prev) => [
        ...prev,
        { id: newId, url, loading: false, data: null, error: null },
      ]);
      const allChannels = [...channels, { id: newId, url }].map((c) => ({
        id: c.id,
        url: c.url,
      }));
      validateChannel(newId, url, allChannels);
    }
  }, [channels, maxChannels, updateChannelUrl, validateChannel]);

  const handleSidebarDeselect = useCallback((url: string) => {
    const normalizedUrl = url.toLowerCase().replace(/\/$/, '').trim();
    const channelToRemove = channels.find(
      (c) => c.url.toLowerCase().replace(/\/$/, '').trim() === normalizedUrl
    );

    if (channelToRemove && channels.length > 2) {
      // Remove the channel if we have more than 2
      setChannels((prev) => prev.filter((c) => c.id !== channelToRemove.id));
    } else if (channelToRemove) {
      // Clear the URL if we only have 2 channels (minimum)
      setChannels((prev) =>
        prev.map((c) =>
          c.id === channelToRemove.id
            ? { ...c, url: '', data: null, error: null }
            : c
        )
      );
    }
  }, [channels]);

  // If not premium, show upgrade prompt
  if (!isPremium || maxChannels === 0) {
    return (
      <div className="min-h-screen bg-zinc-900">
        <Header />
        <main className="max-w-4xl mx-auto px-4 py-12">
          <PremiumGate minChannels={2} showUpgrade={true}>
            <div />
          </PremiumGate>
        </main>
      </div>
    );
  }

  const fetchChannelData = async (url: string): Promise<EnhancedChannelData> => {
    const response = await fetch('/api/youtube/channel/compare', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, tier: currentTier }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Error fetching channel data');
    }

    return response.json();
  };

  const handleCompare = async () => {
    const channelData = channels.map((c) => ({ id: c.id, url: c.url }));
    if (!validateAllForSubmit(channelData)) {
      return;
    }

    setComparing(true);
    setShowResults(false);

    // Fetch data for all channels
    const updatedChannels = await Promise.all(
      channels.map(async (channel) => {
        try {
          const data = await fetchChannelData(channel.url);
          return { ...channel, loading: false, data, error: null };
        } catch (error) {
          return {
            ...channel,
            loading: false,
            data: null,
            error: error instanceof Error ? error.message : 'Error',
          };
        }
      })
    );

    setChannels(updatedChannels);
    setComparing(false);
    setShowResults(true);

    // Save successful channels to history
    for (const channel of updatedChannels) {
      if (channel.data) {
        await addToHistory({
          channel_id: channel.data.id,
          channel_title: channel.data.title,
          channel_thumbnail_url: channel.data.thumbnailUrl,
          subscriber_count: channel.data.subscriberCount,
          video_count: channel.data.videoCount,
          search_url: channel.url,
        });
      }
    }
  };

  const validResults = channels.filter((c) => c.data !== null);
  const channelData = validResults.map((c) => c.data as EnhancedChannelData);

  // Determine winner based on overall metrics
  const getOverallWinner = (): number | null => {
    if (channelData.length < 2) return null;
    let maxScore = -1;
    let winnerIndex = -1;

    channelData.forEach((ch, i) => {
      const score =
        ch.subscriberCount / 1_000_000 +
        ch.viewCount / 10_000_000 +
        ch.engagementRate * 10 +
        ch.uploadFrequency;
      if (score > maxScore) {
        maxScore = score;
        winnerIndex = i;
      }
    });

    return winnerIndex >= 0 ? winnerIndex : null;
  };

  const winner = getOverallWinner();

  return (
    <div className="min-h-screen bg-zinc-900">
      <Header />

      <main className="container mx-auto px-4 py-12 max-w-5xl">
        {/* Title */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-zinc-100 mb-2">
            {t('compare.title')}
          </h1>
          <p className="text-zinc-400">{t('compare.subtitle')}</p>
          <div className="flex items-center gap-4 mt-2">
            <span className="text-sm text-cyan-400">
              {t('compare.maxChannels', { max: maxChannels })}
            </span>
            <span
              className={`text-xs px-2 py-0.5 rounded-full ${
                currentTier === 'vip'
                  ? 'bg-amber-500/20 text-amber-300'
                  : currentTier === 'pro'
                  ? 'bg-violet-500/20 text-violet-300'
                  : 'bg-cyan-500/20 text-cyan-300'
              }`}
            >
              {currentTier.toUpperCase()}
            </span>
          </div>
          <Link
            href="/compare/about"
            className="inline-flex items-center gap-1 mt-2 text-sm text-zinc-500 hover:text-cyan-400 transition-colors"
          >
            {tAbout('learnMore')}
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
        </div>

        {/* Channel inputs */}
        <div className="space-y-4 mb-8">
          <AnimatePresence>
            {channels.map((channel, index) => {
              const validation = getValidation(channel.id);
              return (
                <ChannelInput
                  key={channel.id}
                  id={channel.id}
                  index={index}
                  url={channel.url}
                  onChange={(url) => updateChannelUrl(channel.id, url)}
                  onRemove={channels.length > 2 ? () => removeChannel(channel.id) : undefined}
                  validationState={validation.validationState}
                  errorKey={validation.errorKey}
                  disabled={comparing}
                />
              );
            })}
          </AnimatePresence>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-4 mb-8">
          {channels.length < maxChannels && (
            <button
              onClick={addChannel}
              disabled={comparing}
              className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-xl text-zinc-300 transition-colors disabled:opacity-50"
            >
              <Plus className="w-5 h-5" />
              {t('compare.addChannel')}
            </button>
          )}

          <button
            onClick={handleCompare}
            disabled={comparing || channels.some((c) => !c.url.trim())}
            className="inline-flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-medium rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {comparing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                {t('compare.analyzing')}
              </>
            ) : (
              <>
                <BarChart3 className="w-5 h-5" />
                {t('compare.analyze')}
              </>
            )}
          </button>

          {/* History toggle button */}
          {isAuthenticated && (
            <button
              onClick={() => setShowSidebar(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-xl text-zinc-300 transition-colors"
            >
              <History className="w-5 h-5" />
              {t('compare.sidebar.title')}
            </button>
          )}

          {/* Export buttons */}
          {showResults && validResults.length >= 2 && (
            <ExportMenu
              options={[
                {
                  id: 'csv-comparison',
                  label: tExport('comparison'),
                  format: 'csv',
                  action: () => exportChannelCompareCSV(channelData),
                },
                {
                  id: 'csv-detail',
                  label: tExport('detailedComparison'),
                  format: 'csv',
                  action: () => exportChannelCompareDetailCSV(channelData),
                },
                {
                  id: 'txt-report',
                  label: tExport('fullReport'),
                  format: 'txt',
                  action: () => exportChannelCompareTxt(channelData),
                },
                {
                  id: 'pdf-report',
                  label: tExport('fullReport'),
                  format: 'pdf',
                  action: async () => {
                    await exportChannelComparePdf(channelData, { tier: pdfTier, locale });
                  },
                },
                {
                  id: 'xlsx-full',
                  label: tExport('fullReport'),
                  format: 'xlsx',
                  action: async () => {
                    await exportChannelCompareXlsx(channelData, locale);
                  },
                },
              ]}
            />
          )}
        </div>

        {/* Results */}
        <AnimatePresence>
          {showResults && validResults.length >= 2 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              {/* Results header with historical mode toggle */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <h2 className="text-2xl font-bold text-zinc-100">{t('compare.results')}</h2>

                {/* Historical mode toggle (VIP only) */}
                {canUseHistoricalMode && channelData.length === 2 && (
                  <div className="flex items-center gap-3">
                    <HistoricalModeToggle
                      isHistoricalMode={isHistoricalMode}
                      onToggle={handleHistoricalModeToggle}
                      disabled={comparing}
                    />
                    {isHistoricalMode && (
                      <MonthPicker
                        selectedMonth={selectedMonth}
                        availableMonths={commonMonths}
                        onSelect={setSelectedMonth}
                        loading={loadingMonths}
                        disabled={comparing}
                      />
                    )}
                  </div>
                )}
              </div>

              {/* Historical mode info banner */}
              {isHistoricalMode && selectedMonth && (
                <div className="bg-amber-500/10 rounded-xl p-4 border border-amber-500/20">
                  <p className="text-amber-300 text-sm">
                    {t('compare.historicalMode.viewingMonth', { month: selectedMonth })}
                  </p>
                  <p className="text-amber-400/70 text-xs mt-1">
                    {t('compare.historicalMode.dataNote')}
                  </p>
                </div>
              )}

              {/* Channel cards */}
              <div
                className={`grid gap-4 ${
                  channelData.length === 2
                    ? 'grid-cols-1 md:grid-cols-2'
                    : channelData.length === 3
                    ? 'grid-cols-1 md:grid-cols-3'
                    : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'
                }`}
              >
                {channelData.map((channel, index) => (
                  <ChannelCard
                    key={channel.id}
                    channel={channel}
                    index={index}
                    isWinner={winner === index}
                  />
                ))}
              </div>

              {/* Comparison Charts */}
              <ComparisonCharts channels={channelData} />

              {/* Detailed Metrics Table */}
              <MetricsTable channels={channelData} />

              {/* Shorts Breakdown (Supporter+) */}
              {hasFeature(currentTier, 'shortsBreakdown') && (
                <ShortsBreakdown channels={channelData} />
              )}

              {/* Title Analysis (Pro+) */}
              {hasFeature(currentTier, 'titleAnalysis') && (
                <TitleAnalysis channels={channelData} />
              )}

              {/* Monetization Insights (VIP) */}
              {hasFeature(currentTier, 'monetizationInsights') && (
                <MonetizationCard channels={channelData} />
              )}

              {/* Upsell sections for lower tiers */}
              {!hasFeature(currentTier, 'titleAnalysis') && (
                <div className="bg-gradient-to-r from-violet-500/10 to-purple-500/10 rounded-2xl p-6 border border-violet-500/20">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-xs bg-violet-500/20 text-violet-300 px-2 py-0.5 rounded-full">
                      PRO
                    </span>
                    <h3 className="text-lg font-semibold text-zinc-100">
                      Unlock Title Pattern Analysis
                    </h3>
                  </div>
                  <p className="text-zinc-400 text-sm mb-4">
                    Discover what makes titles perform best - emoji usage, numbers, capitalization
                    patterns, and common words that drive clicks.
                  </p>
                  <Link
                    href="/support"
                    className="inline-flex items-center text-sm text-violet-400 hover:text-violet-300 transition-colors"
                  >
                    Upgrade to Pro &rarr;
                  </Link>
                </div>
              )}

              {!hasFeature(currentTier, 'monetizationInsights') && (
                <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 rounded-2xl p-6 border border-amber-500/20">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-xs bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full">
                      VIP
                    </span>
                    <h3 className="text-lg font-semibold text-zinc-100">
                      Unlock Monetization Insights
                    </h3>
                  </div>
                  <p className="text-zinc-400 text-sm mb-4">
                    Get estimated monthly revenue, sponsor potential analysis, channel health
                    scores, and 6-month growth predictions.
                  </p>
                  <Link
                    href="/support"
                    className="inline-flex items-center text-sm text-amber-400 hover:text-amber-300 transition-colors"
                  >
                    Upgrade to VIP &rarr;
                  </Link>
                </div>
              )}

              {/* Tool Connections */}
              {channelData.length > 0 && (
                <div className="p-6 bg-gradient-to-br from-zinc-900 to-zinc-800 rounded-2xl border border-zinc-700">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-cyan-500/20 flex items-center justify-center">
                      <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                      </svg>
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-white">{tConn('discoverMore')}</h2>
                      <p className="text-sm text-zinc-400">{tConn('analyzeFirstChannel')}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Title Generator */}
                    <TierLockedButton
                      requiredTier="supporter"
                      featureName={tConn('analyzeTitles')}
                      featureDescription={tConn('analyzeTitlesDesc')}
                      href={`/tools/title-generator?channel=${encodeURIComponent(channelData[0].title)}`}
                      variant="secondary"
                      icon={<FileText className="w-4 h-4" />}
                      showBadge
                      className="justify-start text-left"
                    >
                      {tConn('analyzeTitles')}
                    </TierLockedButton>

                    {/* Tags Extractor */}
                    <TierLockedButton
                      requiredTier="pro"
                      featureName={tConn('extractTags')}
                      featureDescription={tConn('extractTagsDesc')}
                      href={`/tools/tags-extractor?channel=${encodeURIComponent(channelData[0].title)}`}
                      variant="secondary"
                      icon={<Tag className="w-4 h-4" />}
                      showBadge
                      className="justify-start text-left"
                    >
                      {tConn('extractTags')}
                    </TierLockedButton>

                    {/* Comments Analyzer */}
                    <TierLockedButton
                      requiredTier="pro"
                      featureName={tConn('analyzeComments')}
                      featureDescription={tConn('analyzeCommentsDesc')}
                      href={`/tools/comments-analyzer?channel=${encodeURIComponent(channelData[0].title)}&mode=channel`}
                      variant="secondary"
                      icon={<MessageSquare className="w-4 h-4" />}
                      showBadge
                      className="justify-start text-left"
                    >
                      {tConn('analyzeComments')}
                    </TierLockedButton>

                    {/* Revenue Calculator */}
                    <TierLockedButton
                      requiredTier="vip"
                      featureName={tConn('estimateRevenue')}
                      featureDescription={tConn('estimateRevenueDesc')}
                      href={`/tools/revenue-calculator?channel=${encodeURIComponent(channelData[0].title)}`}
                      variant="secondary"
                      icon={<DollarSign className="w-4 h-4" />}
                      showBadge
                      className="justify-start text-left"
                    >
                      {tConn('estimateRevenue')}
                    </TierLockedButton>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* No results message */}
        {showResults && validResults.length < 2 && (
          <div className="text-center py-12">
            <p className="text-zinc-400">{t('compare.minChannels')}</p>
          </div>
        )}
      </main>

      {/* Sidebar with channel suggestions */}
      <CompareSidebar
        isOpen={showSidebar}
        onClose={() => setShowSidebar(false)}
        onSelectChannel={handleSidebarSelect}
        onDeselectChannel={handleSidebarDeselect}
        selectedUrls={channels.map((c) => c.url).filter(Boolean)}
        maxChannels={maxChannels}
        currentCount={channels.length}
      />
    </div>
  );
}

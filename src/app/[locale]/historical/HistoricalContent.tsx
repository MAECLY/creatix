'use client';

import { useState, useEffect, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '@/components/shared/layout/Header';
import {
  ChannelSelector,
  MonthSelector,
  ComparisonChart,
  MetricsTable,
  TrendIndicator,
} from '@/components/historical';
import { type PremiumTier, getFeaturesForTier } from '@/lib/kofi';
import { ArrowLeft, BarChart3, Loader2, Calendar, FileDown, TrendingUp } from 'lucide-react';
import type { MonthlySnapshot } from '@/app/api/historical/route';

interface ChannelOption {
  channel_id: string;
  channel_title: string;
  channel_thumbnail: string;
}

interface HistoricalContentProps {
  maxMonths: number;
  isPremium: boolean;
  tier: PremiumTier;
  hasHistoricalCrossChannel: boolean;
}

export default function HistoricalContent({
  maxMonths,
  // isPremium is passed but not currently used - kept for future use
  tier,
  hasHistoricalCrossChannel,
}: HistoricalContentProps) {
  const t = useTranslations('historical');
  const tCommon = useTranslations('common');

  const [channels, setChannels] = useState<ChannelOption[]>([]);
  const [loadingChannels, setLoadingChannels] = useState(true);
  const [selectedChannel, setSelectedChannel] = useState<string | null>(null);
  const [availableMonths, setAvailableMonths] = useState<string[]>([]);
  const [selectedMonths, setSelectedMonths] = useState<string[]>([]);
  const [snapshots, setSnapshots] = useState<MonthlySnapshot[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const features = getFeaturesForTier(tier);

  // Fetch channels with snapshots
  useEffect(() => {
    const fetchChannels = async () => {
      try {
        const response = await fetch('/api/historical', {
          method: 'POST',
        });

        if (!response.ok) {
          throw new Error('Failed to fetch channels');
        }

        const data = await response.json();
        setChannels(data.channels || []);
      } catch (err) {
        console.error('Error fetching channels:', err);
        setError('Error loading channels');
      } finally {
        setLoadingChannels(false);
      }
    };

    fetchChannels();
  }, []);

  // Fetch available months when channel is selected
  useEffect(() => {
    if (!selectedChannel) {
      setAvailableMonths([]);
      setSelectedMonths([]);
      setSnapshots([]);
      return;
    }

    const fetchMonths = async () => {
      try {
        const response = await fetch(`/api/historical?channelId=${selectedChannel}&months=${maxMonths}`);

        if (!response.ok) {
          throw new Error('Failed to fetch months');
        }

        const data = await response.json();
        const months = (data.snapshots || []).map((s: MonthlySnapshot) => s.month_key).sort().reverse();
        setAvailableMonths(months);
        setSnapshots(data.snapshots || []);
      } catch (err) {
        console.error('Error fetching months:', err);
        setError('Error loading month data');
      }
    };

    fetchMonths();
  }, [selectedChannel, maxMonths]);

  const handleChannelSelect = useCallback((channelId: string) => {
    setSelectedChannel(channelId);
    setSelectedMonths([]);
    setError(null);
  }, []);

  const handleMonthToggle = useCallback((monthKey: string) => {
    setSelectedMonths((prev) => {
      if (prev.includes(monthKey)) {
        return prev.filter((m) => m !== monthKey);
      }
      if (prev.length >= maxMonths) {
        return prev;
      }
      return [...prev, monthKey].sort().reverse();
    });
  }, [maxMonths]);

  const handleCompare = useCallback(async () => {
    if (selectedMonths.length < 2) {
      setError(t('minMonthsError'));
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/historical?channelId=${selectedChannel}&months=${maxMonths}`);

      if (!response.ok) {
        throw new Error('Failed to fetch comparison data');
      }

      const data = await response.json();
      setSnapshots(data.snapshots || []);
    } catch (err) {
      console.error('Error comparing months:', err);
      setError('Error loading comparison data');
    } finally {
      setLoading(false);
    }
  }, [selectedChannel, selectedMonths, maxMonths, t]);

  const selectedSnapshots = snapshots.filter((s) => selectedMonths.includes(s.month_key));

  const handleExportCSV = () => {
    if (selectedSnapshots.length === 0) return;

    const headers = [
      'Month',
      'Videos',
      'Total Views',
      'Avg Views',
      'Total Duration (min)',
      'Avg Duration (min)',
      'Shorts',
      'Long-form',
      'Engagement Rate (%)',
      'Top Video Views',
    ];

    const rows = selectedSnapshots.map((s) => [
      s.month_key,
      s.video_count,
      s.total_views,
      s.avg_views,
      Math.round(s.total_duration / 60),
      Math.round(s.avg_duration / 60),
      s.shorts_count,
      s.long_form_count,
      s.engagement_rate.toFixed(2),
      s.top_video_views,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `historical-comparison-${selectedChannel}-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const selectedChannelInfo = channels.find((c) => c.channel_id === selectedChannel);

  return (
    <div className="min-h-screen bg-zinc-900">
      <Header />

      <main className="container mx-auto px-4 py-12 max-w-5xl">
        {/* Back link */}
        <Link
          href="/"
          className="inline-flex items-center text-zinc-400 hover:text-cyan-400 transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          {tCommon('back')}
        </Link>

        {/* Title */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-zinc-100 mb-2">
            {t('title')}
          </h1>
          <p className="text-zinc-400">{t('subtitle')}</p>
          <div className="flex items-center gap-4 mt-2">
            <span className="text-sm text-cyan-400">
              {t('maxMonths', { max: maxMonths })}
            </span>
            <span
              className={`text-xs px-2 py-0.5 rounded-full ${
                tier === 'vip'
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'bg-violet-500/20 text-violet-300'
              }`}
            >
              {tier.toUpperCase()}
            </span>
          </div>
          <Link
            href="/historical/about"
            className="inline-flex items-center gap-1 mt-2 text-sm text-zinc-500 hover:text-cyan-400 transition-colors"
          >
            {t('learnMore')}
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
        </div>

        {/* Channel selector */}
        <div className="mb-8">
          <ChannelSelector
            channels={channels}
            selectedChannel={selectedChannel}
            onSelect={handleChannelSelect}
            loading={loadingChannels}
          />
        </div>

        {/* Month selector */}
        {selectedChannel && availableMonths.length > 0 && (
          <div className="mb-8">
            <MonthSelector
              availableMonths={availableMonths}
              selectedMonths={selectedMonths}
              onToggle={handleMonthToggle}
              maxMonths={maxMonths}
            />
          </div>
        )}

        {/* No data message */}
        {selectedChannel && availableMonths.length === 0 && !loadingChannels && (
          <div className="text-center py-12 bg-zinc-800/50 rounded-2xl border border-zinc-700">
            <Calendar className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
            <p className="text-zinc-400 mb-2">{t('noData')}</p>
            <p className="text-sm text-zinc-500">{t('noDataHint')}</p>
          </div>
        )}

        {/* Actions */}
        {selectedMonths.length >= 2 && (
          <div className="flex flex-wrap gap-4 mb-8">
            <button
              onClick={handleCompare}
              disabled={loading || selectedMonths.length < 2}
              className="inline-flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-medium rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  {t('comparing')}
                </>
              ) : (
                <>
                  <BarChart3 className="w-5 h-5" />
                  {t('compare')}
                </>
              )}
            </button>

            {features.canExportCsv && selectedSnapshots.length >= 2 && (
              <button
                onClick={handleExportCSV}
                className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-xl text-zinc-300 transition-colors"
              >
                <FileDown className="w-5 h-5" />
                Export CSV
              </button>
            )}
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400">
            {error}
          </div>
        )}

        {/* Results */}
        <AnimatePresence>
          {selectedSnapshots.length >= 2 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              {/* Channel info header */}
              {selectedChannelInfo && (
                <div className="flex items-center gap-4 bg-zinc-800/50 rounded-xl p-4 border border-zinc-700">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedChannelInfo.channel_thumbnail}
                    alt={selectedChannelInfo.channel_title}
                    className="w-12 h-12 rounded-full"
                  />
                  <div>
                    <h2 className="text-lg font-semibold text-zinc-100">
                      {selectedChannelInfo.channel_title}
                    </h2>
                    <p className="text-sm text-zinc-400">
                      {t('comparingMonths', { count: selectedMonths.length })}
                    </p>
                  </div>
                </div>
              )}

              {/* Trend summary */}
              <div className="bg-zinc-800/50 rounded-xl p-6 border border-zinc-700">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="w-5 h-5 text-cyan-400" />
                  <h3 className="text-lg font-semibold text-zinc-100">{t('trendSummary')}</h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <TrendIndicator
                    label={t('metrics.videos')}
                    snapshots={selectedSnapshots}
                    field="video_count"
                  />
                  <TrendIndicator
                    label={t('metrics.totalViews')}
                    snapshots={selectedSnapshots}
                    field="total_views"
                  />
                  <TrendIndicator
                    label={t('metrics.avgViews')}
                    snapshots={selectedSnapshots}
                    field="avg_views"
                  />
                  <TrendIndicator
                    label={t('metrics.engagement')}
                    snapshots={selectedSnapshots}
                    field="engagement_rate"
                    suffix="%"
                  />
                </div>
              </div>

              {/* Comparison Charts */}
              <ComparisonChart snapshots={selectedSnapshots} />

              {/* Detailed Metrics Table */}
              <MetricsTable snapshots={selectedSnapshots} tier={tier} />

              {/* VIP upsell for Pro users */}
              {!hasHistoricalCrossChannel && (
                <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 rounded-2xl p-6 border border-amber-500/20">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-xs bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full">
                      VIP
                    </span>
                    <h3 className="text-lg font-semibold text-zinc-100">
                      {t('vipUpsell.title')}
                    </h3>
                  </div>
                  <p className="text-zinc-400 text-sm mb-4">
                    {t('vipUpsell.description')}
                  </p>
                  <Link
                    href="/support"
                    className="inline-flex items-center text-sm text-amber-400 hover:text-amber-300 transition-colors"
                  >
                    {t('vipUpsell.cta')} &rarr;
                  </Link>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* No channels message */}
        {!loadingChannels && channels.length === 0 && (
          <div className="text-center py-12 bg-zinc-800/50 rounded-2xl border border-zinc-700">
            <BarChart3 className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
            <p className="text-zinc-400 mb-2">{t('noChannels')}</p>
            <p className="text-sm text-zinc-500 mb-4">{t('noChannelsHint')}</p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white font-medium rounded-xl transition-colors"
            >
              {t('analyzeFirst')}
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}

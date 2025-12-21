'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useDescriptionAnalyzer } from '@/hooks/useDescriptionAnalyzer';
import {
  DescriptionInput,
  SingleDescriptionResult,
  ChannelDescriptionAnalysis,
} from '@/components/tools/description-analyzer';
import type { PremiumTier } from '@/lib/kofi';

interface DescriptionAnalyzerContentProps {
  hasChannelAccess: boolean;
  tier: PremiumTier;
  isAuthenticated: boolean;
}

export default function DescriptionAnalyzerContent({
  hasChannelAccess,
  tier,
  isAuthenticated: _isAuthenticated,
}: DescriptionAnalyzerContentProps) {
  const t = useTranslations('tools.descriptionAnalyzer');
  const tAbout = useTranslations('toolsAbout');
  const searchParams = useSearchParams();
  const hasInitialized = useRef(false);

  const {
    mode,
    loading,
    error,
    singleResult,
    channelResult,
    setMode,
    fetchSingleDescription,
    fetchChannelAnalysis,
    reset,
    exportAnalysis,
  } = useDescriptionAnalyzer();

  // Read URL parameters
  const videoIdParam = searchParams.get('v');
  const channelParam = searchParams.get('channel');
  const modeParam = searchParams.get('mode');

  // Auto-load based on URL parameters
  useEffect(() => {
    if (loading || hasInitialized.current) return;

    // Auto-load video if ?v= is present
    if (videoIdParam && !singleResult) {
      hasInitialized.current = true;
      const youtubeUrl = `https://www.youtube.com/watch?v=${videoIdParam}`;
      if (mode !== 'single') {
        setMode('single');
      }
      fetchSingleDescription(youtubeUrl);
      return;
    }

    // Auto-load channel if ?channel= is present (only if has access)
    if (channelParam && hasChannelAccess && !channelResult) {
      hasInitialized.current = true;
      const channelUrl = `https://www.youtube.com/@${channelParam}`;
      if (mode !== 'channel') {
        setMode('channel');
      }
      fetchChannelAnalysis(channelUrl);
      return;
    }

    // Just set mode if only ?mode= is present
    if (modeParam === 'single' && mode !== 'single') {
      setMode('single');
    } else if (modeParam === 'channel' && mode !== 'channel' && hasChannelAccess) {
      setMode('channel');
    }
  }, [videoIdParam, channelParam, modeParam, hasChannelAccess, loading, mode, singleResult, channelResult, setMode, fetchSingleDescription, fetchChannelAnalysis]);

  const handleSubmit = (url: string) => {
    if (mode === 'single') {
      fetchSingleDescription(url);
    } else {
      fetchChannelAnalysis(url);
    }
  };

  const handleModeChange = (newMode: 'single' | 'channel') => {
    if (newMode === 'channel' && !hasChannelAccess) {
      return;
    }
    setMode(newMode);
    reset();
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <h1 className="text-3xl md:text-4xl font-bold text-white">
            {t('title')}
          </h1>
          <span className="px-2 py-1 bg-gradient-to-r from-emerald-600/20 to-green-600/20 border border-emerald-500/30 rounded text-xs font-medium text-emerald-400">
            {t('freeBadge')}
          </span>
          <span className="px-2 py-1 bg-gradient-to-r from-cyan-600/20 to-blue-600/20 border border-cyan-500/30 rounded text-xs font-medium text-cyan-400">
            SUPPORTER+
          </span>
        </div>
        <p className="text-zinc-400 text-lg">{t('description')}</p>
        <Link
          href="/tools/description-analyzer/about"
          className="inline-flex items-center gap-1 mt-2 text-sm text-zinc-500 hover:text-cyan-400 transition-colors"
        >
          {tAbout('learnMore')}
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </Link>
      </div>

      {/* Input Section */}
      <div className="bg-zinc-900/50 rounded-xl border border-zinc-800 p-6 mb-8">
        <DescriptionInput
          mode={mode}
          onModeChange={handleModeChange}
          onSubmit={handleSubmit}
          loading={loading}
          error={error}
          hasChannelAccess={hasChannelAccess}
        />
      </div>

      {/* Results */}
      {mode === 'single' && singleResult && (
        <SingleDescriptionResult
          result={singleResult}
          onExport={exportAnalysis}
        />
      )}

      {mode === 'channel' && channelResult && (
        <ChannelDescriptionAnalysis
          result={channelResult}
          onExport={exportAnalysis}
        />
      )}

      {/* Empty State */}
      {!singleResult && !channelResult && !loading && (
        <div className="text-center py-16">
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
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">
            {t('empty.title')}
          </h2>
          <p className="text-zinc-400 max-w-md mx-auto">{t('empty.subtitle')}</p>

          {/* Free tier info */}
          <div className="mt-8 inline-flex flex-col items-center gap-4">
            <div className="px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
              <span className="text-emerald-400 text-sm">
                Single video analysis is <strong>FREE</strong> for everyone
              </span>
            </div>
            {!hasChannelAccess && (
              <div className="px-4 py-2 bg-cyan-500/10 border border-cyan-500/20 rounded-lg">
                <span className="text-cyan-400 text-sm">
                  Upgrade to <strong>SUPPORTER</strong> for full channel analysis
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Premium upsell for channel mode */}
      {mode === 'channel' && !hasChannelAccess && (
        <div className="text-center py-16">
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
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-white mb-4">
            {t('premiumRequired.title')}
          </h2>
          <p className="text-zinc-400 mb-8 max-w-md mx-auto">
            {t('premiumRequired.description')}
          </p>
          <Link
            href="/support?highlight=supporter&tool=descriptionAnalyzer"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-medium rounded-lg transition-all"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
              />
            </svg>
            {t('premiumRequired.cta')}
          </Link>
          <p className="text-zinc-500 text-sm mt-4">
            Current tier: <span className="text-zinc-400 capitalize">{tier}</span>
          </p>
        </div>
      )}
    </div>
  );
}

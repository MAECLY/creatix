'use client';

import { useEffect, useRef } from 'react';
import { Link } from '@/i18n/routing';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useDescriptionAnalyzer } from '@/hooks/useDescriptionAnalyzer';
import {
  DescriptionInput,
  SingleDescriptionResult,
  ChannelDescriptionAnalysis,
} from '@/components/tools/description-analyzer';

export default function DescriptionAnalyzerContent() {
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

    // Auto-load channel if ?channel= is present
    if (channelParam && !channelResult) {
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
    } else if (modeParam === 'channel' && mode !== 'channel') {
      setMode('channel');
    }
  }, [videoIdParam, channelParam, modeParam, loading, mode, singleResult, channelResult, setMode, fetchSingleDescription, fetchChannelAnalysis]);

  const handleSubmit = (url: string) => {
    if (mode === 'single') {
      fetchSingleDescription(url);
    } else {
      fetchChannelAnalysis(url);
    }
  };

  const handleModeChange = (newMode: 'single' | 'channel') => {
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
        />
      </div>

      {/* Results */}
      {mode === 'single' && singleResult && (
        <SingleDescriptionResult result={singleResult} />
      )}

      {mode === 'channel' && channelResult && (
        <ChannelDescriptionAnalysis result={channelResult} />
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
        </div>
      )}
    </div>
  );
}

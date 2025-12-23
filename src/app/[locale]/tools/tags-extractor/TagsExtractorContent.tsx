'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { useTagsExtractor } from '@/hooks/useTagsExtractor';
import {
  VideoTagsInput,
  SingleVideoTags,
  ChannelTagAnalysis,
} from '@/components/tools/tags-extractor';
import type { PremiumTier } from '@/lib/kofi';
import ExportMenu from '@/components/shared/ExportMenu';
import { exportTagsSingleCSV, exportTagsChannelCSV, exportTagEffectivenessCSV } from '@/lib/export-csv';
import { exportTagsSingleTxt, exportTagsChannelTxt } from '@/lib/export-txt';
import { exportTagsExtractorPdf, exportSingleVideoTagsPdf } from '@/lib/export-pdf';
import { exportTagsExtractorXlsx, exportSingleVideoTagsXlsx } from '@/lib/export-xlsx';

interface TagsExtractorContentProps {
  hasAccess: boolean;
  tier: PremiumTier;
}

export default function TagsExtractorContent({
  hasAccess,
  tier,
}: TagsExtractorContentProps) {
  const t = useTranslations('tools.tagsExtractor');
  const tExport = useTranslations('premium.export');
  const tAbout = useTranslations('toolsAbout');
  const searchParams = useSearchParams();
  const locale = useLocale() as 'es' | 'en';
  const hasInitialized = useRef(false);
  const pdfTier = tier === 'vip' ? 'vip' : 'pro';

  const {
    mode,
    loading,
    error,
    singleVideoResult,
    channelAnalysisResult,
    setMode,
    fetchSingleVideoTags,
    fetchChannelAnalysis,
    reset,
    exportTags,
    copyAllTags,
    copySingleTag,
  } = useTagsExtractor();

  // Read URL parameters
  const videoIdParam = searchParams.get('v');
  const channelParam = searchParams.get('channel');
  const modeParam = searchParams.get('mode');

  // Auto-load based on URL parameters
  useEffect(() => {
    if (!hasAccess || loading || hasInitialized.current) return;

    // Auto-load video if ?v= is present
    if (videoIdParam && !singleVideoResult) {
      hasInitialized.current = true;
      const youtubeUrl = `https://www.youtube.com/watch?v=${videoIdParam}`;
      if (mode !== 'single') {
        setMode('single');
      }
      fetchSingleVideoTags(youtubeUrl);
      return;
    }

    // Auto-load channel if ?channel= is present
    if (channelParam && !channelAnalysisResult) {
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
  }, [videoIdParam, channelParam, modeParam, hasAccess, loading, mode, singleVideoResult, channelAnalysisResult, setMode, fetchSingleVideoTags, fetchChannelAnalysis]);

  const handleSubmit = (url: string) => {
    if (mode === 'single') {
      fetchSingleVideoTags(url);
    } else {
      fetchChannelAnalysis(url);
    }
  };

  // Premium gate
  if (!hasAccess) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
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
            href="/support"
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
            {t('currentTier')}: <span className="text-zinc-400 capitalize">{tier}</span>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <h1 className="text-3xl md:text-4xl font-bold text-white">
            {t('title')}
          </h1>
          <span className="px-2 py-1 bg-gradient-to-r from-purple-600/20 to-blue-600/20 border border-purple-500/30 rounded text-xs font-medium text-purple-400">
            PRO
          </span>
        </div>
        <p className="text-zinc-400 text-lg">{t('description')}</p>
        <Link
          href="/tools/tags-extractor/about"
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
        <VideoTagsInput
          mode={mode}
          onModeChange={(newMode) => {
            setMode(newMode);
            reset();
          }}
          onSubmit={handleSubmit}
          loading={loading}
          error={error}
        />
      </div>

      {/* Results */}
      {mode === 'single' && singleVideoResult && (
        <>
          <div className="flex justify-end mb-4">
            <ExportMenu
              options={[
                {
                  id: 'csv-tags',
                  label: tExport('tags'),
                  format: 'csv',
                  action: () => exportTagsSingleCSV(singleVideoResult),
                },
                {
                  id: 'txt-report',
                  label: tExport('fullReport'),
                  format: 'txt',
                  action: () => exportTagsSingleTxt(singleVideoResult),
                },
                {
                  id: 'pdf-report',
                  label: tExport('fullReport'),
                  format: 'pdf',
                  action: async () => {
                    await exportSingleVideoTagsPdf(singleVideoResult, { tier: pdfTier, locale });
                  },
                },
                {
                  id: 'xlsx-full',
                  label: tExport('fullReport'),
                  format: 'xlsx',
                  action: async () => {
                    await exportSingleVideoTagsXlsx(singleVideoResult, locale);
                  },
                },
              ]}
            />
          </div>
          <SingleVideoTags
            result={singleVideoResult}
            onCopyTag={copySingleTag}
            onCopyAll={copyAllTags}
            onExport={exportTags}
          />
        </>
      )}

      {mode === 'channel' && channelAnalysisResult && (
        <>
          <div className="flex justify-end mb-4">
            <ExportMenu
              options={[
                {
                  id: 'csv-tags',
                  label: tExport('tags'),
                  format: 'csv',
                  action: () => exportTagsChannelCSV(channelAnalysisResult),
                },
                {
                  id: 'csv-effectiveness',
                  label: tExport('tagEffectiveness'),
                  format: 'csv',
                  action: () => exportTagEffectivenessCSV(channelAnalysisResult),
                },
                {
                  id: 'txt-report',
                  label: tExport('fullReport'),
                  format: 'txt',
                  action: () => exportTagsChannelTxt(channelAnalysisResult),
                },
                {
                  id: 'pdf-report',
                  label: tExport('fullReport'),
                  format: 'pdf',
                  action: async () => {
                    await exportTagsExtractorPdf(channelAnalysisResult, { tier: pdfTier, locale });
                  },
                },
                {
                  id: 'xlsx-full',
                  label: tExport('fullReport'),
                  format: 'xlsx',
                  action: async () => {
                    await exportTagsExtractorXlsx(channelAnalysisResult, locale);
                  },
                },
              ]}
            />
          </div>
          <ChannelTagAnalysis result={channelAnalysisResult} onExport={exportTags} />
        </>
      )}

      {/* Empty State */}
      {!singleVideoResult && !channelAnalysisResult && !loading && (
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
                d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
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

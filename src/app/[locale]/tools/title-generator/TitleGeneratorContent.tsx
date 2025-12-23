'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { useTitleGenerator } from '@/hooks/useTitleGenerator';
import {
  ChannelInput,
  PatternsTab,
  TemplatesTab,
  CheckerTab,
} from '@/components/tools/title-generator';
import type { PremiumTier } from '@/lib/kofi';
import type { TitleGeneratorTab } from '@/types/titleGenerator';
import TierLockedButton from '@/components/shared/premium/TierLockedButton';
import ExportMenu, { type ExportOption } from '@/components/shared/ExportMenu';
import {
  exportTitleAnalysisCSV,
  exportPowerWordsCSV,
  exportTitleTemplatesCSV,
} from '@/lib/export-csv';
import { exportTitleGeneratorTxt } from '@/lib/export-txt';
import { exportTitleGeneratorPdf } from '@/lib/export-pdf';
import { exportTitleGeneratorXlsx } from '@/lib/export-xlsx';

interface TitleGeneratorContentProps {
  hasAccess: boolean;
  tier: PremiumTier;
}

const TABS: { id: TitleGeneratorTab; labelKey: string; icon: React.ReactNode }[] = [
  {
    id: 'patterns',
    labelKey: 'tabs.patterns',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
  {
    id: 'templates',
    labelKey: 'tabs.templates',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
  {
    id: 'checker',
    labelKey: 'tabs.checker',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
];

export default function TitleGeneratorContent({
  hasAccess,
  tier,
}: TitleGeneratorContentProps) {
  const t = useTranslations('tools.titleGenerator');
  const tExport = useTranslations('premium.export');
  const tAbout = useTranslations('toolsAbout');
  const tc = useTranslations('toolConnections');
  const searchParams = useSearchParams();
  const locale = useLocale() as 'es' | 'en';
  const hasInitialized = useRef(false);
  const pdfTier = tier === 'vip' ? 'vip' : 'pro';

  const {
    loading,
    error,
    analysis,
    templates,
    activeTab,
    draftTitle,
    titleScore,
    analyzeChannel,
    setActiveTab,
    checkTitle,
    reset,
  } = useTitleGenerator();

  // Read URL parameters
  const channelParam = searchParams.get('channel');

  // Auto-load channel analysis based on URL parameter
  useEffect(() => {
    if (!hasAccess || loading || hasInitialized.current || analysis) return;

    if (channelParam) {
      hasInitialized.current = true;
      const channelUrl = `https://www.youtube.com/@${channelParam}`;
      analyzeChannel(channelUrl);
    }
  }, [channelParam, hasAccess, loading, analysis, analyzeChannel]);

  // Premium gate
  if (!hasAccess) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="text-center py-16">
          <div className="w-20 h-20 mx-auto mb-6 bg-zinc-800 rounded-full flex items-center justify-center">
            <svg className="w-10 h-10 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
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
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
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
          <span className="px-2 py-1 bg-gradient-to-r from-cyan-600/20 to-blue-600/20 border border-cyan-500/30 rounded text-xs font-medium text-cyan-400">
            {t('supporterBadge')}
          </span>
        </div>
        <p className="text-zinc-400 text-lg">{t('description')}</p>
        <Link
          href="/tools/title-generator/about"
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
        <ChannelInput
          onSubmit={analyzeChannel}
          loading={loading}
          error={error}
        />
      </div>

      {/* Results */}
      {analysis && (
        <>
          {/* Channel Header */}
          <div className="bg-zinc-800/50 rounded-xl border border-zinc-700/50 p-4 mb-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              {analysis.channelThumbnail && (
                <div className="relative w-12 h-12 rounded-full overflow-hidden flex-shrink-0">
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
                <h3 className="text-lg font-semibold text-white">{analysis.channelTitle}</h3>
                <p className="text-zinc-400 text-sm">
                  {analysis.totalVideosAnalyzed} {t('videosAnalyzed')}
                </p>

                {/* Tool Connection Buttons */}
                <div className="flex flex-wrap gap-2 mt-3">
                  <TierLockedButton
                    requiredTier="pro"
                    featureName={tc('analyzeTags')}
                    featureDescription={tc('analyzeTagsDesc')}
                    href={`/tools/tags-extractor?channel=${encodeURIComponent(analysis.channelTitle)}`}
                    variant="secondary"
                    className="text-xs"
                  >
                    {tc('analyzeTags')}
                  </TierLockedButton>
                  <TierLockedButton
                    requiredTier="pro"
                    featureName={tc('findBestVideos')}
                    featureDescription={tc('findBestVideosDesc')}
                    href={`/tools/ads-analyzer?channel=${encodeURIComponent(analysis.channelTitle)}&tab=selector`}
                    variant="secondary"
                    className="text-xs"
                  >
                    {tc('findBestVideos')}
                  </TierLockedButton>
                  <TierLockedButton
                    requiredTier="vip"
                    featureName={tc('estimateRevenue')}
                    featureDescription={tc('estimateRevenueDesc')}
                    href={`/tools/revenue-calculator?channel=${encodeURIComponent(analysis.channelTitle)}`}
                    variant="secondary"
                    className="text-xs"
                  >
                    {tc('estimateRevenue')}
                  </TierLockedButton>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {/* Export Menu */}
                {(() => {
                  const exportOptions: ExportOption[] = [
                    {
                      id: 'csv-titles',
                      label: tExport('titles'),
                      format: 'csv',
                      action: () => exportTitleAnalysisCSV(analysis),
                    },
                    {
                      id: 'csv-powerwords',
                      label: tExport('powerWords'),
                      format: 'csv',
                      action: () => exportPowerWordsCSV(analysis),
                    },
                    {
                      id: 'csv-templates',
                      label: tExport('templates'),
                      format: 'csv',
                      action: () => exportTitleTemplatesCSV(templates, analysis.channelTitle),
                    },
                    {
                      id: 'txt-report',
                      label: tExport('fullReport'),
                      format: 'txt',
                      action: () => exportTitleGeneratorTxt(analysis, templates),
                    },
                    {
                      id: 'pdf-report',
                      label: tExport('fullReport'),
                      format: 'pdf',
                      action: async () => {
                        await exportTitleGeneratorPdf(analysis, templates, {
                          tier: pdfTier,
                          locale,
                        });
                      },
                    },
                    {
                      id: 'xlsx-full',
                      label: tExport('fullReport'),
                      format: 'xlsx',
                      action: async () => {
                        await exportTitleGeneratorXlsx(analysis, templates, locale);
                      },
                    },
                  ];
                  return <ExportMenu options={exportOptions} />;
                })()}
                <button
                  onClick={reset}
                  className="px-3 py-1.5 text-sm text-zinc-400 hover:text-white hover:bg-zinc-700 rounded-lg transition-colors"
                >
                  {t('analyzeAnother')}
                </button>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-6 border-b border-zinc-800 pb-4">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-cyan-500 text-white'
                    : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white'
                }`}
              >
                {tab.icon}
                {t(tab.labelKey)}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeTab === 'patterns' && <PatternsTab analysis={analysis} />}
          {activeTab === 'templates' && <TemplatesTab templates={templates} />}
          {activeTab === 'checker' && (
            <CheckerTab
              analysis={analysis}
              draftTitle={draftTitle}
              titleScore={titleScore}
              onTitleChange={checkTitle}
            />
          )}
        </>
      )}

      {/* Empty State */}
      {!analysis && !loading && (
        <div className="text-center py-16">
          <div className="w-20 h-20 mx-auto mb-6 bg-zinc-800 rounded-full flex items-center justify-center">
            <svg className="w-10 h-10 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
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

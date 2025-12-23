'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { useAdsAnalyzer } from '@/hooks/useAdsAnalyzer';
import {
  ROIEstimatorTab,
  VideoSelectorTab,
  AdsDetectorTab,
  BudgetPlannerTab,
} from '@/components/tools/ads-analyzer';
import type { PremiumTier } from '@/lib/kofi';
import type { AdsAnalyzerTab as TabType } from '@/types/ads-analyzer';
import ExportMenu from '@/components/shared/ExportMenu';
import {
  exportROIEstimateCSV,
  exportVideoSelectorCSV,
  exportAdsDetectorCSV,
  exportBudgetPlannerCSV,
} from '@/lib/export-csv';
import {
  exportAdsROITxt,
  exportVideoSelectorTxt,
  exportAdsDetectorTxt,
  exportBudgetPlannerTxt,
} from '@/lib/export-txt';
import {
  exportROIEstimatorPdf,
  exportVideoSelectorPdf,
  exportAdsDetectorPdf,
  exportBudgetPlannerPdf,
} from '@/lib/export-pdf';
import {
  exportROIEstimatorXlsx,
  exportVideoSelectorXlsx,
  exportAdsDetectorXlsx,
  exportBudgetPlannerXlsx,
} from '@/lib/export-xlsx';

interface AdsAnalyzerContentProps {
  hasAccess: boolean;
  tier: PremiumTier;
}

const TABS: { id: TabType; labelKey: string; icon: React.ReactNode }[] = [
  {
    id: 'roi',
    labelKey: 'tabs.roi',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    id: 'selector',
    labelKey: 'tabs.selector',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    id: 'detector',
    labelKey: 'tabs.detector',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
    ),
  },
  {
    id: 'planner',
    labelKey: 'tabs.planner',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
  },
];

export default function AdsAnalyzerContent({
  hasAccess,
  tier,
}: AdsAnalyzerContentProps) {
  const t = useTranslations('tools.adsAnalyzer');
  const tExport = useTranslations('premium.export');
  const tAbout = useTranslations('toolsAbout');
  const searchParams = useSearchParams();
  const hasInitialized = useRef(false);
  const locale = useLocale() as 'es' | 'en';
  const pdfTier = tier === 'vip' ? 'vip' : 'pro';

  const {
    activeTab,
    setActiveTab,
    loading,
    error,
    reset,
    // ROI Estimator
    roiInput,
    roiResult,
    updateROIInput,
    calculateROI,
    // Video Selector
    videoSelectorResult,
    analyzeChannelForPromotion,
    // Ads Detector
    adsDetectorResult,
    detectPaidPromotion,
    // Budget Planner
    budgetInput,
    budgetResult,
    updateBudgetInput,
    calculateBudget,
  } = useAdsAnalyzer();

  // Read URL parameters
  const videoIdParam = searchParams.get('v');
  const channelParam = searchParams.get('channel');
  const tabParam = searchParams.get('tab');

  // Handle tab parameter
  useEffect(() => {
    if (tabParam && ['roi', 'selector', 'detector', 'planner'].includes(tabParam)) {
      setActiveTab(tabParam as TabType);
    }
  }, [tabParam, setActiveTab]);

  // Auto-load based on URL parameters
  useEffect(() => {
    if (!hasAccess || loading || hasInitialized.current) return;

    // Auto-load channel analysis if ?channel= is present
    if (channelParam && !videoSelectorResult) {
      hasInitialized.current = true;
      const channelUrl = `https://www.youtube.com/@${channelParam}`;
      setActiveTab('selector');
      analyzeChannelForPromotion(channelUrl);
      return;
    }

    // Auto-detect promotion if ?v= is present
    if (videoIdParam && !adsDetectorResult) {
      hasInitialized.current = true;
      const youtubeUrl = `https://www.youtube.com/watch?v=${videoIdParam}`;
      setActiveTab('detector');
      detectPaidPromotion(youtubeUrl);
      return;
    }
  }, [channelParam, videoIdParam, hasAccess, loading, videoSelectorResult, adsDetectorResult, setActiveTab, analyzeChannelForPromotion, detectPaidPromotion]);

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
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-medium rounded-lg transition-all"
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
          <span className="px-2 py-1 bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30 rounded text-xs font-medium text-purple-400">
            {t('proBadge')}
          </span>
        </div>
        <p className="text-zinc-400 text-lg">{t('description')}</p>
        <Link
          href="/tools/ads-analyzer/about"
          className="inline-flex items-center gap-1 mt-2 text-sm text-zinc-500 hover:text-cyan-400 transition-colors"
        >
          {tAbout('learnMore')}
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </Link>
      </div>

      {/* Tabs */}
      <div className="mb-8">
        <div className="flex flex-wrap gap-2 p-1 bg-zinc-900/50 rounded-xl border border-zinc-800">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 min-w-[120px] flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/20'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
              }`}
            >
              {tab.icon}
              <span className="hidden sm:inline">{t(tab.labelKey)}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400">
          {error}
        </div>
      )}

      {/* Tab Content */}
      <div className="bg-zinc-900/50 rounded-xl border border-zinc-800 p-6">
        {activeTab === 'roi' && (
          <>
            {roiResult && (
              <div className="flex justify-end mb-4">
                <ExportMenu
                  options={[
                    {
                      id: 'csv-roi',
                      label: tExport('roiEstimate'),
                      format: 'csv',
                      action: () => exportROIEstimateCSV(roiResult),
                    },
                    {
                      id: 'txt-roi',
                      label: tExport('fullReport'),
                      format: 'txt',
                      action: () => exportAdsROITxt(roiResult),
                    },
                    {
                      id: 'pdf-roi',
                      label: tExport('pdfReport'),
                      format: 'pdf',
                      action: () => exportROIEstimatorPdf(roiResult, { tier: pdfTier, locale }),
                    },
                    {
                      id: 'xlsx-roi',
                      label: tExport('excelReport'),
                      format: 'xlsx',
                      action: () => exportROIEstimatorXlsx(roiResult, locale),
                    },
                  ]}
                />
              </div>
            )}
            <ROIEstimatorTab
              input={roiInput}
              result={roiResult}
              onInputChange={updateROIInput}
              onCalculate={calculateROI}
            />
          </>
        )}

        {activeTab === 'selector' && (
          <>
            {videoSelectorResult && (
              <div className="flex justify-end mb-4">
                <ExportMenu
                  options={[
                    {
                      id: 'csv-selector',
                      label: tExport('videoSelector'),
                      format: 'csv',
                      action: () => exportVideoSelectorCSV(videoSelectorResult),
                    },
                    {
                      id: 'txt-selector',
                      label: tExport('fullReport'),
                      format: 'txt',
                      action: () => exportVideoSelectorTxt(videoSelectorResult),
                    },
                    {
                      id: 'pdf-selector',
                      label: tExport('pdfReport'),
                      format: 'pdf',
                      action: () => exportVideoSelectorPdf(videoSelectorResult, { tier: pdfTier, locale }),
                    },
                    {
                      id: 'xlsx-selector',
                      label: tExport('excelReport'),
                      format: 'xlsx',
                      action: () => exportVideoSelectorXlsx(videoSelectorResult, locale),
                    },
                  ]}
                />
              </div>
            )}
            <VideoSelectorTab
              result={videoSelectorResult}
              loading={loading}
              onAnalyze={analyzeChannelForPromotion}
              onReset={reset}
            />
          </>
        )}

        {activeTab === 'detector' && (
          <>
            {adsDetectorResult && (
              <div className="flex justify-end mb-4">
                <ExportMenu
                  options={[
                    {
                      id: 'csv-detector',
                      label: tExport('adsDetector'),
                      format: 'csv',
                      action: () => exportAdsDetectorCSV(adsDetectorResult),
                    },
                    {
                      id: 'txt-detector',
                      label: tExport('fullReport'),
                      format: 'txt',
                      action: () => exportAdsDetectorTxt(adsDetectorResult),
                    },
                    {
                      id: 'pdf-detector',
                      label: tExport('pdfReport'),
                      format: 'pdf',
                      action: () => exportAdsDetectorPdf(adsDetectorResult, { tier: pdfTier, locale }),
                    },
                    {
                      id: 'xlsx-detector',
                      label: tExport('excelReport'),
                      format: 'xlsx',
                      action: () => exportAdsDetectorXlsx(adsDetectorResult, locale),
                    },
                  ]}
                />
              </div>
            )}
            <AdsDetectorTab
              result={adsDetectorResult}
              loading={loading}
              onDetect={detectPaidPromotion}
              onReset={reset}
            />
          </>
        )}

        {activeTab === 'planner' && (
          <>
            {budgetResult && (
              <div className="flex justify-end mb-4">
                <ExportMenu
                  options={[
                    {
                      id: 'csv-planner',
                      label: tExport('budgetPlanner'),
                      format: 'csv',
                      action: () => exportBudgetPlannerCSV(budgetResult),
                    },
                    {
                      id: 'txt-planner',
                      label: tExport('fullReport'),
                      format: 'txt',
                      action: () => exportBudgetPlannerTxt(budgetResult),
                    },
                    {
                      id: 'pdf-planner',
                      label: tExport('pdfReport'),
                      format: 'pdf',
                      action: () => exportBudgetPlannerPdf(budgetResult, { tier: pdfTier, locale }),
                    },
                    {
                      id: 'xlsx-planner',
                      label: tExport('excelReport'),
                      format: 'xlsx',
                      action: () => exportBudgetPlannerXlsx(budgetResult, locale),
                    },
                  ]}
                />
              </div>
            )}
            <BudgetPlannerTab
              input={budgetInput}
              result={budgetResult}
              onInputChange={updateBudgetInput}
              onCalculate={calculateBudget}
            />
          </>
        )}
      </div>

      {/* Disclaimer */}
      <p className="text-zinc-600 text-xs mt-4 text-center">
        {t('disclaimer')}
      </p>
    </div>
  );
}

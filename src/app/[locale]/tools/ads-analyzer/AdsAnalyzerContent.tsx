'use client';

import { useEffect, useRef } from 'react';
import { Link } from '@/i18n/routing';
import { useSearchParams } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { useAdsAnalyzer } from '@/hooks/useAdsAnalyzer';
import {
  ROIEstimatorTab,
  VideoSelectorTab,
  AdsDetectorTab,
  BudgetPlannerTab,
} from '@/components/tools/ads-analyzer';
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

export default function AdsAnalyzerContent() {
  const t = useTranslations('tools.adsAnalyzer');
  const tExport = useTranslations('insights.export');
  const tAbout = useTranslations('toolsAbout');
  const searchParams = useSearchParams();
  const hasInitialized = useRef(false);
  const locale = useLocale() as 'es' | 'en';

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
    if (loading || hasInitialized.current) return;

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
  }, [channelParam, videoIdParam, loading, videoSelectorResult, adsDetectorResult, setActiveTab, analyzeChannelForPromotion, detectPaidPromotion]);

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <h1 className="text-3xl md:text-4xl font-bold text-white">
            {t('title')}
          </h1>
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
                      action: () => exportROIEstimatorPdf(roiResult, { locale }),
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
                      action: () => exportVideoSelectorPdf(videoSelectorResult, { locale }),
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
                      action: () => exportAdsDetectorPdf(adsDetectorResult, { locale }),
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
                      action: () => exportBudgetPlannerPdf(budgetResult, { locale }),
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

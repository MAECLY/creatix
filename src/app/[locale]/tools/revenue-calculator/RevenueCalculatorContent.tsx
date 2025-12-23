'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useRevenueCalculator } from '@/hooks/useRevenueCalculator';
import { CalculatorTab, AnalysisTab } from '@/components/tools/revenue-calculator';
import TierLockedButton from '@/components/shared/premium/TierLockedButton';
import { Tag, FileText, Search } from 'lucide-react';
import type { PremiumTier } from '@/lib/kofi';
import type { RevenueCalculatorTab } from '@/types/revenue';
import ExportMenu from '@/components/shared/ExportMenu';
import {
  exportRevenueCalculatorCSV,
  exportRevenueAnalysisCSV,
  exportRevenueProjectionsCSV,
} from '@/lib/export-csv';
import { exportRevenueCalculatorTxt, exportRevenueAnalysisTxt } from '@/lib/export-txt';
import { exportRevenueCalculatorPdf, exportRevenueAnalysisPdf } from '@/lib/export-pdf';
import { exportRevenueCalculatorXlsx, exportRevenueAnalysisXlsx } from '@/lib/export-xlsx';
import { useLocale } from 'next-intl';

interface RevenueCalculatorContentProps {
  hasAccess: boolean;
  tier: PremiumTier;
}

const TABS: { id: RevenueCalculatorTab; labelKey: string; icon: React.ReactNode }[] = [
  {
    id: 'calculator',
    labelKey: 'tabs.calculator',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    id: 'analysis',
    labelKey: 'tabs.analysis',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
];

export default function RevenueCalculatorContent({
  hasAccess,
  tier,
}: RevenueCalculatorContentProps) {
  const t = useTranslations('tools.revenueCalculator');
  const tExport = useTranslations('premium.export');
  const tAbout = useTranslations('toolsAbout');
  const tConn = useTranslations('toolConnections');
  const locale = useLocale() as 'es' | 'en';
  const searchParams = useSearchParams();
  const hasInitialized = useRef(false);

  const {
    activeTab,
    setActiveTab,
    calculatorInput,
    calculatorResult,
    updateCalculatorInput,
    calculateManual,
    channelAnalysis,
    analysisCountry,
    analysisNiche,
    setAnalysisCountry,
    setAnalysisNiche,
    analyzeChannel,
    loading,
    error,
    reset,
  } = useRevenueCalculator();

  // Read URL parameters
  const channelParam = searchParams.get('channel');

  // Auto-load channel analysis based on URL parameter
  useEffect(() => {
    if (!hasAccess || loading || hasInitialized.current || channelAnalysis) return;

    if (channelParam) {
      hasInitialized.current = true;
      setActiveTab('analysis');
      const channelUrl = `https://www.youtube.com/@${channelParam}`;
      analyzeChannel(channelUrl);
    }
  }, [channelParam, hasAccess, loading, channelAnalysis, setActiveTab, analyzeChannel]);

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
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-medium rounded-lg transition-all"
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
          <span className="px-2 py-1 bg-gradient-to-r from-amber-600/20 to-orange-600/20 border border-amber-500/30 rounded text-xs font-medium text-amber-400">
            VIP
          </span>
        </div>
        <p className="text-zinc-400 text-lg">{t('description')}</p>
        <Link
          href="/tools/revenue-calculator/about"
          className="inline-flex items-center gap-1 mt-2 text-sm text-zinc-500 hover:text-cyan-400 transition-colors"
        >
          {tAbout('learnMore')}
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-8 border-b border-zinc-800 pb-4">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-amber-500 text-white'
                : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white'
            }`}
          >
            {tab.icon}
            {t(tab.labelKey)}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'calculator' && (
        <>
          {calculatorResult && (
            <div className="flex justify-end mb-4">
              <ExportMenu
                options={[
                  {
                    id: 'csv-calculator',
                    label: tExport('revenueCalculator'),
                    format: 'csv',
                    action: () => exportRevenueCalculatorCSV(calculatorInput, calculatorResult),
                  },
                  {
                    id: 'txt-calculator',
                    label: tExport('fullReport'),
                    format: 'txt',
                    action: () => exportRevenueCalculatorTxt(calculatorInput, calculatorResult),
                  },
                  {
                    id: 'pdf-calculator',
                    label: tExport('fullReport'),
                    format: 'pdf',
                    action: async () => {
                      await exportRevenueCalculatorPdf(calculatorInput, calculatorResult, { tier: 'vip', locale });
                    },
                  },
                  {
                    id: 'xlsx-calculator',
                    label: tExport('fullReport'),
                    format: 'xlsx',
                    action: async () => {
                      await exportRevenueCalculatorXlsx(calculatorInput, calculatorResult, locale);
                    },
                  },
                ]}
              />
            </div>
          )}
          <CalculatorTab
            input={calculatorInput}
            result={calculatorResult}
            onInputChange={updateCalculatorInput}
            onCalculate={calculateManual}
          />
        </>
      )}
      {activeTab === 'analysis' && (
        <>
          {channelAnalysis && (
            <div className="flex justify-end mb-4">
              <ExportMenu
                options={[
                  {
                    id: 'csv-analysis',
                    label: tExport('analysis'),
                    format: 'csv',
                    action: () => exportRevenueAnalysisCSV(channelAnalysis),
                  },
                  {
                    id: 'csv-projections',
                    label: tExport('revenueProjections'),
                    format: 'csv',
                    action: () => exportRevenueProjectionsCSV(channelAnalysis),
                  },
                  {
                    id: 'txt-analysis',
                    label: tExport('fullReport'),
                    format: 'txt',
                    action: () => exportRevenueAnalysisTxt(channelAnalysis),
                  },
                  {
                    id: 'pdf-analysis',
                    label: tExport('fullReport'),
                    format: 'pdf',
                    action: async () => {
                      await exportRevenueAnalysisPdf(channelAnalysis, { tier: 'vip', locale });
                    },
                  },
                  {
                    id: 'xlsx-analysis',
                    label: tExport('fullReport'),
                    format: 'xlsx',
                    action: async () => {
                      await exportRevenueAnalysisXlsx(channelAnalysis, locale);
                    },
                  },
                ]}
              />
            </div>
          )}
          <AnalysisTab
            analysis={channelAnalysis}
            loading={loading}
            error={error}
            countryCode={analysisCountry}
            niche={analysisNiche}
            onCountryChange={setAnalysisCountry}
            onNicheChange={setAnalysisNiche}
            onAnalyze={analyzeChannel}
            onReset={reset}
          />
        </>
      )}

      {/* Tool Connections - shown when channel analysis is available */}
      {channelAnalysis && (
        <div className="mt-8 p-6 bg-gradient-to-br from-zinc-900 to-zinc-800 rounded-2xl border border-zinc-700">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
              <svg className="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{tConn('discoverMore')}</h2>
              <p className="text-sm text-zinc-400">{tConn('discoverMoreDesc')}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Ads Analyzer */}
            <TierLockedButton
              requiredTier="pro"
              featureName={tConn('findBestVideos')}
              featureDescription={tConn('findBestVideosDesc')}
              href={`/tools/ads-analyzer?channel=${encodeURIComponent(channelAnalysis.channelTitle)}&tab=roi`}
              variant="secondary"
              icon={<Search className="w-4 h-4" />}
              showBadge
              className="justify-start text-left"
            >
              {tConn('planAdInvestment')}
            </TierLockedButton>

            {/* Title Generator */}
            <TierLockedButton
              requiredTier="supporter"
              featureName={tConn('analyzeTitles')}
              featureDescription={tConn('analyzeTitlesDesc')}
              href={`/tools/title-generator?channel=${encodeURIComponent(channelAnalysis.channelTitle)}`}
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
              href={`/tools/tags-extractor?channel=${encodeURIComponent(channelAnalysis.channelTitle)}`}
              variant="secondary"
              icon={<Tag className="w-4 h-4" />}
              showBadge
              className="justify-start text-left"
            >
              {tConn('extractTags')}
            </TierLockedButton>
          </div>
        </div>
      )}
    </div>
  );
}

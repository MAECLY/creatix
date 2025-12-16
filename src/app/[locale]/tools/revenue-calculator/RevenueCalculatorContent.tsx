'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useRevenueCalculator } from '@/hooks/useRevenueCalculator';
import { CalculatorTab, AnalysisTab } from '@/components/tools/revenue-calculator';
import type { PremiumTier } from '@/lib/kofi';
import type { RevenueCalculatorTab } from '@/types/revenue';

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
  const tAbout = useTranslations('toolsAbout');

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

  // Premium gate
  if (!hasAccess) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Link
          href="/tools"
          className="inline-flex items-center gap-2 text-zinc-400 hover:text-cyan-400 transition-colors mb-8"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          {t('backToTools')}
        </Link>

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
      {/* Back Link */}
      <Link
        href="/tools"
        className="inline-flex items-center gap-2 text-zinc-400 hover:text-cyan-400 transition-colors mb-8"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        {t('backToTools')}
      </Link>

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
        <CalculatorTab
          input={calculatorInput}
          result={calculatorResult}
          onInputChange={updateCalculatorInput}
          onCalculate={calculateManual}
        />
      )}
      {activeTab === 'analysis' && (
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
      )}
    </div>
  );
}

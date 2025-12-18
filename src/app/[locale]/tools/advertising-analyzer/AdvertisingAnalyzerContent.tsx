'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useAdvertisingAnalyzer, type AdvertisingTab } from '@/hooks/useAdvertisingAnalyzer';
import {
  ShouldAdvertiseTab,
  AdDetectionTab,
  InvestmentOptimizerTab,
} from '@/components/tools/advertising-analyzer';
import type { PremiumTier } from '@/lib/kofi';

interface AdvertisingAnalyzerContentProps {
  hasAccess: boolean;
  hasInvestmentOptimizer: boolean;
  tier: PremiumTier;
}

const TABS: { id: AdvertisingTab; labelKey: string; icon: React.ReactNode; requiresVip?: boolean }[] = [
  {
    id: 'should-advertise',
    labelKey: 'tabs.shouldAdvertise',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    id: 'ad-detection',
    labelKey: 'tabs.adDetection',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
    ),
  },
  {
    id: 'investment',
    labelKey: 'tabs.investment',
    requiresVip: true,
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
];

export default function AdvertisingAnalyzerContent({
  hasAccess,
  hasInvestmentOptimizer,
  tier,
}: AdvertisingAnalyzerContentProps) {
  const t = useTranslations('tools.advertisingAnalyzer');
  const tAbout = useTranslations('toolsAbout');
  const [channelUrl, setChannelUrl] = useState('');

  const {
    activeTab,
    setActiveTab,
    shouldAdvertiseResult,
    adDetectionResult,
    investmentResult,
    budget,
    competitorUrl,
    setCompetitorUrl,
    analyzeChannel,
    analyzeCompetitor,
    recalculateInvestment,
    loading,
    competitorLoading,
    error,
    channelData,
    competitorData,
    reset,
  } = useAdvertisingAnalyzer();

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (channelUrl.trim()) {
      await analyzeChannel(channelUrl);
    }
  };

  // Premium gate for non-premium users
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
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-medium rounded-lg transition-all"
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
          <span className="px-2 py-1 bg-gradient-to-r from-blue-600/20 to-blue-700/20 border border-blue-500/30 rounded text-xs font-medium text-blue-400">
            PRO
          </span>
        </div>
        <p className="text-zinc-400 text-lg">{t('description')}</p>
        <Link
          href="/tools/advertising-analyzer/about"
          className="inline-flex items-center gap-1 mt-2 text-sm text-zinc-500 hover:text-cyan-400 transition-colors"
        >
          {tAbout('learnMore')}
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </Link>
      </div>

      {/* Channel Input */}
      <form onSubmit={handleAnalyze} className="mb-8">
        <div className="flex gap-4 flex-col sm:flex-row">
          <input
            type="text"
            value={channelUrl}
            onChange={(e) => setChannelUrl(e.target.value)}
            placeholder={t('inputPlaceholder')}
            className="flex-1 px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !channelUrl.trim()}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 disabled:from-zinc-700 disabled:to-zinc-700 text-white font-medium rounded-lg transition-all disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                {t('analyzing')}
              </span>
            ) : (
              t('analyze')
            )}
          </button>
        </div>
        {error && (
          <p className="mt-2 text-red-400 text-sm">{error}</p>
        )}
      </form>

      {/* Results Section */}
      {channelData && (
        <>
          {/* Channel Info Banner */}
          <div className="mb-6 p-4 bg-zinc-800/50 rounded-xl border border-zinc-700/50 flex items-center gap-4">
            {channelData.channel.thumbnailUrl && (
              <img
                src={channelData.channel.thumbnailUrl}
                alt={channelData.channel.title}
                className="w-12 h-12 rounded-full"
              />
            )}
            <div>
              <h3 className="text-white font-semibold">{channelData.channel.title}</h3>
              <p className="text-zinc-400 text-sm">
                {channelData.channel.subscriberCount.toLocaleString()} {t('subscribers')} • {channelData.totalVideos} {t('videos')}
              </p>
            </div>
            <button
              onClick={reset}
              className="ml-auto text-zinc-400 hover:text-white transition-colors"
              title={t('reset')}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-8 border-b border-zinc-800 pb-4 overflow-x-auto">
            {TABS.map((tab) => {
              const isLocked = tab.requiresVip && !hasInvestmentOptimizer;
              return (
                <button
                  key={tab.id}
                  onClick={() => !isLocked && setActiveTab(tab.id)}
                  disabled={isLocked}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'bg-blue-500 text-white'
                      : isLocked
                      ? 'bg-zinc-800/50 text-zinc-600 cursor-not-allowed'
                      : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white'
                  }`}
                >
                  {tab.icon}
                  {t(tab.labelKey)}
                  {isLocked && (
                    <span className="px-1.5 py-0.5 bg-purple-500/20 text-purple-400 text-[10px] rounded">
                      VIP
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Tab Content */}
          {activeTab === 'should-advertise' && shouldAdvertiseResult && (
            <ShouldAdvertiseTab result={shouldAdvertiseResult} />
          )}
          {activeTab === 'ad-detection' && adDetectionResult && (
            <AdDetectionTab
              result={adDetectionResult}
              competitorUrl={competitorUrl}
              onCompetitorUrlChange={setCompetitorUrl}
              onAnalyzeCompetitor={() => analyzeCompetitor(competitorUrl)}
              competitorLoading={competitorLoading}
              competitorData={competitorData}
            />
          )}
          {activeTab === 'investment' && hasInvestmentOptimizer && investmentResult && (
            <InvestmentOptimizerTab
              result={investmentResult}
              budget={budget}
              onBudgetChange={recalculateInvestment}
            />
          )}
        </>
      )}

      {/* Empty State */}
      {!channelData && !loading && (
        <div className="text-center py-16 bg-zinc-800/30 rounded-2xl border border-zinc-700/50">
          <div className="w-16 h-16 mx-auto mb-4 bg-zinc-800 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">{t('emptyState.title')}</h3>
          <p className="text-zinc-400 max-w-md mx-auto">{t('emptyState.description')}</p>
        </div>
      )}
    </div>
  );
}

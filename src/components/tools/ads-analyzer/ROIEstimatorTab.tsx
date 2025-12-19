'use client';

import { useTranslations } from 'next-intl';
import type {
  ROIEstimatorInput,
  ROIEstimatorResult,
  CampaignObjective,
  AdsNicheCategory,
  AdsTargetRegion,
} from '@/types/ads-analyzer';
import { NICHE_OPTIONS, REGION_OPTIONS } from '@/lib/ads-analyzer';

interface ROIEstimatorTabProps {
  input: ROIEstimatorInput;
  result: ROIEstimatorResult | null;
  onInputChange: (updates: Partial<ROIEstimatorInput>) => void;
  onCalculate: () => void;
}

export default function ROIEstimatorTab({
  input,
  result,
  onInputChange,
  onCalculate,
}: ROIEstimatorTabProps) {
  const t = useTranslations('tools.adsAnalyzer.roi');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCalculate();
  };

  return (
    <div className="space-y-8">
      {/* Input Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Budget */}
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              {t('budget')} (USD)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500">$</span>
              <input
                type="number"
                min="1"
                step="1"
                value={input.budget}
                onChange={(e) => onInputChange({ budget: Number(e.target.value) })}
                className="w-full pl-8 pr-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500 transition-colors"
              />
            </div>
          </div>

          {/* Objective */}
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              {t('objective')}
            </label>
            <select
              value={input.objective}
              onChange={(e) => onInputChange({ objective: e.target.value as CampaignObjective })}
              className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-purple-500 transition-colors"
            >
              <option value="video_views">{t('objectives.videoViews')}</option>
              <option value="audience_growth">{t('objectives.audienceGrowth')}</option>
              <option value="website_traffic">{t('objectives.websiteTraffic')}</option>
            </select>
          </div>

          {/* Niche */}
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              {t('niche')}
            </label>
            <select
              value={input.niche}
              onChange={(e) => onInputChange({ niche: e.target.value as AdsNicheCategory })}
              className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-purple-500 transition-colors"
            >
              {NICHE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Region */}
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              {t('region')}
            </label>
            <select
              value={input.targetRegion}
              onChange={(e) => onInputChange({ targetRegion: e.target.value as AdsTargetRegion })}
              className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-purple-500 transition-colors"
            >
              {REGION_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="submit"
          className="w-full md:w-auto px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-medium rounded-lg transition-all shadow-lg shadow-purple-600/20"
        >
          {t('calculate')}
        </button>
      </form>

      {/* Results */}
      {result && (
        <div className="space-y-6">
          <h3 className="text-xl font-semibold text-white">{t('results.title')}</h3>

          {/* Main Estimates */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Estimated Views */}
            <div className="p-4 bg-zinc-800/50 rounded-lg border border-zinc-700">
              <p className="text-sm text-zinc-400 mb-1">{t('results.estimatedViews')}</p>
              <p className="text-2xl font-bold text-white">
                {result.estimatedViews.mid.toLocaleString()}
              </p>
              <p className="text-xs text-zinc-500">
                {result.estimatedViews.min.toLocaleString()} - {result.estimatedViews.max.toLocaleString()}
              </p>
            </div>

            {/* Estimated Result Based on Objective */}
            {result.estimatedSubscribers && (
              <div className="p-4 bg-zinc-800/50 rounded-lg border border-zinc-700">
                <p className="text-sm text-zinc-400 mb-1">{t('results.estimatedSubs')}</p>
                <p className="text-2xl font-bold text-green-400">
                  {result.estimatedSubscribers.mid.toLocaleString()}
                </p>
                <p className="text-xs text-zinc-500">
                  {result.estimatedSubscribers.min.toLocaleString()} - {result.estimatedSubscribers.max.toLocaleString()}
                </p>
              </div>
            )}

            {result.estimatedClicks && (
              <div className="p-4 bg-zinc-800/50 rounded-lg border border-zinc-700">
                <p className="text-sm text-zinc-400 mb-1">{t('results.estimatedClicks')}</p>
                <p className="text-2xl font-bold text-blue-400">
                  {result.estimatedClicks.mid.toLocaleString()}
                </p>
                <p className="text-xs text-zinc-500">
                  {result.estimatedClicks.min.toLocaleString()} - {result.estimatedClicks.max.toLocaleString()}
                </p>
              </div>
            )}

            {/* Cost Per Result */}
            <div className="p-4 bg-zinc-800/50 rounded-lg border border-zinc-700">
              <p className="text-sm text-zinc-400 mb-1">
                {t(`results.costPer.${result.resultType}`)}
              </p>
              <p className="text-2xl font-bold text-amber-400">
                ${result.costPerResult.mid.toFixed(3)}
              </p>
              <p className="text-xs text-zinc-500">
                ${result.costPerResult.min.toFixed(3)} - ${result.costPerResult.max.toFixed(3)}
              </p>
            </div>

            {/* ROI */}
            <div className="p-4 bg-zinc-800/50 rounded-lg border border-zinc-700">
              <p className="text-sm text-zinc-400 mb-1">{t('results.estimatedROI')}</p>
              <p className={`text-2xl font-bold ${result.estimatedROIPercentage >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {result.estimatedROIPercentage >= 0 ? '+' : ''}{result.estimatedROIPercentage}%
              </p>
              <p className="text-xs text-zinc-500">{t('results.roiNote')}</p>
            </div>
          </div>

          {/* Recommendations */}
          {result.recommendations.length > 0 && (
            <div className="p-4 bg-purple-500/10 rounded-lg border border-purple-500/30">
              <h4 className="text-sm font-medium text-purple-400 mb-3">{t('results.recommendations')}</h4>
              <ul className="space-y-2">
                {result.recommendations.map((rec, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm text-zinc-300">
                    <svg className="w-4 h-4 text-purple-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {rec}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Benchmark Info */}
          <div className="p-4 bg-zinc-800/30 rounded-lg border border-zinc-700">
            <h4 className="text-sm font-medium text-zinc-400 mb-2">{t('results.benchmarkUsed')}</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-zinc-500">{t('results.niche')}</p>
                <p className="text-white capitalize">{result.niche}</p>
              </div>
              <div>
                <p className="text-zinc-500">{t('results.region')}</p>
                <p className="text-white capitalize">{result.region}</p>
              </div>
              <div>
                <p className="text-zinc-500">{t('results.cpvRange')}</p>
                <p className="text-white">
                  ${result.benchmarkUsed.cpvRange.min.toFixed(2)} - ${result.benchmarkUsed.cpvRange.max.toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-zinc-500">{t('results.regionMultiplier')}</p>
                <p className="text-white">{result.regionMultiplier}x</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!result && (
        <div className="text-center py-8">
          <div className="w-16 h-16 mx-auto mb-4 bg-zinc-800 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="text-zinc-400">{t('empty')}</p>
        </div>
      )}
    </div>
  );
}

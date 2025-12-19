'use client';

import { useTranslations } from 'next-intl';
import type {
  BudgetPlannerInput,
  BudgetPlannerResult,
  BudgetGoalType,
  AdsNicheCategory,
  AdsTargetRegion,
} from '@/types/ads-analyzer';
import { NICHE_OPTIONS, REGION_OPTIONS } from '@/lib/ads-analyzer';

interface BudgetPlannerTabProps {
  input: BudgetPlannerInput;
  result: BudgetPlannerResult | null;
  onInputChange: (updates: Partial<BudgetPlannerInput>) => void;
  onCalculate: () => void;
}

export default function BudgetPlannerTab({
  input,
  result,
  onInputChange,
  onCalculate,
}: BudgetPlannerTabProps) {
  const t = useTranslations('tools.adsAnalyzer.planner');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCalculate();
  };

  return (
    <div className="space-y-8">
      {/* Input Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Goal Type */}
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              {t('goalType')}
            </label>
            <select
              value={input.goalType}
              onChange={(e) => onInputChange({ goalType: e.target.value as BudgetGoalType })}
              className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-purple-500 transition-colors"
            >
              <option value="views">{t('goalTypes.views')}</option>
              <option value="subscribers">{t('goalTypes.subscribers')}</option>
              <option value="clicks">{t('goalTypes.clicks')}</option>
            </select>
          </div>

          {/* Target Amount */}
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              {t('targetAmount')}
            </label>
            <input
              type="number"
              min="100"
              step="100"
              value={input.targetAmount}
              onChange={(e) => onInputChange({ targetAmount: Number(e.target.value) })}
              className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500 transition-colors"
            />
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

          {/* Goal Summary */}
          <div className="p-4 bg-purple-500/10 rounded-lg border border-purple-500/30">
            <p className="text-sm text-purple-400 mb-1">{t('results.goalSummary')}</p>
            <p className="text-lg text-white">
              {result.targetAmount.toLocaleString()} {t(`goalTypes.${result.goalType}`)}
            </p>
          </div>

          {/* Main Estimates */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Estimated Budget */}
            <div className="p-4 bg-zinc-800/50 rounded-lg border border-zinc-700">
              <p className="text-sm text-zinc-400 mb-1">{t('results.estimatedBudget')}</p>
              <p className="text-2xl font-bold text-green-400">
                ${result.estimatedBudget.mid.toLocaleString()}
              </p>
              <p className="text-xs text-zinc-500">
                ${result.estimatedBudget.min.toLocaleString()} - ${result.estimatedBudget.max.toLocaleString()}
              </p>
            </div>

            {/* Estimated Duration */}
            <div className="p-4 bg-zinc-800/50 rounded-lg border border-zinc-700">
              <p className="text-sm text-zinc-400 mb-1">{t('results.estimatedDuration')}</p>
              <p className="text-2xl font-bold text-blue-400">
                {result.estimatedDurationDays.mid} {t('results.days')}
              </p>
              <p className="text-xs text-zinc-500">
                {result.estimatedDurationDays.min} - {result.estimatedDurationDays.max} {t('results.days')}
              </p>
            </div>

            {/* Daily Budget */}
            <div className="p-4 bg-zinc-800/50 rounded-lg border border-zinc-700">
              <p className="text-sm text-zinc-400 mb-1">{t('results.dailyBudget')}</p>
              <p className="text-2xl font-bold text-amber-400">
                ${result.recommendedDailyBudget.toFixed(2)}
              </p>
              <p className="text-xs text-zinc-500">{t('results.perDay')}</p>
            </div>
          </div>

          {/* Campaign Type Recommendation */}
          <div className="p-4 bg-zinc-800/50 rounded-lg border border-zinc-700">
            <h4 className="text-sm font-medium text-zinc-400 mb-2">{t('results.recommendedCampaign')}</h4>
            <div className="flex items-center gap-3 mb-2">
              <span className="px-3 py-1 bg-purple-500/20 border border-purple-500/30 rounded-full text-purple-400 text-sm font-medium capitalize">
                {result.recommendedCampaignType}
              </span>
            </div>
            <p className="text-sm text-zinc-300">{result.campaignTypeReason}</p>
          </div>

          {/* Strategy Recommendations */}
          {result.strategyRecommendations.length > 0 && (
            <div className="p-4 bg-purple-500/10 rounded-lg border border-purple-500/30">
              <h4 className="text-sm font-medium text-purple-400 mb-3">{t('results.strategy')}</h4>
              <ul className="space-y-2">
                {result.strategyRecommendations.map((rec, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm text-zinc-300">
                    <svg className="w-4 h-4 text-purple-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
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
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-zinc-500">{t('niche')}</p>
                <p className="text-white capitalize">{input.niche}</p>
              </div>
              <div>
                <p className="text-zinc-500">{t('region')}</p>
                <p className="text-white capitalize">{input.targetRegion}</p>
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
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="text-zinc-400">{t('empty')}</p>
        </div>
      )}
    </div>
  );
}

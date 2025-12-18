'use client';

import { useTranslations } from 'next-intl';
import type { AdInvestmentOptimization } from '@/lib/advertising';

interface InvestmentOptimizerTabProps {
  result: AdInvestmentOptimization;
  budget: number;
  onBudgetChange: (budget: number) => void;
}

export default function InvestmentOptimizerTab({
  result,
  budget,
  onBudgetChange,
}: InvestmentOptimizerTabProps) {
  const t = useTranslations('tools.advertisingAnalyzer.investment');

  const budgetOptions = [25, 50, 100, 250, 500];

  return (
    <div className="space-y-6">
      {/* Budget Selector */}
      <div className="p-6 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-xl border border-purple-500/30">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-lg font-semibold text-white">{t('budgetSelection')}</h4>
            <p className="text-zinc-400 text-sm">{t('budgetDesc')}</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-white">${budget}</div>
            <div className="text-zinc-400 text-sm">USD</div>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          {budgetOptions.map((option) => (
            <button
              key={option}
              onClick={() => onBudgetChange(option)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                budget === option
                  ? 'bg-purple-500 text-white'
                  : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white'
              }`}
            >
              ${option}
            </button>
          ))}
        </div>
      </div>

      {/* Best Videos to Promote */}
      {result.bestVideosToPromote.length > 0 && (
        <div className="p-6 bg-zinc-800/50 rounded-xl border border-zinc-700/50">
          <h4 className="text-lg font-semibold text-white mb-4">{t('bestVideos')}</h4>
          <div className="space-y-4">
            {result.bestVideosToPromote.map((video, index) => (
              <div
                key={video.id}
                className="p-4 bg-zinc-900/50 rounded-lg border border-zinc-700/50"
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400 font-bold">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h5 className="text-white font-medium truncate">{video.title}</h5>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {video.reasons.map((reason, i) => (
                        <span key={i} className="px-2 py-0.5 bg-purple-500/20 text-purple-400 text-xs rounded">
                          {t(`videoReasons.${reason}`)}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-purple-400 font-semibold">{video.potentialScore}/100</div>
                    <div className="text-zinc-500 text-xs">{t('potentialScore')}</div>
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-zinc-700/50 grid grid-cols-4 gap-4 text-sm">
                  <div>
                    <div className="text-zinc-500">{t('currentViews')}</div>
                    <div className="text-white">{video.currentViews.toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-zinc-500">{t('engagement')}</div>
                    <div className="text-white">{video.engagementRate}%</div>
                  </div>
                  <div>
                    <div className="text-zinc-500">{t('suggestedBudget')}</div>
                    <div className="text-white">${video.suggestedBudget.min}-${video.suggestedBudget.max}</div>
                  </div>
                  <div>
                    <div className="text-zinc-500">{t('expectedROI')}</div>
                    <div className="text-green-400">{video.expectedROI}x</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Budget Allocation */}
      <div className="p-6 bg-zinc-800/50 rounded-xl border border-zinc-700/50">
        <h4 className="text-lg font-semibold text-white mb-4">{t('budgetAllocation')}</h4>
        <div className="space-y-3">
          {result.budgetAllocation.allocation.map((item) => (
            <div key={item.videoId} className="flex items-center gap-4">
              <div className="flex-1 min-w-0">
                <div className="text-white text-sm truncate">{item.videoTitle}</div>
                <div className="mt-1 h-2 bg-zinc-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <div className="text-white font-semibold">${item.amount.toFixed(2)}</div>
                <div className="text-zinc-500 text-xs">{item.percentage}%</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ROI Projections */}
      <div className="p-6 bg-zinc-800/50 rounded-xl border border-zinc-700/50">
        <h4 className="text-lg font-semibold text-white mb-4">{t('roiProjections')}</h4>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-zinc-700/50">
                <th className="text-left py-2 text-zinc-400 font-medium">{t('budget')}</th>
                <th className="text-right py-2 text-zinc-400 font-medium">{t('expectedViews')}</th>
                <th className="text-right py-2 text-zinc-400 font-medium">{t('expectedSubs')}</th>
                <th className="text-right py-2 text-zinc-400 font-medium">{t('costPerView')}</th>
                <th className="text-right py-2 text-zinc-400 font-medium">{t('costPerSub')}</th>
                <th className="text-right py-2 text-zinc-400 font-medium">{t('breakEven')}</th>
              </tr>
            </thead>
            <tbody>
              {result.projections.map((projection) => (
                <tr
                  key={projection.budget}
                  className={`border-b border-zinc-700/30 ${
                    projection.budget === budget ? 'bg-purple-500/10' : ''
                  }`}
                >
                  <td className={`py-3 font-semibold ${
                    projection.budget === budget ? 'text-purple-400' : 'text-white'
                  }`}>
                    ${projection.budget}
                    {projection.budget === budget && (
                      <span className="ml-2 text-xs text-purple-400">{t('selected')}</span>
                    )}
                  </td>
                  <td className="text-right py-3 text-zinc-300">
                    {projection.expectedViews.toLocaleString()}
                  </td>
                  <td className="text-right py-3 text-zinc-300">
                    +{projection.expectedSubscribers}
                  </td>
                  <td className="text-right py-3 text-zinc-300">
                    ${projection.costPerView}
                  </td>
                  <td className="text-right py-3 text-zinc-300">
                    ${projection.costPerSubscriber}
                  </td>
                  <td className="text-right py-3 text-zinc-300">
                    {projection.breakEvenDays} {t('days')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recommendations */}
      {result.recommendations.length > 0 && (
        <div className="p-6 bg-zinc-800/50 rounded-xl border border-zinc-700/50">
          <h4 className="text-lg font-semibold text-white mb-4">{t('recommendations')}</h4>
          <div className="space-y-2">
            {result.recommendations.map((rec, index) => (
              <div key={index} className="flex items-start gap-3 text-zinc-300">
                <svg className="w-5 h-5 text-purple-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{t(`recMessages.${rec}`)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

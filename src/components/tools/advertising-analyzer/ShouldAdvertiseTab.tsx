'use client';

import { useTranslations } from 'next-intl';
import type { ShouldAdvertiseResult } from '@/lib/advertising';

interface ShouldAdvertiseTabProps {
  result: ShouldAdvertiseResult;
}

export default function ShouldAdvertiseTab({ result }: ShouldAdvertiseTabProps) {
  const t = useTranslations('tools.advertisingAnalyzer.shouldAdvertise');

  const recommendationStyles = {
    yes: {
      bg: 'bg-green-500/10',
      border: 'border-green-500/30',
      text: 'text-green-400',
      icon: (
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      ),
    },
    conditional: {
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/30',
      text: 'text-amber-400',
      icon: (
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      ),
    },
    no: {
      bg: 'bg-red-500/10',
      border: 'border-red-500/30',
      text: 'text-red-400',
      icon: (
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
      ),
    },
  };

  const style = recommendationStyles[result.recommendation];

  const phaseLabels = {
    startup: t('phases.startup'),
    growth: t('phases.growth'),
    established: t('phases.established'),
    mature: t('phases.mature'),
  };

  const trendLabels = {
    declining: t('trends.declining'),
    stable: t('trends.stable'),
    growing: t('trends.growing'),
    accelerating: t('trends.accelerating'),
  };

  const fitLabels = {
    poor: t('fit.poor'),
    average: t('fit.average'),
    good: t('fit.good'),
    excellent: t('fit.excellent'),
  };

  return (
    <div className="space-y-6">
      {/* Main Recommendation Card */}
      <div className={`p-6 rounded-2xl ${style.bg} border ${style.border}`}>
        <div className="flex items-center gap-4 mb-4">
          <div className={`w-16 h-16 rounded-full ${style.bg} border ${style.border} flex items-center justify-center`}>
            <svg className={`w-8 h-8 ${style.text}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {style.icon}
            </svg>
          </div>
          <div>
            <h3 className={`text-2xl font-bold ${style.text}`}>
              {t(`recommendation.${result.recommendation}`)}
            </h3>
            <p className="text-zinc-400">
              {t('confidence')}: {result.confidence}%
            </p>
          </div>
        </div>

        {/* Reasons */}
        <div className="space-y-2">
          {result.reasons.map((reason, index) => (
            <div key={index} className="flex items-center gap-2 text-zinc-300">
              <svg className={`w-4 h-4 ${style.text} flex-shrink-0`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              <span>{t(`reasons.${reason}`)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Channel Phase */}
        <div className="p-4 bg-zinc-800/50 rounded-xl border border-zinc-700/50">
          <div className="text-zinc-400 text-sm mb-1">{t('channelPhase')}</div>
          <div className="text-xl font-semibold text-white">{phaseLabels[result.channelPhase]}</div>
          <div className="text-zinc-500 text-sm mt-1">{t(`phaseDesc.${result.channelPhase}`)}</div>
        </div>

        {/* Growth Velocity */}
        <div className="p-4 bg-zinc-800/50 rounded-xl border border-zinc-700/50">
          <div className="text-zinc-400 text-sm mb-1">{t('growthVelocity')}</div>
          <div className={`text-xl font-semibold ${
            result.growthVelocity.monthlyGrowthRate > 0 ? 'text-green-400' : 'text-red-400'
          }`}>
            {result.growthVelocity.monthlyGrowthRate > 0 ? '+' : ''}{result.growthVelocity.monthlyGrowthRate}%
          </div>
          <div className="text-zinc-500 text-sm mt-1">
            {trendLabels[result.growthVelocity.trend]}
          </div>
        </div>

        {/* Content-Market Fit */}
        <div className="p-4 bg-zinc-800/50 rounded-xl border border-zinc-700/50">
          <div className="text-zinc-400 text-sm mb-1">{t('contentMarketFit')}</div>
          <div className={`text-xl font-semibold ${
            result.contentMarketFit.rating === 'excellent' ? 'text-green-400' :
            result.contentMarketFit.rating === 'good' ? 'text-blue-400' :
            result.contentMarketFit.rating === 'average' ? 'text-amber-400' : 'text-red-400'
          }`}>
            {fitLabels[result.contentMarketFit.rating]}
          </div>
          <div className="text-zinc-500 text-sm mt-1">
            {result.contentMarketFit.engagementVsAverage}x {t('vsAverage')}
          </div>
        </div>
      </div>

      {/* Suggestions */}
      {result.suggestions.length > 0 && (
        <div className="p-6 bg-zinc-800/50 rounded-xl border border-zinc-700/50">
          <h4 className="text-lg font-semibold text-white mb-4">{t('suggestions')}</h4>
          <div className="space-y-4">
            {result.suggestions.map((suggestion, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg border ${
                  suggestion.priority === 'high'
                    ? 'bg-blue-500/10 border-blue-500/30'
                    : suggestion.priority === 'medium'
                    ? 'bg-amber-500/10 border-amber-500/30'
                    : 'bg-zinc-700/30 border-zinc-600/30'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                    suggestion.priority === 'high' ? 'bg-blue-500/20 text-blue-400' :
                    suggestion.priority === 'medium' ? 'bg-amber-500/20 text-amber-400' :
                    'bg-zinc-600/20 text-zinc-400'
                  }`}>
                    {t(`priority.${suggestion.priority}`)}
                  </span>
                  <span className="text-white font-medium">{t(`suggestionTypes.${suggestion.titleKey}`)}</span>
                </div>
                <p className="text-zinc-400 text-sm">{t(`suggestionTypes.${suggestion.descriptionKey}`)}</p>
                {suggestion.videoTitle && (
                  <p className="text-blue-400 text-sm mt-2">
                    Video: {suggestion.videoTitle}
                  </p>
                )}
                {suggestion.estimatedBudget && (
                  <p className="text-zinc-500 text-sm mt-1">
                    {t('estimatedBudget')}: ${suggestion.estimatedBudget.min} - ${suggestion.estimatedBudget.max}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ROI Estimate */}
      {result.estimatedROI && (
        <div className="p-6 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-xl border border-blue-500/30">
          <h4 className="text-lg font-semibold text-white mb-4">{t('estimatedROI')}</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <div className="text-zinc-400 text-sm">{t('costPerSubscriber')}</div>
              <div className="text-2xl font-bold text-white">${result.estimatedROI.costPerSubscriber}</div>
            </div>
            <div>
              <div className="text-zinc-400 text-sm">{t('expectedNewSubs')}</div>
              <div className="text-2xl font-bold text-white">+{result.estimatedROI.expectedNewSubscribers}</div>
              <div className="text-zinc-500 text-xs">{t('per100Budget')}</div>
            </div>
            <div>
              <div className="text-zinc-400 text-sm">{t('breakEven')}</div>
              <div className="text-2xl font-bold text-white">{result.estimatedROI.breakEvenDays} {t('days')}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

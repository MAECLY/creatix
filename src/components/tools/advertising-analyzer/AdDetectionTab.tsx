'use client';

import { useTranslations } from 'next-intl';
import type { AdDetectionResult } from '@/lib/advertising';
import type { AnalyticsData } from '@/lib/youtube';

interface AdDetectionTabProps {
  result: AdDetectionResult;
  competitorUrl: string;
  onCompetitorUrlChange: (url: string) => void;
  onAnalyzeCompetitor: () => void;
  competitorLoading: boolean;
  competitorData: AnalyticsData | null;
}

export default function AdDetectionTab({
  result,
  competitorUrl,
  onCompetitorUrlChange,
  onAnalyzeCompetitor,
  competitorLoading,
  competitorData,
}: AdDetectionTabProps) {
  const t = useTranslations('tools.advertisingAnalyzer.adDetection');

  const probabilityStyles = {
    high: {
      bg: 'bg-red-500/10',
      border: 'border-red-500/30',
      text: 'text-red-400',
    },
    medium: {
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/30',
      text: 'text-amber-400',
    },
    low: {
      bg: 'bg-green-500/10',
      border: 'border-green-500/30',
      text: 'text-green-400',
    },
  };

  const style = probabilityStyles[result.probability];

  return (
    <div className="space-y-6">
      {/* Main Detection Card */}
      <div className={`p-6 rounded-2xl ${style.bg} border ${style.border}`}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-zinc-400 text-sm mb-1">{t('adProbability')}</div>
            <div className={`text-3xl font-bold ${style.text}`}>
              {t(`probability.${result.probability}`)}
            </div>
          </div>
          <div className="text-right">
            <div className="text-zinc-400 text-sm mb-1">{t('confidence')}</div>
            <div className="text-2xl font-semibold text-white">{result.confidence}%</div>
          </div>
        </div>

        <div className="flex items-center gap-4 pt-4 border-t border-zinc-700/50">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${
              result.overallPattern === 'organic' ? 'bg-green-500' :
              result.overallPattern === 'mixed' ? 'bg-amber-500' : 'bg-red-500'
            }`} />
            <span className="text-zinc-300">{t(`pattern.${result.overallPattern}`)}</span>
          </div>
          <div className="text-zinc-500">|</div>
          <div className="text-zinc-400">
            {result.summary.totalIndicators} {t('indicatorsDetected')}
          </div>
          <div className="text-zinc-500">|</div>
          <div className="text-zinc-400">
            {result.summary.videosWithSpikes} {t('suspiciousVideos')}
          </div>
        </div>
      </div>

      {/* Indicators Grid */}
      <div className="p-6 bg-zinc-800/50 rounded-xl border border-zinc-700/50">
        <h4 className="text-lg font-semibold text-white mb-4">{t('indicators')}</h4>
        <div className="space-y-3">
          {result.indicators.map((indicator, index) => (
            <div
              key={index}
              className={`p-4 rounded-lg border ${
                indicator.detected
                  ? 'bg-red-500/5 border-red-500/20'
                  : 'bg-zinc-800/30 border-zinc-700/30'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    indicator.detected ? 'bg-red-500/20' : 'bg-zinc-700/30'
                  }`}>
                    {indicator.detected ? (
                      <svg className="w-4 h-4 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                  <div>
                    <div className="text-white font-medium">{t(`indicatorTypes.${indicator.type}`)}</div>
                    <div className="text-zinc-500 text-sm">{t(`indicatorDesc.${indicator.descriptionKey}`)}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-zinc-400 text-sm">{t('weight')}: {indicator.weight}%</div>
                  <div className={`text-sm ${indicator.detected ? 'text-red-400' : 'text-green-400'}`}>
                    {indicator.value} / {indicator.threshold}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Suspicious Videos */}
      {result.suspiciousVideos.length > 0 && (
        <div className="p-6 bg-zinc-800/50 rounded-xl border border-zinc-700/50">
          <h4 className="text-lg font-semibold text-white mb-4">{t('suspiciousVideosList')}</h4>
          <div className="space-y-3">
            {result.suspiciousVideos.map((video) => (
              <div
                key={video.id}
                className="p-4 bg-red-500/5 rounded-lg border border-red-500/20"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h5 className="text-white font-medium truncate">{video.title}</h5>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {video.reasons.map((reason, i) => (
                        <span key={i} className="px-2 py-0.5 bg-red-500/20 text-red-400 text-xs rounded">
                          {t(`videoReasons.${reason}`)}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-red-400 font-semibold">{video.spikeMultiplier}x</div>
                    <div className="text-zinc-500 text-xs">{t('vsAverage')}</div>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-zinc-700/50 grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <div className="text-zinc-500">{t('views')}</div>
                    <div className="text-white">{video.views.toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-zinc-500">{t('avgViews')}</div>
                    <div className="text-zinc-400">{video.avgChannelViews.toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-zinc-500">{t('engagement')}</div>
                    <div className={video.engagementRate < video.avgEngagementRate * 0.5 ? 'text-red-400' : 'text-white'}>
                      {video.engagementRate}%
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Competitor Analysis */}
      <div className="p-6 bg-zinc-800/50 rounded-xl border border-zinc-700/50">
        <h4 className="text-lg font-semibold text-white mb-4">{t('competitorAnalysis')}</h4>
        <p className="text-zinc-400 text-sm mb-4">{t('competitorDesc')}</p>
        <div className="flex gap-4 flex-col sm:flex-row">
          <input
            type="text"
            value={competitorUrl}
            onChange={(e) => onCompetitorUrlChange(e.target.value)}
            placeholder={t('competitorPlaceholder')}
            className="flex-1 px-4 py-2 bg-zinc-900 border border-zinc-700 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500"
            disabled={competitorLoading}
          />
          <button
            onClick={onAnalyzeCompetitor}
            disabled={competitorLoading || !competitorUrl.trim()}
            className="px-4 py-2 bg-zinc-700 hover:bg-zinc-600 disabled:bg-zinc-800 text-white font-medium rounded-lg transition-all disabled:cursor-not-allowed"
          >
            {competitorLoading ? t('analyzing') : t('analyzeCompetitor')}
          </button>
        </div>

        {competitorData && (
          <div className="mt-4 p-4 bg-zinc-900/50 rounded-lg border border-zinc-700/50">
            <div className="flex items-center gap-3 mb-3">
              {competitorData.channel.thumbnailUrl && (
                <img
                  src={competitorData.channel.thumbnailUrl}
                  alt={competitorData.channel.title}
                  className="w-10 h-10 rounded-full"
                />
              )}
              <div>
                <div className="text-white font-medium">{competitorData.channel.title}</div>
                <div className="text-zinc-500 text-sm">
                  {competitorData.channel.subscriberCount.toLocaleString()} {t('subscribers')}
                </div>
              </div>
            </div>
            <p className="text-zinc-400 text-sm">
              {t('competitorAnalysisComplete')}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

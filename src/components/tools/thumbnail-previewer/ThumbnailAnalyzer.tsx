'use client';

import { useState, useEffect, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import {
  analyzeThumbnail,
  getScoreColorClass,
  getScoreBgClass,
  type ThumbnailAnalysisResult,
  type CategoryScore,
} from '@/lib/thumbnailAnalysis';

interface ThumbnailAnalyzerProps {
  thumbnailUrl: string | null;
}

export default function ThumbnailAnalyzer({ thumbnailUrl }: ThumbnailAnalyzerProps) {
  const t = useTranslations('tools.thumbnailPreviewer.analyzer');
  const [analysis, setAnalysis] = useState<ThumbnailAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runAnalysis = useCallback(async (url: string) => {
    setLoading(true);
    setError(null);

    try {
      const result = await analyzeThumbnail(url);
      setAnalysis(result);
    } catch {
      setError('analysisError');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (thumbnailUrl) {
      runAnalysis(thumbnailUrl);
    } else {
      setAnalysis(null);
    }
  }, [thumbnailUrl, runAnalysis]);

  if (!thumbnailUrl) {
    return (
      <div className="text-center py-12 text-zinc-500">
        {t('noThumbnail')}
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-4">
        <svg
          className="animate-spin h-8 w-8 text-cyan-500"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
        <p className="text-zinc-400">{t('analyzing')}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-400">{t(error)}</p>
        <button
          onClick={() => thumbnailUrl && runAnalysis(thumbnailUrl)}
          className="mt-4 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg transition-colors"
        >
          {t('retry')}
        </button>
      </div>
    );
  }

  if (!analysis) {
    return null;
  }

  return (
    <div className="space-y-8">
      {/* Overall Score */}
      <div className="flex flex-col items-center p-6 bg-zinc-800 rounded-xl border border-zinc-700">
        <h3 className="text-lg font-medium text-zinc-400 mb-4">{t('overallScore')}</h3>
        <div className="relative">
          <svg className="w-32 h-32" viewBox="0 0 100 100">
            {/* Background circle */}
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              className="text-zinc-700"
            />
            {/* Progress circle */}
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
              className={getScoreColorClass(analysis.overallScore)}
              strokeDasharray={`${(analysis.overallScore / 100) * 283} 283`}
              transform="rotate(-90 50 50)"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-4xl font-bold ${getScoreColorClass(analysis.overallScore)}`}>
              {analysis.overallScore}
            </span>
            <span className="text-sm text-zinc-500">/100</span>
          </div>
        </div>
        <p className={`mt-4 text-lg font-medium ${getScoreColorClass(analysis.overallScore)}`}>
          {t(`rating.${getRating(analysis.overallScore)}`)}
        </p>
      </div>

      {/* Category Breakdown */}
      <div>
        <h3 className="text-lg font-semibold text-zinc-200 mb-4">{t('breakdown')}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <CategoryCard
            category="contrast"
            data={analysis.breakdown.contrast}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            }
          />
          <CategoryCard
            category="colorVibrancy"
            data={analysis.breakdown.colorVibrancy}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
              </svg>
            }
          />
          <CategoryCard
            category="sharpness"
            data={analysis.breakdown.sharpness}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            }
          />
          <CategoryCard
            category="themeVisibility"
            data={analysis.breakdown.themeVisibility}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            }
          />
          <CategoryCard
            category="composition"
            data={analysis.breakdown.composition}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
              </svg>
            }
          />
        </div>
      </div>

      {/* Recommendations */}
      {analysis.recommendations.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-zinc-200 mb-4">{t('recommendationsTitle')}</h3>
          <div className="space-y-3">
            {analysis.recommendations.map((rec) => (
              <RecommendationItem key={rec} recommendation={rec} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function CategoryCard({
  category,
  data,
  icon,
}: {
  category: string;
  data: CategoryScore;
  icon: React.ReactNode;
}) {
  const t = useTranslations('tools.thumbnailPreviewer.analyzer.categories');

  return (
    <div className="p-4 bg-zinc-800 rounded-lg border border-zinc-700">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-zinc-400">{icon}</span>
        <span className="text-sm text-zinc-400">{t(category)}</span>
      </div>
      <div className="flex items-end gap-2">
        <span className={`text-2xl font-bold ${getScoreColorClass(data.score)}`}>
          {data.score}
        </span>
        <span className="text-zinc-500 text-sm mb-0.5">/100</span>
      </div>
      {/* Progress bar */}
      <div className="mt-2 h-1.5 bg-zinc-700 rounded-full overflow-hidden">
        <div
          className={`h-full ${getScoreBgClass(data.score)} transition-all duration-500`}
          style={{ width: `${data.score}%` }}
        />
      </div>
    </div>
  );
}

function RecommendationItem({ recommendation }: { recommendation: string }) {
  const t = useTranslations('tools.thumbnailPreviewer.analyzer.recommendations');
  const isPositive = recommendation === 'greatThumbnail';

  return (
    <div
      className={`flex items-start gap-3 p-3 rounded-lg ${
        isPositive
          ? 'bg-green-500/10 border border-green-500/20'
          : 'bg-yellow-500/10 border border-yellow-500/20'
      }`}
    >
      {isPositive ? (
        <svg
          className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
            clipRule="evenodd"
          />
        </svg>
      ) : (
        <svg
          className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path
            fillRule="evenodd"
            d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
            clipRule="evenodd"
          />
        </svg>
      )}
      <p className={`text-sm ${isPositive ? 'text-green-400' : 'text-yellow-400'}`}>
        {t(recommendation)}
      </p>
    </div>
  );
}

function getRating(score: number): string {
  if (score >= 80) return 'excellent';
  if (score >= 60) return 'good';
  if (score >= 40) return 'average';
  return 'poor';
}

'use client';

import { useTranslations } from 'next-intl';
import type { TitleScore } from '@/types/titleGenerator';

interface TitleScoreDisplayProps {
  score: TitleScore;
}

export function TitleScoreDisplay({ score }: TitleScoreDisplayProps) {
  const t = useTranslations('tools.titleGenerator');

  const getScoreColor = (value: number) => {
    if (value >= 80) return 'text-green-400';
    if (value >= 60) return 'text-cyan-400';
    if (value >= 40) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getScoreLabel = (value: number) => {
    if (value >= 80) return t('checker.score.excellent');
    if (value >= 60) return t('checker.score.good');
    if (value >= 40) return t('checker.score.average');
    return t('checker.score.needsWork');
  };

  const getProgressColor = (value: number, max: number) => {
    const percent = (value / max) * 100;
    if (percent >= 80) return 'bg-green-500';
    if (percent >= 60) return 'bg-cyan-500';
    if (percent >= 40) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="space-y-6">
      {/* Overall Score */}
      <div className="text-center p-6 bg-zinc-800/50 rounded-xl border border-zinc-700/50">
        <p className="text-zinc-400 text-sm mb-2">{t('checker.score.title')}</p>
        <div className="relative inline-flex items-center justify-center">
          <svg className="w-32 h-32">
            <circle
              cx="64"
              cy="64"
              r="56"
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              className="text-zinc-700"
            />
            <circle
              cx="64"
              cy="64"
              r="56"
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${(score.overall / 100) * 352} 352`}
              transform="rotate(-90 64 64)"
              className={getScoreColor(score.overall)}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-4xl font-bold ${getScoreColor(score.overall)}`}>
              {score.overall}
            </span>
            <span className="text-zinc-500 text-sm">{getScoreLabel(score.overall)}</span>
          </div>
        </div>
      </div>

      {/* Score Breakdown */}
      <div className="grid grid-cols-2 gap-4">
        {Object.entries(score.breakdown).map(([key, component]) => (
          <div key={key} className="bg-zinc-800/50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-zinc-400 text-sm">{t(`feedback.${component.label.key}`, component.label.params)}</span>
              <span className="text-white font-medium">
                {component.score}/{component.maxScore}
              </span>
            </div>
            <div className="h-2 bg-zinc-700 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${getProgressColor(
                  component.score,
                  component.maxScore
                )}`}
                style={{ width: `${(component.score / component.maxScore) * 100}%` }}
              />
            </div>
            <p className="text-zinc-500 text-xs mt-2">{t(`feedback.${component.feedback.key}`, component.feedback.params)}</p>
          </div>
        ))}
      </div>

      {/* Matching Patterns */}
      {score.matchingPatterns.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {score.matchingPatterns.map((pattern) => (
            <span
              key={pattern}
              className="px-2 py-1 bg-cyan-500/10 border border-cyan-500/30 rounded-full text-xs text-cyan-400"
            >
              {t(`feedback.${pattern}`)}
            </span>
          ))}
        </div>
      )}

      {/* Suggestions */}
      {score.suggestions.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-zinc-300">{t('checker.suggestions.title')}</h4>
          {score.suggestions.map((suggestion, index) => (
            <div
              key={index}
              className={`flex items-start gap-2 p-3 rounded-lg ${
                suggestion.type === 'success'
                  ? 'bg-green-500/10 border border-green-500/20'
                  : suggestion.type === 'warning'
                  ? 'bg-amber-500/10 border border-amber-500/20'
                  : 'bg-cyan-500/10 border border-cyan-500/20'
              }`}
            >
              {suggestion.type === 'success' ? (
                <svg className="w-5 h-5 text-green-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              ) : suggestion.type === 'warning' ? (
                <svg className="w-5 h-5 text-amber-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              ) : (
                <svg className="w-5 h-5 text-cyan-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              )}
              <p
                className={`text-sm ${
                  suggestion.type === 'success'
                    ? 'text-green-300'
                    : suggestion.type === 'warning'
                    ? 'text-amber-300'
                    : 'text-cyan-300'
                }`}
              >
                {t(`feedback.${suggestion.message.key}`, suggestion.message.params)}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

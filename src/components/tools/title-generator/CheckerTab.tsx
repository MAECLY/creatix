'use client';

import { useTranslations } from 'next-intl';
import type { ExtendedTitleAnalysis, TitleScore } from '@/types/titleGenerator';
import { TitleScoreDisplay } from './TitleScoreDisplay';

interface CheckerTabProps {
  analysis: ExtendedTitleAnalysis;
  draftTitle: string;
  titleScore: TitleScore | null;
  onTitleChange: (title: string) => void;
}

export function CheckerTab({
  analysis,
  draftTitle,
  titleScore,
  onTitleChange,
}: CheckerTabProps) {
  const t = useTranslations('tools.titleGenerator');

  const charCount = draftTitle.length;
  const { min, max } = analysis.optimalTitleLength;
  const isOptimal = charCount >= min && charCount <= max;
  const isTooShort = charCount < min && charCount > 0;
  const isTooLong = charCount > max;

  return (
    <div className="space-y-6">
      {/* Input */}
      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-2">
          {t('checker.inputLabel')}
        </label>
        <div className="relative">
          <input
            type="text"
            value={draftTitle}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder={t('checker.inputPlaceholder')}
            className="w-full px-4 py-4 bg-zinc-800 border border-zinc-700 rounded-lg text-white text-lg placeholder-zinc-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
            <span
              className={`text-sm font-medium ${
                isOptimal
                  ? 'text-green-400'
                  : isTooShort
                  ? 'text-amber-400'
                  : isTooLong
                  ? 'text-red-400'
                  : 'text-zinc-500'
              }`}
            >
              {charCount}
            </span>
            <span className="text-zinc-600">/</span>
            <span className="text-zinc-500 text-sm">
              {min}-{max}
            </span>
          </div>
        </div>
        <div className="mt-2 flex items-center gap-2">
          {charCount === 0 ? (
            <p className="text-zinc-500 text-sm">{t('checker.enterTitle')}</p>
          ) : isOptimal ? (
            <p className="text-green-400 text-sm flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              {t('checker.lengthOptimal')}
            </p>
          ) : isTooShort ? (
            <p className="text-amber-400 text-sm">{t('checker.lengthShort')}</p>
          ) : isTooLong ? (
            <p className="text-red-400 text-sm">{t('checker.lengthLong')}</p>
          ) : null}
        </div>
      </div>

      {/* Score Display */}
      {titleScore ? (
        <TitleScoreDisplay score={titleScore} />
      ) : (
        draftTitle.length > 0 && (
          <div className="text-center py-8 text-zinc-500">
            {t('checker.calculating')}
          </div>
        )
      )}

      {/* Empty State */}
      {!draftTitle && (
        <div className="text-center py-12 bg-zinc-800/30 rounded-xl border border-zinc-800 border-dashed">
          <svg
            className="w-12 h-12 mx-auto mb-4 text-zinc-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
            />
          </svg>
          <h3 className="text-lg font-medium text-zinc-400 mb-2">
            {t('checker.emptyTitle')}
          </h3>
          <p className="text-zinc-500 text-sm max-w-md mx-auto">
            {t('checker.emptyDescription')}
          </p>
        </div>
      )}

      {/* Tips */}
      <div className="bg-zinc-900/50 rounded-xl border border-zinc-800 p-6">
        <h4 className="text-sm font-medium text-zinc-300 mb-3">{t('checker.tips.title')}</h4>
        <ul className="space-y-2 text-sm text-zinc-400">
          <li className="flex items-start gap-2">
            <span className="text-cyan-400">•</span>
            {t('checker.tips.length', { min, max })}
          </li>
          <li className="flex items-start gap-2">
            <span className="text-cyan-400">•</span>
            {t('checker.tips.keywords')}
          </li>
          <li className="flex items-start gap-2">
            <span className="text-cyan-400">•</span>
            {t('checker.tips.frontload')}
          </li>
          {analysis.titlesWithNumbers.performanceMultiplier > 1 && (
            <li className="flex items-start gap-2">
              <span className="text-green-400">★</span>
              {t('checker.tips.numbersWork')}
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}

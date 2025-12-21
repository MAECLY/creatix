'use client';

import { useTranslations } from 'next-intl';
import type { ReadabilityScore } from '@/types/descriptionAnalyzer';

interface ReadabilityCardProps {
  readability: ReadabilityScore;
}

export function ReadabilityCard({ readability }: ReadabilityCardProps) {
  const t = useTranslations('tools.descriptionAnalyzer.readability');

  const getDifficultyColor = () => {
    switch (readability.difficulty) {
      case 'easy':
        return 'text-green-400 bg-green-500/10 border-green-500/30';
      case 'medium':
        return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30';
      case 'hard':
        return 'text-red-400 bg-red-500/10 border-red-500/30';
    }
  };

  return (
    <div className="p-4 bg-zinc-900/50 rounded-xl border border-zinc-800">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <svg className="w-5 h-5 text-cyan-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
        {t('title')}
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Flesch Score */}
        <div className="text-center p-3 bg-zinc-800/50 rounded-lg">
          <div className="text-2xl font-bold text-white mb-1">
            {readability.fleschKincaid}
          </div>
          <div className="text-xs text-zinc-500">{t('fleschScore')}</div>
        </div>

        {/* Grade Level */}
        <div className="text-center p-3 bg-zinc-800/50 rounded-lg">
          <div className={`inline-block px-2 py-1 rounded text-sm font-medium border ${getDifficultyColor()}`}>
            {readability.gradeLevel}
          </div>
          <div className="text-xs text-zinc-500 mt-1">{t('gradeLevel')}</div>
        </div>

        {/* Reading Time */}
        <div className="text-center p-3 bg-zinc-800/50 rounded-lg">
          <div className="text-2xl font-bold text-white mb-1">
            {readability.readingTime}
          </div>
          <div className="text-xs text-zinc-500">{t('readingTime')}</div>
        </div>

        {/* Average Words per Sentence */}
        <div className="text-center p-3 bg-zinc-800/50 rounded-lg">
          <div className="text-2xl font-bold text-white mb-1">
            {readability.avgWordsPerSentence}
          </div>
          <div className="text-xs text-zinc-500">{t('avgWords')}</div>
        </div>
      </div>
    </div>
  );
}

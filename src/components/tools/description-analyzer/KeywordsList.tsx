'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import type { ExtractedKeyword } from '@/types/descriptionAnalyzer';

interface KeywordsListProps {
  keywords: ExtractedKeyword[];
  onCopy: (keyword: string) => Promise<boolean>;
}

export function KeywordsList({ keywords, onCopy }: KeywordsListProps) {
  const t = useTranslations('tools.descriptionAnalyzer.keywords');
  const [copiedKeyword, setCopiedKeyword] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const handleCopy = async (keyword: string) => {
    const success = await onCopy(keyword);
    if (success) {
      setCopiedKeyword(keyword);
      setTimeout(() => setCopiedKeyword(null), 2000);
    }
  };

  const handleCopyAll = async () => {
    const allKeywords = keywords.map(k => k.word).join(', ');
    try {
      await navigator.clipboard.writeText(allKeywords);
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2000);
    } catch {
      // Handle error silently
    }
  };

  if (keywords.length === 0) {
    return null;
  }

  return (
    <div className="p-4 bg-zinc-900/50 rounded-xl border border-zinc-800">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <svg className="w-5 h-5 text-cyan-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
          </svg>
          {t('title')}
        </h3>
        <button
          onClick={handleCopyAll}
          className="px-3 py-1.5 text-sm bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg transition-colors flex items-center gap-1"
        >
          {copiedAll ? (
            <>
              <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              {t('copied')}
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              {t('copyAll')}
            </>
          )}
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {keywords.map((keyword) => (
          <button
            key={keyword.word}
            onClick={() => handleCopy(keyword.word)}
            className={`group px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
              copiedKeyword === keyword.word
                ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700 border border-zinc-700'
            }`}
          >
            <span className="flex items-center gap-1.5">
              {keyword.word}
              <span className="text-xs text-zinc-500">({keyword.count})</span>
              {copiedKeyword === keyword.word ? (
                <svg className="w-3.5 h-3.5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <svg className="w-3.5 h-3.5 text-zinc-600 opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              )}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

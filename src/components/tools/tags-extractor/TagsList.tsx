'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';

interface TagsListProps {
  tags: string[];
  onCopyTag: (tag: string) => Promise<boolean>;
  onCopyAll: () => Promise<boolean>;
  maxVisible?: number;
}

export function TagsList({
  tags,
  onCopyTag,
  onCopyAll,
  maxVisible = 20,
}: TagsListProps) {
  const t = useTranslations('tools.tagsExtractor');
  const [copiedTag, setCopiedTag] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const visibleTags = showAll ? tags : tags.slice(0, maxVisible);
  const hasMore = tags.length > maxVisible;

  const handleCopyTag = async (tag: string) => {
    const success = await onCopyTag(tag);
    if (success) {
      setCopiedTag(tag);
      setTimeout(() => setCopiedTag(null), 2000);
    }
  };

  const handleCopyAll = async () => {
    const success = await onCopyAll();
    if (success) {
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2000);
    }
  };

  if (tags.length === 0) {
    return (
      <div className="p-6 bg-zinc-800/50 rounded-xl border border-zinc-700/50 text-center">
        <p className="text-zinc-400">{t('noTags')}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Copy All Button */}
      <div className="flex justify-end">
        <button
          onClick={handleCopyAll}
          className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg text-sm text-zinc-300 hover:text-white transition-colors"
        >
          {copiedAll ? (
            <>
              <svg className="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              {t('copied')}
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              {t('copyAll')} ({tags.length})
            </>
          )}
        </button>
      </div>

      {/* Tags Grid */}
      <div className="flex flex-wrap gap-2">
        {visibleTags.map((tag, index) => (
          <button
            key={`${tag}-${index}`}
            onClick={() => handleCopyTag(tag)}
            className={`px-3 py-1.5 rounded-full text-sm transition-all ${
              copiedTag === tag
                ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                : 'bg-zinc-800 text-zinc-300 border border-zinc-700 hover:border-cyan-500/50 hover:text-cyan-400'
            }`}
            title={t('copySingle')}
          >
            {copiedTag === tag ? (
              <span className="flex items-center gap-1">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                {tag}
              </span>
            ) : (
              tag
            )}
          </button>
        ))}
      </div>

      {/* Show More/Less */}
      {hasMore && (
        <button
          onClick={() => setShowAll(!showAll)}
          className="text-cyan-400 hover:text-cyan-300 text-sm font-medium"
        >
          {showAll
            ? t('showLess')
            : t('showMore', { count: tags.length - maxVisible })}
        </button>
      )}
    </div>
  );
}

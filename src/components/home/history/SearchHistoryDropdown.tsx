'use client';

import Image from 'next/image';
import { SearchHistoryEntry } from '@/hooks/useSearchHistory';
import { useTranslations } from 'next-intl';
import { useLocaleFormat } from '@/hooks/useLocaleFormat';

interface SearchHistoryDropdownProps {
  history: SearchHistoryEntry[];
  onSelectChannel: (url: string) => void;
  onViewAll: () => void;
}

export default function SearchHistoryDropdown({
  history,
  onSelectChannel,
  onViewAll,
}: SearchHistoryDropdownProps) {
  const t = useTranslations('history');
  const { formatNumber } = useLocaleFormat();

  if (history.length === 0) {
    return null;
  }

  const recentHistory = history.slice(0, 5);

  return (
    <div className="max-w-2xl mx-auto mb-6">
      <div className="bg-zinc-800/70 backdrop-blur-sm rounded-xl border border-zinc-700/50 overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3 border-b border-zinc-700/50">
          <div className="flex items-center gap-2">
            <svg
              className="w-4 h-4 text-zinc-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span className="text-sm font-medium text-zinc-300">
              {t('recent')}
            </span>
          </div>
        </div>

        {/* History Items */}
        <div className="divide-y divide-zinc-700/30">
          {recentHistory.map((entry) => (
            <button
              key={entry.id}
              onClick={() => onSelectChannel(entry.search_url)}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-zinc-700/50 transition-colors text-left group"
            >
              {/* Channel Thumbnail */}
              {entry.channel_thumbnail_url ? (
                <Image
                  src={entry.channel_thumbnail_url}
                  alt={entry.channel_title}
                  width={40}
                  height={40}
                  className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-zinc-700 flex items-center justify-center flex-shrink-0">
                  <svg
                    className="w-5 h-5 text-zinc-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                </div>
              )}

              {/* Channel Info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-zinc-200 truncate group-hover:text-cyan-400 transition-colors">
                  {entry.channel_title}
                </p>
                <p className="text-xs text-zinc-500">
                  {entry.subscriber_count
                    ? t('subscribers', { count: formatNumber(entry.subscriber_count) })
                    : t('youtubeChannel')}
                </p>
              </div>

              {/* Bookmark indicator */}
              {entry.is_bookmarked && (
                <svg
                  className="w-4 h-4 text-cyan-400 flex-shrink-0"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                </svg>
              )}

              {/* Arrow */}
              <svg
                className="w-4 h-4 text-zinc-600 group-hover:text-cyan-400 flex-shrink-0 transition-colors"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          ))}
        </div>

        {/* View All Link */}
        {history.length > 0 && (
          <button
            onClick={onViewAll}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 border-t border-zinc-700/50 text-sm text-zinc-400 hover:text-cyan-400 hover:bg-zinc-700/30 transition-colors"
          >
            <span>{t('viewAll')}</span>
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 8l4 4m0 0l-4 4m4-4H3"
              />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}

'use client';

import { useMemo, useEffect } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { Bookmark, Clock, Plus, Check, LogIn, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSearchHistory, SearchHistoryEntry } from '@/hooks/useSearchHistory';
import { useLocaleFormat } from '@/hooks/useLocaleFormat';

interface CompareSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectChannel: (url: string) => void;
  onDeselectChannel: (url: string) => void;
  selectedUrls: string[];
  maxChannels: number;
  currentCount: number;
}

function normalizeUrl(url: string): string {
  return url.toLowerCase().replace(/\/$/, '').trim();
}

export default function CompareSidebar({
  isOpen,
  onClose,
  onSelectChannel,
  onDeselectChannel,
  selectedUrls,
  maxChannels,
  currentCount,
}: CompareSidebarProps) {
  const t = useTranslations('insights.compare.sidebar');
  const { history, isAuthenticated, fetchHistory } = useSearchHistory();

  // Fetch history when authenticated and sidebar opens
  useEffect(() => {
    if (isAuthenticated && isOpen) {
      fetchHistory();
    }
  }, [isAuthenticated, isOpen, fetchHistory]);

  const smartMixChannels = useMemo(() => {
    if (!history.length) return [];

    const bookmarked = history.filter((h) => h.is_bookmarked).slice(0, 3);
    const bookmarkedIds = new Set(bookmarked.map((b) => b.channel_id));

    const remainingSlots = Math.min(2, 5 - bookmarked.length);
    const recent = history
      .filter((h) => !bookmarkedIds.has(h.channel_id))
      .slice(0, remainingSlots);

    return [...bookmarked, ...recent];
  }, [history]);

  const isChannelSelected = (entry: SearchHistoryEntry): boolean => {
    const normalizedEntryUrl = normalizeUrl(entry.search_url);
    return selectedUrls.some((url) => normalizeUrl(url) === normalizedEntryUrl);
  };

  const canAddMore = currentCount < maxChannels;

  const bookmarkedChannels = smartMixChannels.filter((c) => c.is_bookmarked);
  const recentChannels = smartMixChannels.filter((c) => !c.is_bookmarked);

  const handleSelect = (url: string, isSelected: boolean) => {
    if (isSelected) {
      onDeselectChannel(url);
    } else {
      onSelectChannel(url);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-40"
          />

          {/* Sidebar Panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed right-0 top-0 h-screen w-80 bg-zinc-900 border-l border-zinc-700 z-50 overflow-y-auto"
          >
            {/* Header */}
            <div className="sticky top-0 bg-zinc-900 border-b border-zinc-800 p-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-zinc-100 flex items-center gap-2">
                <Clock className="w-5 h-5 text-cyan-400" />
                {t('title')}
              </h3>
              <button
                onClick={onClose}
                className="p-2 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4">
              {/* Not authenticated */}
              {!isAuthenticated && (
                <div className="text-center py-8 px-4">
                  <LogIn className="w-8 h-8 text-zinc-500 mx-auto mb-3" />
                  <p className="text-sm text-zinc-400 mb-4">{t('signIn')}</p>
                  <Link
                    href="/auth/login"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white text-sm font-medium rounded-lg transition-colors"
                  >
                    <LogIn className="w-4 h-4" />
                    {t('signInButton')}
                  </Link>
                </div>
              )}

              {/* No history */}
              {isAuthenticated && smartMixChannels.length === 0 && (
                <div className="text-center py-8 px-4">
                  <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center mx-auto mb-3">
                    <Clock className="w-6 h-6 text-zinc-500" />
                  </div>
                  <p className="text-sm text-zinc-400 mb-1">{t('noHistory')}</p>
                  <p className="text-xs text-zinc-500">{t('noHistorySubtitle')}</p>
                </div>
              )}

              {/* Bookmarked channels */}
              {isAuthenticated && bookmarkedChannels.length > 0 && (
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Bookmark className="w-4 h-4 text-cyan-400" />
                    <span className="text-sm font-medium text-zinc-300">
                      {t('bookmarked')}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {bookmarkedChannels.map((entry) => (
                      <ChannelItem
                        key={entry.id}
                        entry={entry}
                        isSelected={isChannelSelected(entry)}
                        canAdd={canAddMore}
                        onToggle={handleSelect}
                        t={t}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Recent channels */}
              {isAuthenticated && recentChannels.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Clock className="w-4 h-4 text-zinc-400" />
                    <span className="text-sm font-medium text-zinc-300">
                      {t('recent')}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {recentChannels.map((entry) => (
                      <ChannelItem
                        key={entry.id}
                        entry={entry}
                        isSelected={isChannelSelected(entry)}
                        canAdd={canAddMore}
                        onToggle={handleSelect}
                        t={t}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

interface ChannelItemProps {
  entry: SearchHistoryEntry;
  isSelected: boolean;
  canAdd: boolean;
  onToggle: (url: string, isSelected: boolean) => void;
  t: ReturnType<typeof useTranslations>;
}

function ChannelItem({ entry, isSelected, canAdd, onToggle, t }: ChannelItemProps) {
  const { formatNumber } = useLocaleFormat();
  const handleClick = () => {
    if (isSelected) {
      onToggle(entry.search_url, true);
    } else if (canAdd) {
      onToggle(entry.search_url, false);
    }
  };

  const isDisabled = !isSelected && !canAdd;

  return (
    <button
      onClick={handleClick}
      disabled={isDisabled}
      className={`w-full flex items-center gap-3 p-2 rounded-lg text-left transition-colors group ${
        isSelected
          ? 'bg-cyan-500/10 border border-cyan-500/30 hover:bg-red-500/10 hover:border-red-500/30 cursor-pointer'
          : canAdd
          ? 'hover:bg-zinc-700/50 cursor-pointer'
          : 'opacity-50 cursor-not-allowed'
      }`}
      title={isSelected ? t('clickToRemove') : canAdd ? t('clickToAdd') : undefined}
    >
      {entry.channel_thumbnail_url ? (
        <Image
          src={entry.channel_thumbnail_url}
          alt={entry.channel_title}
          width={32}
          height={32}
          className="w-8 h-8 rounded-full object-cover flex-shrink-0"
        />
      ) : (
        <div className="w-8 h-8 rounded-full bg-zinc-700 flex items-center justify-center flex-shrink-0">
          <span className="text-xs text-zinc-400">
            {entry.channel_title.charAt(0).toUpperCase()}
          </span>
        </div>
      )}

      <div className="flex-1 min-w-0">
        <p
          className={`text-sm font-medium truncate transition-colors ${
            isSelected
              ? 'text-cyan-400'
              : 'text-zinc-200 group-hover:text-cyan-400'
          }`}
        >
          {entry.channel_title}
        </p>
        <p className="text-xs text-zinc-500">
          {entry.subscriber_count
            ? t('subs', { count: formatNumber(entry.subscriber_count) })
            : t('youtubeChannel')}
        </p>
      </div>

      {isSelected ? (
        <div className="relative flex-shrink-0">
          <Check className="w-4 h-4 text-cyan-400 group-hover:hidden" />
          <X className="w-4 h-4 text-red-400 hidden group-hover:block" />
        </div>
      ) : canAdd ? (
        <Plus className="w-4 h-4 text-zinc-500 group-hover:text-cyan-400 flex-shrink-0 transition-colors" />
      ) : null}
    </button>
  );
}

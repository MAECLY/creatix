'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useLocaleFormat } from '@/hooks/useLocaleFormat';

interface ChannelBannerProps {
  channel: {
    id: string;
    title: string;
    thumbnailUrl?: string;
    subscriberCount: number;
    videoCount: number;
    viewCount: number;
  };
  isAuthenticated: boolean;
  isBookmarked: boolean;
  onToggleBookmark: () => Promise<boolean>;
}

export default function ChannelBanner({
  channel,
  isAuthenticated,
  isBookmarked,
  onToggleBookmark,
}: ChannelBannerProps) {
  const tStats = useTranslations('stats');
  const tBookmark = useTranslations('bookmark');
  const { formatNumber } = useLocaleFormat();
  const [bookmarked, setBookmarked] = useState(isBookmarked);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    setBookmarked(isBookmarked);
  }, [isBookmarked]);

  const handleBookmarkClick = async () => {
    if (!isAuthenticated) return;

    setAnimating(true);
    const success = await onToggleBookmark();

    if (success) {
      setBookmarked(!bookmarked);
    }

    setTimeout(() => setAnimating(false), 300);
  };

  return (
    <div className="flex items-center justify-between gap-4 mb-8 p-6 bg-zinc-800/50 rounded-2xl border border-zinc-700/50">
      <div className="flex items-center gap-4">
        {channel.thumbnailUrl && (
          <Image
            src={channel.thumbnailUrl}
            alt={channel.title}
            width={80}
            height={80}
            className="w-20 h-20 rounded-full"
            unoptimized
          />
        )}
        <div>
          <h2 className="text-2xl font-bold text-zinc-100">{channel.title}</h2>
          <p className="text-zinc-400" data-testid="channel-summary">
            {tStats('channelSummary', {
              subscribers: formatNumber(channel.subscriberCount),
              videos: formatNumber(channel.videoCount),
              views: formatNumber(channel.viewCount),
            })}
          </p>
        </div>
      </div>

      {isAuthenticated && (
        <button
          onClick={handleBookmarkClick}
          className={`group relative flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-300 ${
            bookmarked
              ? 'bg-cyan-500/20 border border-cyan-500/50 text-cyan-400'
              : 'bg-zinc-700/50 border border-zinc-600/50 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200 hover:border-zinc-500'
          }`}
        >
          <svg
            className={`w-5 h-5 transition-all duration-300 ${
              animating ? 'scale-125' : 'scale-100'
            } ${bookmarked ? 'fill-cyan-400' : 'fill-none'}`}
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
            />
          </svg>
          <span className="text-sm font-medium hidden sm:inline">
            {bookmarked ? tBookmark('saved') : tBookmark('save')}
          </span>

          {/* Pulse animation on bookmark */}
          {animating && bookmarked && (
            <span className="absolute inset-0 rounded-xl bg-cyan-400/20 animate-ping" />
          )}
        </button>
      )}
    </div>
  );
}

'use client';

import { useTranslations } from 'next-intl';
import { YouTubeVideo, formatDuration } from '@/lib/youtube';
import { format } from 'date-fns';
import { useLocaleFormat } from '@/hooks/useLocaleFormat';

interface TopVideosProps {
  videos: YouTubeVideo[];
  title: string;
  sortBy: 'viewCount' | 'durationSeconds';
  limit?: number;
}

export default function TopVideos({ videos, title, sortBy, limit = 10 }: TopVideosProps) {
  const t = useTranslations('topVideos');
  const { formatNumber, dateLocale } = useLocaleFormat();
  const sortedVideos = [...videos]
    .sort((a, b) => b[sortBy] - a[sortBy])
    .slice(0, limit);

  return (
    <div className="bg-zinc-800/50 rounded-2xl border border-zinc-700/50 overflow-hidden">
      <div className="p-4 border-b border-zinc-700/50">
        <h3 className="text-lg font-semibold text-zinc-200">{title}</h3>
      </div>
      <div className="divide-y divide-zinc-700/30">
        {sortedVideos.map((video, index) => (
          <a
            key={video.id}
            href={`https://youtube.com/watch?v=${video.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-4 p-4 hover:bg-zinc-700/30 transition-colors"
          >
            <span className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 text-white font-bold text-sm">
              {index + 1}
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-zinc-200 truncate">{video.title}</p>
              <p className="text-xs text-zinc-500 mt-1">
                {format(new Date(video.publishedAt), 'dd MMM yyyy', { locale: dateLocale })}
              </p>
            </div>
            <div className="flex-shrink-0 text-right">
              <p className="text-sm font-medium text-cyan-400">
                {sortBy === 'viewCount'
                  ? formatNumber(video.viewCount)
                  : formatDuration(video.durationSeconds)}
              </p>
              <p className="text-xs text-zinc-500">
                {sortBy === 'viewCount' ? t('viewsLabel') : t('durationLabel')}
              </p>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}

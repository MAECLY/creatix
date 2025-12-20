'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import type { VideoPromotionScore } from '@/types/ads-analyzer';

interface VideoScoreCardProps {
  video: VideoPromotionScore;
  rank: number;
}

export default function VideoScoreCard({ video, rank }: VideoScoreCardProps) {
  const t = useTranslations('tools.adsAnalyzer.selector');
  const tc = useTranslations('toolConnections');
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);

  const handleViewThumbnail = () => {
    router.push(`/tools/thumbnail-previewer?v=${video.video.id}`);
  };

  const handleExtractTags = () => {
    router.push(`/tools/tags-extractor?v=${video.video.id}&mode=single`);
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'excellent':
        return 'text-green-400 bg-green-500/10 border-green-500/30';
      case 'good':
        return 'text-blue-400 bg-blue-500/10 border-blue-500/30';
      case 'moderate':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
      default:
        return 'text-red-400 bg-red-500/10 border-red-500/30';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 75) return 'text-green-400';
    if (score >= 55) return 'text-blue-400';
    if (score >= 35) return 'text-amber-400';
    return 'text-red-400';
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-zinc-800/50 rounded-lg border border-zinc-700 overflow-hidden">
      <div className="p-4">
        <div className="flex gap-4">
          {/* Rank */}
          <div className="flex-shrink-0 w-8 h-8 bg-zinc-700 rounded-full flex items-center justify-center text-sm font-bold text-zinc-300">
            {rank}
          </div>

          {/* Thumbnail */}
          <div className="flex-shrink-0 w-32 h-20 bg-zinc-700 rounded overflow-hidden relative">
            {video.video.thumbnailUrl ? (
              <Image
                src={video.video.thumbnailUrl}
                alt={video.video.title}
                fill
                className="object-cover"
                unoptimized
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <svg className="w-8 h-8 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </div>
            )}
            <span className="absolute bottom-1 right-1 px-1 py-0.5 bg-black/80 rounded text-xs text-white">
              {formatDuration(video.video.durationSeconds)}
            </span>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <h4 className="text-white font-medium line-clamp-2 mb-2">{video.video.title}</h4>
            <div className="flex flex-wrap gap-2 text-sm text-zinc-400">
              <span>{video.video.viewCount.toLocaleString()} {t('views')}</span>
              <span>·</span>
              <span>{video.video.likeCount.toLocaleString()} {t('likes')}</span>
            </div>
          </div>

          {/* Score */}
          <div className="flex-shrink-0 text-center">
            <div className={`text-3xl font-bold ${getScoreColor(video.overallScore)}`}>
              {video.overallScore}
            </div>
            <span className={`inline-block mt-1 px-2 py-0.5 rounded text-xs font-medium capitalize ${getTierColor(video.promotionTier)}`}>
              {t(`tiers.${video.promotionTier}`)}
            </span>
          </div>
        </div>

        {/* Expand Button */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="mt-3 flex items-center gap-1 text-sm text-zinc-400 hover:text-white transition-colors"
        >
          {expanded ? t('showLess') : t('showMore')}
          <svg
            className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {/* Expanded Details */}
      {expanded && (
        <div className="px-4 pb-4 space-y-4 border-t border-zinc-700 pt-4">
          {/* Score Breakdown */}
          <div>
            <h5 className="text-sm font-medium text-zinc-300 mb-3">{t('scoreBreakdown')}</h5>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {Object.entries(video.scores).map(([key, value]) => (
                <div key={key} className="flex items-center gap-2">
                  <div className="flex-1">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-zinc-400 capitalize">{t(`scores.${key}`)}</span>
                      <span className={getScoreColor(value)}>{value}</span>
                    </div>
                    <div className="h-1.5 bg-zinc-700 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          value >= 75 ? 'bg-green-500' :
                          value >= 55 ? 'bg-blue-500' :
                          value >= 35 ? 'bg-amber-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${value}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recommendations */}
          {video.recommendationReasons.length > 0 && (
            <div>
              <h5 className="text-sm font-medium text-green-400 mb-2">{t('recommendations')}</h5>
              <ul className="space-y-1">
                {video.recommendationReasons.map((reasonKey, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm text-zinc-300">
                    <svg className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    {t(`reasonKeys.${reasonKey}`)}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Warnings */}
          {video.warnings.length > 0 && (
            <div>
              <h5 className="text-sm font-medium text-amber-400 mb-2">{t('warnings')}</h5>
              <ul className="space-y-1">
                {video.warnings.map((warningKey, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm text-zinc-300">
                    <svg className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    {t(`warningKeys.${warningKey}`)}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Tool Connection Buttons */}
          <div className="flex flex-wrap gap-2 pt-2">
            <button
              onClick={handleViewThumbnail}
              className="flex items-center gap-2 px-3 py-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 rounded-lg text-sm text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {tc('viewThumbnail')}
            </button>
            <button
              onClick={handleExtractTags}
              className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 rounded-lg text-sm text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
              {tc('extractTags')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

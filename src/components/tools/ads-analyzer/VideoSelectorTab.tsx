'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import type { VideoSelectorResult } from '@/types/ads-analyzer';
import VideoScoreCard from './VideoScoreCard';
import TierLockedButton from '@/components/shared/premium/TierLockedButton';

interface VideoSelectorTabProps {
  result: VideoSelectorResult | null;
  loading: boolean;
  onAnalyze: (channelUrl: string) => Promise<void>;
  onReset: () => void;
}

const VIDEOS_PER_PAGE = 6;

function getVisiblePages(currentPage: number, totalPages: number): (number | 'ellipsis')[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages: (number | 'ellipsis')[] = [];

  // Always show first page
  pages.push(1);

  // Calculate window around current page
  const windowStart = Math.max(2, currentPage - 1);
  const windowEnd = Math.min(totalPages - 1, currentPage + 1);

  // Add ellipsis after first page if needed
  if (windowStart > 2) {
    pages.push('ellipsis');
  }

  // Add pages in the window
  for (let i = windowStart; i <= windowEnd; i++) {
    pages.push(i);
  }

  // Add ellipsis before last page if needed
  if (windowEnd < totalPages - 1) {
    pages.push('ellipsis');
  }

  // Always show last page
  pages.push(totalPages);

  return pages;
}

export default function VideoSelectorTab({
  result,
  loading,
  onAnalyze,
  onReset,
}: VideoSelectorTabProps) {
  const t = useTranslations('tools.adsAnalyzer.selector');
  const tc = useTranslations('toolConnections');
  const router = useRouter();
  const [channelUrl, setChannelUrl] = useState('');
  const [filter, setFilter] = useState<'all' | 'excellent' | 'good'>('all');
  const [currentPage, setCurrentPage] = useState(1);

  const handleAnalyzeTags = () => {
    if (result?.channelTitle) {
      router.push(`/tools/tags-extractor?channel=${encodeURIComponent(result.channelTitle)}`);
    }
  };

  const handleViewPatterns = () => {
    if (result?.channelTitle) {
      router.push(`/tools/title-generator?channel=${encodeURIComponent(result.channelTitle)}`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (channelUrl.trim()) {
      onAnalyze(channelUrl.trim());
    }
  };

  const filteredVideos = result?.rankedVideos.filter((video) => {
    if (filter === 'all') return true;
    if (filter === 'excellent') return video.promotionTier === 'excellent';
    if (filter === 'good') return video.promotionTier === 'excellent' || video.promotionTier === 'good';
    return true;
  }) || [];

  // Pagination
  const totalPages = Math.ceil(filteredVideos.length / VIDEOS_PER_PAGE);
  const paginatedVideos = filteredVideos.slice(
    (currentPage - 1) * VIDEOS_PER_PAGE,
    currentPage * VIDEOS_PER_PAGE
  );

  // Reset page when filter changes
  const handleFilterChange = (newFilter: 'all' | 'excellent' | 'good') => {
    setFilter(newFilter);
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Input Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">
            {t('channelUrl')}
          </label>
          <div className="flex gap-3">
            <input
              type="text"
              value={channelUrl}
              onChange={(e) => setChannelUrl(e.target.value)}
              placeholder={t('placeholder')}
              className="flex-1 px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500 transition-colors"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !channelUrl.trim()}
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 disabled:from-zinc-600 disabled:to-zinc-600 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-all shadow-lg shadow-purple-600/20"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  {t('analyzing')}
                </span>
              ) : (
                t('analyze')
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Results */}
      {result && (
        <div className="space-y-6">
          {/* Channel Info */}
          <div className="p-4 bg-zinc-800/50 rounded-lg border border-zinc-700">
            <div className="flex items-center gap-4">
              {result.channelThumbnail && (
                <Image
                  src={result.channelThumbnail}
                  alt={result.channelTitle}
                  width={48}
                  height={48}
                  className="w-12 h-12 rounded-full"
                  unoptimized
                />
              )}
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-white">{result.channelTitle}</h3>
                <p className="text-sm text-zinc-400">
                  {result.totalVideosAnalyzed} {t('videosAnalyzed')}
                </p>
              </div>
              <button
                onClick={onReset}
                className="text-zinc-400 hover:text-white transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Tool Connection Buttons */}
            <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-zinc-700/50">
              <button
                onClick={handleAnalyzeTags}
                className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 rounded-lg text-sm text-emerald-400 hover:text-emerald-300 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
                {tc('analyzeTags')}
              </button>
              <button
                onClick={handleViewPatterns}
                className="flex items-center gap-2 px-3 py-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 rounded-lg text-sm text-cyan-400 hover:text-cyan-300 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                {tc('viewPatterns')}
              </button>
              <TierLockedButton
                requiredTier="vip"
                featureName={tc('calculateEarnings')}
                featureDescription={tc('calculateEarningsDesc')}
                href={`/tools/revenue-calculator?channel=${encodeURIComponent(result.channelTitle)}`}
                variant="secondary"
                className="text-sm"
              >
                {tc('calculateEarnings')}
              </TierLockedButton>
            </div>
          </div>

          {/* Insights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-zinc-800/50 rounded-lg border border-zinc-700">
              <p className="text-sm text-zinc-400 mb-1">{t('insights.bestFormat')}</p>
              <p className="text-lg font-semibold text-white capitalize">{result.insights.bestFormat}</p>
            </div>
            <div className="p-4 bg-zinc-800/50 rounded-lg border border-zinc-700">
              <p className="text-sm text-zinc-400 mb-1">{t('insights.avgEngagement')}</p>
              <p className="text-lg font-semibold text-white">{result.insights.avgEngagementRate.toFixed(2)}%</p>
            </div>
            <div className="p-4 bg-zinc-800/50 rounded-lg border border-zinc-700">
              <p className="text-sm text-zinc-400 mb-1">{t('insights.topTopics')}</p>
              <div className="flex flex-wrap gap-1">
                {result.insights.topicsWithHighEngagement.length > 0 ? (
                  result.insights.topicsWithHighEngagement.map((topic) => (
                    <span key={topic} className="px-2 py-0.5 bg-purple-500/20 rounded text-xs text-purple-400">
                      {topic}
                    </span>
                  ))
                ) : (
                  <span className="text-zinc-500 text-sm">{t('insights.noTopics')}</span>
                )}
              </div>
            </div>
          </div>

          {/* Filter */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-zinc-400">{t('filter')}:</span>
            <div className="flex gap-2">
              {(['all', 'excellent', 'good'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => handleFilterChange(f)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                    filter === f
                      ? 'bg-purple-600 text-white'
                      : 'bg-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  {t(`filters.${f}`)}
                </button>
              ))}
            </div>
            <span className="ml-auto text-sm text-zinc-500">
              {filteredVideos.length} {t('videos')}
            </span>
          </div>

          {/* Video List */}
          <div className="space-y-4">
            {paginatedVideos.map((video, index) => (
              <VideoScoreCard key={video.video.id} video={video} rank={(currentPage - 1) * VIDEOS_PER_PAGE + index + 1} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-lg bg-zinc-800 text-zinc-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <div className="flex items-center gap-1">
                {getVisiblePages(currentPage, totalPages).map((page, idx) =>
                  page === 'ellipsis' ? (
                    <span
                      key={`ellipsis-${idx}`}
                      className="w-8 h-8 flex items-center justify-center text-zinc-500"
                    >
                      ...
                    </span>
                  ) : (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                        currentPage === page
                          ? 'bg-purple-600 text-white'
                          : 'bg-zinc-800 text-zinc-400 hover:text-white'
                      }`}
                    >
                      {page}
                    </button>
                  )
                )}
              </div>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg bg-zinc-800 text-zinc-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          )}

          {filteredVideos.length === 0 && (
            <div className="text-center py-8">
              <p className="text-zinc-400">{t('noResults')}</p>
            </div>
          )}
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 bg-zinc-800 rounded-full flex items-center justify-center">
            <svg className="animate-spin w-8 h-8 text-purple-500" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          </div>
          <p className="text-zinc-400">{t('loadingMessage')}</p>
        </div>
      )}

      {/* Empty State */}
      {!result && !loading && (
        <div className="text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 bg-zinc-800 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-white mb-2">{t('empty.title')}</h3>
          <p className="text-zinc-400 max-w-md mx-auto">{t('empty.description')}</p>
        </div>
      )}
    </div>
  );
}

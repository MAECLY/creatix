'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import type { AdsDetectorResult } from '@/types/ads-analyzer';
import AdsIndicatorCard from './AdsIndicatorCard';
import TierLockedButton from '@/components/shared/premium/TierLockedButton';

interface AdsDetectorTabProps {
  result: AdsDetectorResult | null;
  loading: boolean;
  onDetect: (channelUrl: string) => Promise<void>;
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

export default function AdsDetectorTab({
  result,
  loading,
  onDetect,
  onReset,
}: AdsDetectorTabProps) {
  const t = useTranslations('tools.adsAnalyzer.detector');
  const tc = useTranslations('toolConnections');
  const router = useRouter();
  const [channelUrl, setChannelUrl] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Pagination
  const flaggedVideos = result?.flaggedVideos || [];
  const totalPages = Math.ceil(flaggedVideos.length / VIDEOS_PER_PAGE);
  const paginatedVideos = flaggedVideos.slice(
    (currentPage - 1) * VIDEOS_PER_PAGE,
    currentPage * VIDEOS_PER_PAGE
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (channelUrl.trim()) {
      onDetect(channelUrl.trim());
    }
  };

  const getAssessmentColor = (assessment: string) => {
    switch (assessment) {
      case 'likely_organic':
        return 'text-green-400 bg-green-500/10 border-green-500/30';
      case 'mixed_signals':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
      case 'likely_promoted':
        return 'text-red-400 bg-red-500/10 border-red-500/30';
      default:
        return 'text-zinc-400 bg-zinc-500/10 border-zinc-500/30';
    }
  };

  return (
    <div className="space-y-6">
      {/* Disclaimer */}
      <div className="p-4 bg-amber-500/10 rounded-lg border border-amber-500/30">
        <div className="flex items-start gap-3">
          <svg className="w-5 h-5 text-amber-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <p className="text-sm text-amber-200">{t('disclaimer')}</p>
        </div>
      </div>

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
                  {t('detecting')}
                </span>
              ) : (
                t('detect')
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Results */}
      {result && (
        <div className="space-y-6">
          {/* Channel Info */}
          <div className="flex items-center gap-4 p-4 bg-zinc-800/50 rounded-lg border border-zinc-700">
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
            <div>
              <h3 className="text-lg font-semibold text-white">{result.channelTitle}</h3>
              <p className="text-sm text-zinc-400">
                {result.subscriberCount.toLocaleString()} {t('subscribers')} · {result.totalVideosAnalyzed} {t('videosAnalyzed')}
              </p>
            </div>
            <button
              onClick={onReset}
              className="ml-auto text-zinc-400 hover:text-white transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Tool Connections */}
          <div className="flex flex-wrap gap-2 p-4 bg-zinc-800/30 rounded-lg border border-zinc-700/50">
            <button
              onClick={() => router.push(`/tools/tags-extractor?channel=${encodeURIComponent(result.channelTitle)}`)}
              className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 rounded-lg text-sm text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
              {tc('analyzeTags')}
            </button>
            <button
              onClick={() => router.push(`/tools/title-generator?channel=${encodeURIComponent(result.channelTitle)}`)}
              className="flex items-center gap-2 px-3 py-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 rounded-lg text-sm text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              {tc('viewPatterns')}
            </button>
            <TierLockedButton
              requiredTier="vip"
              featureName={tc('estimateRevenue')}
              featureDescription={tc('estimateRevenueDesc')}
              href={`/tools/revenue-calculator?channel=${encodeURIComponent(result.channelTitle)}`}
              variant="secondary"
              className="text-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {tc('estimateRevenue')}
            </TierLockedButton>
          </div>

          {/* Overall Assessment */}
          <div className={`p-6 rounded-lg border ${getAssessmentColor(result.overallAssessment)}`}>
            <div className="flex items-center gap-3 mb-3">
              <h3 className="text-lg font-semibold">{t('assessment.title')}</h3>
              <span className="px-3 py-1 rounded-full text-sm font-medium bg-current/20 capitalize">
                {t(`assessment.${result.overallAssessment}`)}
              </span>
            </div>
            <p className="text-sm opacity-90">{result.summary}</p>
          </div>

          {/* Channel Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 bg-zinc-800/50 rounded-lg border border-zinc-700">
              <p className="text-sm text-zinc-400 mb-1">{t('metrics.avgEngagement')}</p>
              <p className="text-lg font-semibold text-white">
                {(result.channelMetrics.avgEngagementRate * 100).toFixed(2)}%
              </p>
            </div>
            <div className="p-4 bg-zinc-800/50 rounded-lg border border-zinc-700">
              <p className="text-sm text-zinc-400 mb-1">{t('metrics.avgLikeRatio')}</p>
              <p className="text-lg font-semibold text-white">
                {(result.channelMetrics.avgLikeToViewRatio * 100).toFixed(2)}%
              </p>
            </div>
            <div className="p-4 bg-zinc-800/50 rounded-lg border border-zinc-700">
              <p className="text-sm text-zinc-400 mb-1">{t('metrics.avgCommentRatio')}</p>
              <p className="text-lg font-semibold text-white">
                {(result.channelMetrics.avgCommentToViewRatio * 100).toFixed(3)}%
              </p>
            </div>
            <div className="p-4 bg-zinc-800/50 rounded-lg border border-zinc-700">
              <p className="text-sm text-zinc-400 mb-1">{t('metrics.avgViews')}</p>
              <p className="text-lg font-semibold text-white">
                {Math.round(result.channelMetrics.avgViewsPerVideo).toLocaleString()}
              </p>
            </div>
          </div>

          {/* Flagged Videos */}
          {flaggedVideos.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">
                {t('flaggedVideos')} ({flaggedVideos.length})
              </h3>
              {paginatedVideos.map((detection) => (
                <AdsIndicatorCard key={detection.video.id} detection={detection} />
              ))}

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
            </div>
          )}

          {flaggedVideos.length === 0 && (
            <div className="text-center py-8 bg-green-500/10 rounded-lg border border-green-500/30">
              <svg className="w-12 h-12 mx-auto mb-3 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-green-400 font-medium">{t('noFlaggedVideos')}</p>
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
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-white mb-2">{t('empty.title')}</h3>
          <p className="text-zinc-400 max-w-md mx-auto">{t('empty.description')}</p>
        </div>
      )}
    </div>
  );
}

'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { useTrendingThumbnails } from '@/hooks/useTrendingThumbnails';
import {
  VIDEO_CATEGORIES,
  REGIONS,
  formatDuration,
  formatViewCount,
  formatTimeAgo,
} from '@/types/trending';
import type { PremiumTier } from '@/lib/kofi';
import TierLockedButton from '@/components/shared/premium/TierLockedButton';
import ExportMenu from '@/components/shared/ExportMenu';
import { exportTrendingThumbnailsCSV } from '@/lib/export-csv';
import { exportTrendingThumbnailsTxt } from '@/lib/export-txt';
import { exportTrendingThumbnailsPdf } from '@/lib/export-pdf';
import { exportTrendingThumbnailsXlsx } from '@/lib/export-xlsx';

interface TrendingThumbnailsContentProps {
  hasAccess: boolean;
  tier: PremiumTier;
}

export default function TrendingThumbnailsContent({
  hasAccess,
  tier,
}: TrendingThumbnailsContentProps) {
  const t = useTranslations('tools.trendingThumbnails');
  const tExport = useTranslations('premium.export');
  const tCat = useTranslations('tools.trendingThumbnails.categories');
  const tReg = useTranslations('tools.trendingThumbnails.regions');
  const tAbout = useTranslations('toolsAbout');
  const tc = useTranslations('toolConnections');
  const router = useRouter();
  const locale = useLocale() as 'es' | 'en';
  const pdfTier = tier === 'vip' ? 'vip' : 'pro';

  const { videos, loading, error, filters, setFilters, fetchTrending } =
    useTrendingThumbnails();

  useEffect(() => {
    if (hasAccess) {
      fetchTrending();
    }
  }, [hasAccess, fetchTrending]);

  // Premium gate
  if (!hasAccess) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="text-center py-16">
          <div className="w-20 h-20 mx-auto mb-6 bg-zinc-800 rounded-full flex items-center justify-center">
            <svg className="w-10 h-10 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-white mb-4">
            {t('premiumRequired.title')}
          </h2>
          <p className="text-zinc-400 mb-8 max-w-md mx-auto">
            {t('premiumRequired.description')}
          </p>
          <Link
            href="/support"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-medium rounded-lg transition-all"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
            {t('premiumRequired.cta')}
          </Link>
        </div>
      </div>
    );
  }

  const handleAnalyze = (videoId: string) => {
    // Navigate to thumbnail previewer with the video URL
    router.push(`/tools/thumbnail-previewer?v=${videoId}`);
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-3xl md:text-4xl font-bold text-white">
            {t('title')}
          </h1>
          <span className="px-2 py-1 bg-gradient-to-r from-cyan-600/20 to-blue-600/20 border border-cyan-500/30 rounded text-xs font-medium text-cyan-400">
            {t('supporterBadge')}
          </span>
        </div>
        <p className="text-zinc-400">{t('description')}</p>
        <Link
          href="/tools/trending-thumbnails/about"
          className="inline-flex items-center gap-1 mt-2 text-sm text-zinc-500 hover:text-cyan-400 transition-colors"
        >
          {tAbout('learnMore')}
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-8 p-4 bg-zinc-900 rounded-xl border border-zinc-800">
        {/* Category Filter */}
        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm text-zinc-400 mb-2">{t('category')}</label>
          <select
            value={filters.category}
            onChange={(e) => {
              setFilters({ ...filters, category: e.target.value });
            }}
            className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-zinc-200 focus:outline-none focus:border-cyan-500"
          >
            {VIDEO_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {tCat(cat.nameKey)}
              </option>
            ))}
          </select>
        </div>

        {/* Region Filter */}
        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm text-zinc-400 mb-2">{t('region')}</label>
          <select
            value={filters.region}
            onChange={(e) => {
              setFilters({ ...filters, region: e.target.value });
            }}
            className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-zinc-200 focus:outline-none focus:border-cyan-500"
          >
            {REGIONS.map((region) => (
              <option key={region.code} value={region.code}>
                {tReg(region.nameKey)}
              </option>
            ))}
          </select>
        </div>

        {/* Search Button */}
        <div className="flex items-end">
          <button
            onClick={fetchTrending}
            disabled={loading}
            className="px-6 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:from-zinc-600 disabled:to-zinc-600 text-white font-medium rounded-lg transition-all flex items-center gap-2"
          >
            {loading ? (
              <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            )}
            {t('search')}
          </button>
        </div>

        {/* Export Menu */}
        {videos.length > 0 && (
          <div className="flex items-end">
            <ExportMenu
              options={[
                {
                  id: 'csv-thumbnails',
                  label: tExport('thumbnails'),
                  format: 'csv',
                  action: () => exportTrendingThumbnailsCSV(videos, filters.region, filters.category),
                },
                {
                  id: 'txt-report',
                  label: tExport('fullReport'),
                  format: 'txt',
                  action: () => exportTrendingThumbnailsTxt(videos, filters.region, filters.category),
                },
                {
                  id: 'pdf-thumbnails',
                  label: tExport('pdfReport'),
                  format: 'pdf',
                  action: () => exportTrendingThumbnailsPdf(videos, { tier: pdfTier, locale, region: filters.region, category: filters.category }),
                },
                {
                  id: 'xlsx-thumbnails',
                  label: tExport('excelReport'),
                  format: 'xlsx',
                  action: () => exportTrendingThumbnailsXlsx(videos, { locale, region: filters.region, category: filters.category }),
                },
              ]}
            />
          </div>
        )}
      </div>

      {/* Error State */}
      {error && (
        <div className="text-center py-12 text-red-400">
          <p>{t('errors.fetchError')}</p>
          <button
            onClick={fetchTrending}
            className="mt-4 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg transition-colors"
          >
            {t('retry')}
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading && videos.length === 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="bg-zinc-800 aspect-video rounded-lg mb-2" />
              <div className="h-4 bg-zinc-800 rounded w-3/4 mb-2" />
              <div className="h-3 bg-zinc-800 rounded w-1/2" />
            </div>
          ))}
        </div>
      )}

      {/* Video Grid */}
      {!loading && videos.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {videos.map((video) => (
            <div
              key={video.videoId}
              className="group relative bg-zinc-900 rounded-lg overflow-hidden border border-zinc-800 hover:border-cyan-500/50 transition-all"
            >
              {/* Thumbnail */}
              <div className="relative aspect-video">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={video.thumbnailUrl}
                  alt={video.title}
                  className="w-full h-full object-cover"
                />
                {/* Duration Badge */}
                <div className="absolute bottom-2 right-2 px-1.5 py-0.5 bg-black/80 text-white text-xs rounded">
                  {formatDuration(video.duration)}
                </div>
                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => handleAnalyze(video.videoId)}
                      className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-medium rounded-lg transition-colors"
                    >
                      {t('analyze')}
                    </button>
                    <div className="flex flex-wrap gap-2 justify-center">
                      <TierLockedButton
                        requiredTier="pro"
                        featureName={tc('extractTags')}
                        featureDescription={tc('extractTagsDesc')}
                        href={`/tools/tags-extractor?v=${video.videoId}&mode=single`}
                        variant="secondary"
                        className="text-xs px-2 py-1"
                      >
                        {tc('extractTags')}
                      </TierLockedButton>
                      <TierLockedButton
                        requiredTier="pro"
                        featureName={tc('checkPromotion')}
                        featureDescription={tc('checkPromotionDesc')}
                        href={`/tools/ads-analyzer?v=${video.videoId}&tab=detector`}
                        variant="secondary"
                        className="text-xs px-2 py-1"
                      >
                        {tc('checkPromotion')}
                      </TierLockedButton>
                      <TierLockedButton
                        requiredTier="supporter"
                        featureName={tc('viewPatterns')}
                        featureDescription={tc('viewPatternsDesc')}
                        href={`/tools/title-generator?channel=${encodeURIComponent(video.channelName)}`}
                        variant="secondary"
                        className="text-xs px-2 py-1"
                      >
                        {tc('viewPatterns')}
                      </TierLockedButton>
                      <TierLockedButton
                        requiredTier="vip"
                        featureName={tc('estimateRevenue')}
                        featureDescription={tc('estimateRevenueDesc')}
                        href={`/tools/revenue-calculator?channel=${encodeURIComponent(video.channelName)}`}
                        variant="secondary"
                        className="text-xs px-2 py-1"
                      >
                        {tc('estimateRevenue')}
                      </TierLockedButton>
                      <TierLockedButton
                        requiredTier="pro"
                        featureName={tc('analyzeComments')}
                        featureDescription={tc('analyzeCommentsDesc')}
                        href={`/tools/comments-analyzer?v=${video.videoId}&mode=video`}
                        variant="secondary"
                        className="text-xs px-2 py-1"
                      >
                        {tc('analyzeComments')}
                      </TierLockedButton>
                    </div>
                  </div>
                </div>
              </div>

              {/* Video Info */}
              <div className="p-3">
                <h3 className="text-sm font-medium text-zinc-200 line-clamp-2 mb-1">
                  {video.title}
                </h3>
                <p className="text-xs text-zinc-500">
                  {video.channelName}
                </p>
                <p className="text-xs text-zinc-500 mt-1">
                  {formatViewCount(video.viewCount)} {t('views')} • {formatTimeAgo(video.publishedAt)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && videos.length === 0 && (
        <div className="text-center py-16 text-zinc-500">
          <svg
            className="w-16 h-16 mx-auto mb-4 opacity-50"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
            />
          </svg>
          <p>{t('noResults')}</p>
        </div>
      )}
    </div>
  );
}

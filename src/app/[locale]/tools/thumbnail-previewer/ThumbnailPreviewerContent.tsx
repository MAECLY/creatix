'use client';

import { useCallback, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useThumbnailPreviewer } from '@/hooks/useThumbnailPreviewer';
import {
  ThumbnailInput,
  DownloadOptions,
  SearchResultMockup,
  ColorPaletteAnalyzer,
  CroppingPreview,
  ThumbnailAnalyzer,
} from '@/components/tools/thumbnail-previewer';
import type { PremiumTier } from '@/lib/kofi';
import TierLockedButton from '@/components/shared/premium/TierLockedButton';

interface ThumbnailPreviewerContentProps {
  hasAccess: boolean;
  tier: PremiumTier;
}

type Tab = 'mockup' | 'download' | 'colors' | 'cropping' | 'analyzer';

const TABS: { id: Tab; labelKey: string; icon: React.ReactNode }[] = [
  {
    id: 'mockup',
    labelKey: 'mockupTab',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    id: 'download',
    labelKey: 'downloadTab',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
      </svg>
    ),
  },
  {
    id: 'colors',
    labelKey: 'colorsTab',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
      </svg>
    ),
  },
  {
    id: 'cropping',
    labelKey: 'croppingTab',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    id: 'analyzer',
    labelKey: 'analyzerTab',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
];

export default function ThumbnailPreviewerContent({
  hasAccess,
  tier: _tier,
}: ThumbnailPreviewerContentProps) {
  const t = useTranslations('tools.thumbnailPreviewer');
  const tAbout = useTranslations('toolsAbout');
  const tc = useTranslations('toolConnections');
  const searchParams = useSearchParams();
  const videoIdParam = searchParams.get('v');

  const {
    thumbnail,
    loading,
    error,
    activeTab,
    comparisons,
    loadFromUrl,
    loadFromFile,
    setActiveTab,
    reset,
    addComparison,
    removeComparison,
    getCurrentThumbnailUrl,
  } = useThumbnailPreviewer();

  // Auto-load thumbnail from URL parameter
  useEffect(() => {
    if (videoIdParam && !thumbnail && !loading && hasAccess) {
      const youtubeUrl = `https://www.youtube.com/watch?v=${videoIdParam}`;
      loadFromUrl(youtubeUrl);
    }
  }, [videoIdParam, thumbnail, loading, loadFromUrl, hasAccess]);

  const currentUrl = getCurrentThumbnailUrl();

  const handleTabChange = useCallback((tab: Tab) => {
    setActiveTab(tab);
  }, [setActiveTab]);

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
            Premium Feature
          </h2>
          <p className="text-zinc-400 mb-8 max-w-md mx-auto">
            The Thumbnail Previewer is available for Supporter tier and above.
            Support the project to unlock this tool!
          </p>
          <Link
            href="/support"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-medium rounded-lg transition-all"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
            Support on Ko-fi
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-3xl md:text-4xl font-bold text-white">
            {t('title')}
          </h1>
          <span className="px-2 py-1 bg-gradient-to-r from-cyan-600/20 to-blue-600/20 border border-cyan-500/30 rounded text-xs font-medium text-cyan-400">
            {t('badge')}
          </span>
        </div>
        <p className="text-zinc-400">{t('description')}</p>
        <Link
          href="/tools/thumbnail-previewer/about"
          className="inline-flex items-center gap-1 mt-2 text-sm text-zinc-500 hover:text-cyan-400 transition-colors"
        >
          {tAbout('learnMore')}
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </Link>
      </div>

      {/* Input Section */}
      <div className="mb-8 p-6 bg-zinc-900 rounded-xl border border-zinc-800">
        <ThumbnailInput
          onUrlSubmit={loadFromUrl}
          onFileUpload={loadFromFile}
          loading={loading}
          error={error}
        />
      </div>

      {/* Results Section */}
      {thumbnail && currentUrl && (
        <div className="space-y-6">
          {/* Current Thumbnail Preview */}
          <div className="p-4 bg-zinc-900 rounded-xl border border-zinc-800">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="relative w-40 aspect-video rounded-lg overflow-hidden flex-shrink-0">
                <Image
                  src={currentUrl}
                  alt="Current thumbnail"
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
              <div className="flex-1">
                <p className="text-sm text-zinc-400">
                  {thumbnail.videoId ? `Video ID: ${thumbnail.videoId}` : 'Custom Image'}
                </p>
                <p className="text-xs text-zinc-500 mt-1">
                  Available resolutions: {thumbnail.availableResolutions.join(', ')}
                </p>

                {/* Tool Connection Buttons - only show when we have a video ID */}
                {thumbnail.videoId && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    <TierLockedButton
                      requiredTier="pro"
                      featureName={tc('extractTags')}
                      featureDescription={tc('extractTagsDesc')}
                      href={`/tools/tags-extractor?v=${thumbnail.videoId}&mode=single`}
                      variant="secondary"
                      className="text-xs"
                    >
                      {tc('extractTags')}
                    </TierLockedButton>
                    <TierLockedButton
                      requiredTier="pro"
                      featureName={tc('checkPromotion')}
                      featureDescription={tc('checkPromotionDesc')}
                      href={`/tools/ads-analyzer?v=${thumbnail.videoId}&tab=detector`}
                      variant="secondary"
                      className="text-xs"
                    >
                      {tc('checkPromotion')}
                    </TierLockedButton>
                  </div>
                )}
              </div>
              <button
                onClick={reset}
                className="p-2 text-zinc-500 hover:text-red-400 transition-colors"
                title="Clear"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 border-b border-zinc-800 pb-2">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-t-lg font-medium text-sm transition-all ${
                  activeTab === tab.id
                    ? 'bg-zinc-800 text-cyan-400 border-b-2 border-cyan-500'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
                }`}
              >
                {tab.icon}
                {t(tab.labelKey)}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="p-6 bg-zinc-900 rounded-xl border border-zinc-800">
            {activeTab === 'mockup' && (
              <SearchResultMockup
                thumbnailUrl={currentUrl}
                comparisons={comparisons}
                onAddComparison={addComparison}
                onRemoveComparison={removeComparison}
              />
            )}

            {activeTab === 'download' && (
              <DownloadOptions
                videoId={thumbnail.videoId}
                customImage={thumbnail.customImage}
                availableResolutions={thumbnail.availableResolutions}
              />
            )}

            {activeTab === 'colors' && (
              <ColorPaletteAnalyzer thumbnailUrl={currentUrl} />
            )}

            {activeTab === 'cropping' && (
              <CroppingPreview thumbnailUrl={currentUrl} />
            )}

            {activeTab === 'analyzer' && (
              <ThumbnailAnalyzer thumbnailUrl={currentUrl} />
            )}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!thumbnail && !loading && (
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
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <p>Enter a YouTube video URL or upload an image to get started.</p>
        </div>
      )}
    </div>
  );
}

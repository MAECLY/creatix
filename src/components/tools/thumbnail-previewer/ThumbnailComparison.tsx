'use client';

import { useState, useCallback } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import type { ThumbnailComparison as ThumbnailComparisonType } from '@/types/thumbnail';
import { extractVideoId, getThumbnailUrls, getAvailableResolutions } from '@/lib/thumbnail';

interface ThumbnailComparisonProps {
  mainThumbnail: {
    url: string;
    label?: string;
  };
  comparisons: ThumbnailComparisonType[];
  onAddComparison: (thumbnail: ThumbnailComparisonType['thumbnail'], label?: string) => void;
  onRemoveComparison: (id: string) => void;
}

export default function ThumbnailComparison({
  mainThumbnail,
  comparisons,
  onAddComparison,
  onRemoveComparison,
}: ThumbnailComparisonProps) {
  const t = useTranslations('tools.thumbnailPreviewer.comparison');
  const [addUrl, setAddUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAddThumbnail = useCallback(async () => {
    if (!addUrl.trim() || loading) return;

    setLoading(true);
    setError(null);

    try {
      const videoId = extractVideoId(addUrl.trim());
      if (!videoId) {
        throw new Error('Invalid URL');
      }

      const urls = getThumbnailUrls(videoId);
      const availableResolutions = await getAvailableResolutions(videoId);

      if (availableResolutions.length === 0) {
        throw new Error('Could not load thumbnail');
      }

      onAddComparison(
        {
          videoId,
          urls,
          availableResolutions,
        },
        `Video ${comparisons.length + 2}`
      );

      setAddUrl('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error loading thumbnail');
    } finally {
      setLoading(false);
    }
  }, [addUrl, loading, comparisons.length, onAddComparison]);

  const allThumbnails = [
    { id: 'main', url: mainThumbnail.url, label: mainThumbnail.label || 'Main' },
    ...comparisons.map((c) => ({
      id: c.id,
      url: c.thumbnail.customImage || c.thumbnail.urls.hqdefault,
      label: c.label || 'Comparison',
    })),
  ];

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-zinc-200">{t('title')}</h3>

      {/* Comparison Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {allThumbnails.map((thumb, index) => (
          <div
            key={thumb.id}
            className="relative bg-zinc-800 rounded-lg overflow-hidden border border-zinc-700"
          >
            {/* Thumbnail */}
            <div className="relative aspect-video">
              <Image
                src={thumb.url}
                alt={thumb.label}
                fill
                className="object-cover"
                unoptimized
              />
            </div>

            {/* Label */}
            <div className="p-3 flex items-center justify-between">
              <span className="text-sm font-medium text-zinc-300">
                {thumb.label}
              </span>
              {index > 0 && (
                <button
                  onClick={() => onRemoveComparison(thumb.id)}
                  className="p-1 text-zinc-500 hover:text-red-400 transition-colors"
                  title={t('removeThumbnail')}
                >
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
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              )}
            </div>

            {/* Number badge */}
            <div className="absolute top-2 left-2 w-6 h-6 bg-cyan-600 rounded-full flex items-center justify-center text-xs font-bold text-white">
              {index + 1}
            </div>
          </div>
        ))}
      </div>

      {/* Add More Thumbnails */}
      {comparisons.length < 5 && (
        <div className="p-4 bg-zinc-800/50 rounded-lg border border-zinc-700 border-dashed">
          <p className="text-sm text-zinc-400 mb-3">{t('addThumbnail')}</p>
          <div className="flex gap-2">
            <input
              type="text"
              value={addUrl}
              onChange={(e) => setAddUrl(e.target.value)}
              placeholder="https://youtube.com/watch?v=..."
              className="flex-1 px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-lg text-white text-sm placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              disabled={loading}
            />
            <button
              onClick={handleAddThumbnail}
              disabled={loading || !addUrl.trim()}
              className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:bg-zinc-600 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
            >
              {loading ? (
                <svg
                  className="animate-spin h-4 w-4"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
              ) : (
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
                    d="M12 4v16m8-8H4"
                  />
                </svg>
              )}
            </button>
          </div>
          {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
        </div>
      )}

      {/* Side by Side View */}
      {allThumbnails.length >= 2 && (
        <div className="mt-8">
          <h4 className="text-md font-medium text-zinc-300 mb-4">
            {t('sideBySidePreview')}
          </h4>
          <div className="flex gap-4 overflow-x-auto pb-4">
            {allThumbnails.map((thumb) => (
              <div
                key={thumb.id}
                className="flex-shrink-0 w-80"
              >
                <div className="relative aspect-video rounded-lg overflow-hidden">
                  <Image
                    src={thumb.url}
                    alt={thumb.label}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
                <p className="text-center text-sm text-zinc-400 mt-2">
                  {thumb.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

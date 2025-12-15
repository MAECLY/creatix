'use client';

import { useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import type { ThumbnailResolutionKey } from '@/types/thumbnail';
import {
  THUMBNAIL_RESOLUTIONS,
  downloadThumbnail,
  downloadAllThumbnails,
} from '@/lib/thumbnail';

interface DownloadOptionsProps {
  videoId?: string;
  customImage?: string;
  availableResolutions: ThumbnailResolutionKey[];
}

export default function DownloadOptions({
  videoId,
  customImage,
  availableResolutions,
}: DownloadOptionsProps) {
  const t = useTranslations('tools.thumbnailPreviewer');
  const [downloading, setDownloading] = useState<string | null>(null);

  const handleDownload = useCallback(
    async (resolution: ThumbnailResolutionKey) => {
      if (downloading) return;

      setDownloading(resolution);
      try {
        if (customImage) {
          // For custom images, create a download link from the data URL
          const link = document.createElement('a');
          link.href = customImage;
          link.download = `custom_thumbnail_${resolution}.jpg`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        } else if (videoId) {
          const url = `https://img.youtube.com/vi/${videoId}/${resolution}.jpg`;
          await downloadThumbnail(url, `${videoId}_${resolution}.jpg`);
        }
      } catch (error) {
        console.error('Download failed:', error);
      } finally {
        setDownloading(null);
      }
    },
    [videoId, customImage, downloading]
  );

  const handleDownloadAll = useCallback(async () => {
    if (downloading || !videoId) return;

    setDownloading('all');
    try {
      await downloadAllThumbnails(videoId, availableResolutions);
    } catch (error) {
      console.error('Download all failed:', error);
    } finally {
      setDownloading(null);
    }
  }, [videoId, availableResolutions, downloading]);

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-zinc-200">{t('download')}</h3>

      {/* Resolution Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {THUMBNAIL_RESOLUTIONS.map((resolution) => {
          const isAvailable = availableResolutions.includes(resolution.key);
          const isDownloading = downloading === resolution.key;

          return (
            <button
              key={resolution.key}
              onClick={() => handleDownload(resolution.key)}
              disabled={!isAvailable || !!downloading}
              className={`p-4 rounded-lg border transition-all flex items-center justify-between ${
                isAvailable
                  ? 'bg-zinc-800 border-zinc-700 hover:border-cyan-500 hover:bg-zinc-700'
                  : 'bg-zinc-900 border-zinc-800 cursor-not-allowed opacity-50'
              }`}
            >
              <div className="text-left">
                <p className="font-medium text-zinc-200">{resolution.label}</p>
                <p className="text-sm text-zinc-500">
                  {resolution.width} × {resolution.height} px
                </p>
              </div>

              {isDownloading ? (
                <svg
                  className="animate-spin h-5 w-5 text-cyan-500"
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
              ) : isAvailable ? (
                <svg
                  className="w-5 h-5 text-cyan-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
              ) : (
                <svg
                  className="w-5 h-5 text-zinc-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
                  />
                </svg>
              )}
            </button>
          );
        })}
      </div>

      {/* Download All Button */}
      {videoId && availableResolutions.length > 1 && (
        <button
          onClick={handleDownloadAll}
          disabled={!!downloading}
          className="w-full py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:from-zinc-600 disabled:to-zinc-600 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-all duration-200 flex items-center justify-center gap-2"
        >
          {downloading === 'all' ? (
            <>
              <svg
                className="animate-spin h-5 w-5"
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
              Downloading...
            </>
          ) : (
            <>
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                />
              </svg>
              {t('downloadAll')} ({availableResolutions.length})
            </>
          )}
        </button>
      )}

      {/* Info about unavailable resolutions */}
      {availableResolutions.length < THUMBNAIL_RESOLUTIONS.length && (
        <p className="text-sm text-zinc-500 text-center">
          Some resolutions are not available for this video.
        </p>
      )}
    </div>
  );
}

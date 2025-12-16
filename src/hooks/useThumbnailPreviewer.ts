'use client';

import { useState, useCallback } from 'react';
import type {
  ThumbnailData,
  ThumbnailResolutionKey,
  ThumbnailComparison,
} from '@/types/thumbnail';
import {
  extractVideoId,
  getThumbnailUrls,
  getAvailableResolutions,
  validateImageFile,
  readFileAsDataUrl,
} from '@/lib/thumbnail';

type PreviewTab = 'mockup' | 'download' | 'colors' | 'cropping' | 'analyzer';

interface UseThumbnailPreviewerReturn {
  // State
  thumbnail: ThumbnailData | null;
  loading: boolean;
  error: string | null;
  selectedResolution: ThumbnailResolutionKey;
  activeTab: PreviewTab;
  comparisons: ThumbnailComparison[];

  // Actions
  loadFromUrl: (url: string) => Promise<void>;
  loadFromFile: (file: File) => Promise<void>;
  setSelectedResolution: (resolution: ThumbnailResolutionKey) => void;
  setActiveTab: (tab: PreviewTab) => void;
  reset: () => void;

  // Comparison actions
  addComparison: (thumbnail: ThumbnailData, label?: string) => void;
  removeComparison: (id: string) => void;
  clearComparisons: () => void;

  // Helpers
  getCurrentThumbnailUrl: () => string | null;
}

export function useThumbnailPreviewer(): UseThumbnailPreviewerReturn {
  const [thumbnail, setThumbnail] = useState<ThumbnailData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedResolution, setSelectedResolution] =
    useState<ThumbnailResolutionKey>('hqdefault');
  const [activeTab, setActiveTab] = useState<PreviewTab>('mockup');
  const [comparisons, setComparisons] = useState<ThumbnailComparison[]>([]);

  const loadFromUrl = useCallback(async (url: string) => {
    setLoading(true);
    setError(null);

    try {
      const videoId = extractVideoId(url);
      if (!videoId) {
        throw new Error('invalidUrl');
      }

      const urls = getThumbnailUrls(videoId);

      // Check which resolutions are available
      const availableResolutions = await getAvailableResolutions(videoId);

      if (availableResolutions.length === 0) {
        throw new Error('loadError');
      }

      setThumbnail({
        videoId,
        urls,
        availableResolutions,
      });

      // Select best available resolution
      const preferredOrder: ThumbnailResolutionKey[] = [
        'maxresdefault',
        'sddefault',
        'hqdefault',
        'mqdefault',
        'default',
      ];
      for (const res of preferredOrder) {
        if (availableResolutions.includes(res)) {
          setSelectedResolution(res);
          break;
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'loadError';
      setError(message);
      setThumbnail(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadFromFile = useCallback(async (file: File) => {
    setLoading(true);
    setError(null);

    try {
      const validation = validateImageFile(file);
      if (!validation.valid) {
        throw new Error(validation.error);
      }

      const dataUrl = await readFileAsDataUrl(file);

      setThumbnail({
        customImage: dataUrl,
        urls: {
          default: dataUrl,
          mqdefault: dataUrl,
          hqdefault: dataUrl,
          sddefault: dataUrl,
          maxresdefault: dataUrl,
        },
        availableResolutions: ['maxresdefault'], // Custom images treated as max res
      });

      setSelectedResolution('maxresdefault');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'uploadError';
      setError(message);
      setThumbnail(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setThumbnail(null);
    setError(null);
    setSelectedResolution('hqdefault');
    setActiveTab('mockup');
  }, []);

  const getCurrentThumbnailUrl = useCallback(() => {
    if (!thumbnail) return null;
    if (thumbnail.customImage) return thumbnail.customImage;
    return thumbnail.urls[selectedResolution];
  }, [thumbnail, selectedResolution]);

  // Comparison functions
  const addComparison = useCallback(
    (thumbnailData: ThumbnailData, label?: string) => {
      const id = `comparison-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      setComparisons((prev) => [
        ...prev,
        { id, thumbnail: thumbnailData, label },
      ]);
    },
    []
  );

  const removeComparison = useCallback((id: string) => {
    setComparisons((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const clearComparisons = useCallback(() => {
    setComparisons([]);
  }, []);

  return {
    // State
    thumbnail,
    loading,
    error,
    selectedResolution,
    activeTab,
    comparisons,

    // Actions
    loadFromUrl,
    loadFromFile,
    setSelectedResolution,
    setActiveTab,
    reset,

    // Comparison actions
    addComparison,
    removeComparison,
    clearComparisons,

    // Helpers
    getCurrentThumbnailUrl,
  };
}

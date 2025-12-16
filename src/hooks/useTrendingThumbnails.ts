'use client';

import { useState, useCallback } from 'react';
import type { TrendingVideo, TrendingFilters } from '@/types/trending';

interface UseTrendingThumbnailsReturn {
  videos: TrendingVideo[];
  loading: boolean;
  error: string | null;
  filters: TrendingFilters;
  setFilters: (filters: TrendingFilters) => void;
  fetchTrending: () => Promise<void>;
}

export function useTrendingThumbnails(): UseTrendingThumbnailsReturn {
  const [videos, setVideos] = useState<TrendingVideo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<TrendingFilters>({
    category: '0',
    region: 'US',
  });

  const fetchTrending = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        category: filters.category,
        region: filters.region,
        maxResults: '24',
      });

      const response = await fetch(`/api/youtube/trending?${params.toString()}`);

      if (!response.ok) {
        throw new Error('fetchError');
      }

      const data = await response.json();
      setVideos(data.videos);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'fetchError';
      setError(message);
      setVideos([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  return {
    videos,
    loading,
    error,
    filters,
    setFilters,
    fetchTrending,
  };
}

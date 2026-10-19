'use client';

import { useState, useCallback } from 'react';
import type {
  DescriptionAnalyzerMode,
  SingleDescriptionResult,
  ChannelDescriptionAnalysis,
  VideoForDescriptionAnalysis,
} from '@/types/descriptionAnalyzer';
import { generateChannelAnalysis } from '@/lib/descriptionAnalyzer';

interface UseDescriptionAnalyzerReturn {
  // State
  mode: DescriptionAnalyzerMode;
  loading: boolean;
  error: string | null;
  url: string;
  singleResult: SingleDescriptionResult | null;
  channelResult: ChannelDescriptionAnalysis | null;

  // Actions
  setMode: (mode: DescriptionAnalyzerMode) => void;
  setUrl: (url: string) => void;
  fetchSingleDescription: (url: string) => Promise<void>;
  fetchChannelAnalysis: (url: string) => Promise<void>;
  reset: () => void;

  // Clipboard
  copyDescription: (description: string) => Promise<boolean>;
}

export function useDescriptionAnalyzer(): UseDescriptionAnalyzerReturn {
  const [mode, setMode] = useState<DescriptionAnalyzerMode>('single');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [url, setUrl] = useState('');
  const [singleResult, setSingleResult] = useState<SingleDescriptionResult | null>(null);
  const [channelResult, setChannelResult] = useState<ChannelDescriptionAnalysis | null>(null);

  // Fetch description from a single video
  const fetchSingleDescription = useCallback(async (videoUrl: string) => {
    setLoading(true);
    setError(null);
    setSingleResult(null);

    try {
      const response = await fetch('/api/youtube/video-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: videoUrl }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || data.error || 'Failed to analyze description');
      }

      setSingleResult(data.data);
      setUrl(videoUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch channel analysis (uses existing /api/youtube endpoint via SSE)
  const fetchChannelAnalysis = useCallback(async (channelUrl: string) => {
    setLoading(true);
    setError(null);
    setChannelResult(null);

    try {
      const response = await fetch('/api/youtube', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: channelUrl }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to analyze channel');
      }

      // Handle SSE response
      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('No response body');
      }

      const decoder = new TextDecoder();
      let buffer = '';
      let channelTitle = '';
      let channelThumbnail = '';
      let videos: VideoForDescriptionAnalysis[] = [];

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));

              if (data.type === 'error') {
                throw new Error(data.message || 'Error analyzing channel');
              }

              if (data.type === 'complete' && data.data) {
                // Get channel info from analytics data
                channelTitle = data.data.channel?.title || '';
                channelThumbnail = data.data.channel?.thumbnailUrl || '';

                // Get videos with description data
                videos = (data.data.videos || []).map((v: {
                  id: string;
                  title: string;
                  description: string;
                  viewCount: number;
                  likeCount: number;
                  commentCount: number;
                  publishedAt: string;
                  thumbnailUrl: string;
                }) => ({
                  videoId: v.id,
                  title: v.title,
                  description: v.description || '',
                  viewCount: v.viewCount || 0,
                  likeCount: v.likeCount || 0,
                  commentCount: v.commentCount || 0,
                  publishedAt: v.publishedAt || '',
                  thumbnailUrl: v.thumbnailUrl || '',
                }));
              }
            } catch (parseError) {
              // Skip invalid JSON chunks
              console.error('Error parsing SSE data:', parseError);
            }
          }
        }
      }

      // Generate description analysis from videos
      const analysis = generateChannelAnalysis(
        videos,
        channelTitle,
        channelThumbnail
      );
      setChannelResult(analysis);
      setUrl(channelUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, []);

  // Reset state
  const reset = useCallback(() => {
    setSingleResult(null);
    setChannelResult(null);
    setError(null);
    setUrl('');
  }, []);

  // Copy description to clipboard
  const copyDescription = useCallback(async (description: string): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(description);
      return true;
    } catch {
      return false;
    }
  }, []);

  return {
    // State
    mode,
    loading,
    error,
    url,
    singleResult,
    channelResult,

    // Actions
    setMode,
    setUrl,
    fetchSingleDescription,
    fetchChannelAnalysis,
    reset,

    // Clipboard
    copyDescription,
  };
}

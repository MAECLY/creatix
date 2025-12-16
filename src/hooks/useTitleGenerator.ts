'use client';

import { useState, useCallback, useMemo } from 'react';
import type {
  TitleGeneratorState,
  TitleGeneratorTab,
  ExtendedTitleAnalysis,
  TitleTemplate,
  TitleScore,
} from '@/types/titleGenerator';
import {
  generateExtendedTitleAnalysis,
  generateTemplates,
  scoreTitle,
} from '@/lib/titleGenerator';

interface UseTitleGeneratorReturn {
  // State
  loading: boolean;
  error: string | null;
  analysis: ExtendedTitleAnalysis | null;
  templates: TitleTemplate[];
  activeTab: TitleGeneratorTab;
  draftTitle: string;
  titleScore: TitleScore | null;

  // Actions
  analyzeChannel: (url: string) => Promise<void>;
  setActiveTab: (tab: TitleGeneratorTab) => void;
  setDraftTitle: (title: string) => void;
  checkTitle: (title: string) => void;
  reset: () => void;
}

export function useTitleGenerator(): UseTitleGeneratorReturn {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<ExtendedTitleAnalysis | null>(null);
  const [templates, setTemplates] = useState<TitleTemplate[]>([]);
  const [activeTab, setActiveTab] = useState<TitleGeneratorTab>('patterns');
  const [draftTitle, setDraftTitle] = useState('');
  const [titleScore, setTitleScore] = useState<TitleScore | null>(null);

  // Analyze channel from URL
  const analyzeChannel = useCallback(async (url: string) => {
    setLoading(true);
    setError(null);
    setAnalysis(null);
    setTemplates([]);

    try {
      const response = await fetch('/api/youtube', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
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
      let videos: Array<{
        title: string;
        videoId?: string;
        viewCount: number;
        publishedAt?: string;
        thumbnailUrl?: string;
      }> = [];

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

                // Get videos from analytics data
                videos = (data.data.videos || []).map(
                  (v: {
                    title: string;
                    id?: string;
                    viewCount: number;
                    publishedAt?: string;
                    thumbnailUrl?: string;
                  }) => ({
                    title: v.title,
                    videoId: v.id,
                    viewCount: v.viewCount,
                    publishedAt: v.publishedAt,
                    thumbnailUrl: v.thumbnailUrl,
                  })
                );
              }
            } catch (parseError) {
              // Skip invalid JSON chunks
              console.error('Error parsing SSE data:', parseError);
            }
          }
        }
      }

      // Generate analysis
      const titleAnalysis = generateExtendedTitleAnalysis(
        videos,
        channelTitle,
        channelThumbnail
      );
      setAnalysis(titleAnalysis);

      // Generate templates
      const generatedTemplates = generateTemplates(videos);
      setTemplates(generatedTemplates);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, []);

  // Check/score a draft title
  const checkTitle = useCallback(
    (title: string) => {
      setDraftTitle(title);
      if (analysis && title.trim()) {
        const score = scoreTitle(title, analysis);
        setTitleScore(score);
      } else {
        setTitleScore(null);
      }
    },
    [analysis]
  );

  // Reset state
  const reset = useCallback(() => {
    setAnalysis(null);
    setTemplates([]);
    setError(null);
    setDraftTitle('');
    setTitleScore(null);
    setActiveTab('patterns');
  }, []);

  return {
    // State
    loading,
    error,
    analysis,
    templates,
    activeTab,
    draftTitle,
    titleScore,

    // Actions
    analyzeChannel,
    setActiveTab,
    setDraftTitle,
    checkTitle,
    reset,
  };
}

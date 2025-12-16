'use client';

import { useState, useCallback } from 'react';
import type {
  TagsExtractorMode,
  TagsExtractorState,
  SingleVideoTagsResult,
  ExtendedTagAnalysis,
  TagFrequency,
  TagEffectiveness,
  TagsExportFormat,
} from '@/types/tags';

interface UseTagsExtractorReturn {
  // State
  mode: TagsExtractorMode;
  loading: boolean;
  error: string | null;
  url: string;
  singleVideoResult: SingleVideoTagsResult | null;
  channelAnalysisResult: ExtendedTagAnalysis | null;

  // Actions
  setMode: (mode: TagsExtractorMode) => void;
  setUrl: (url: string) => void;
  fetchSingleVideoTags: (url: string) => Promise<void>;
  fetchChannelAnalysis: (url: string) => Promise<void>;
  reset: () => void;

  // Export
  exportTags: (format: TagsExportFormat) => void;
  copyAllTags: () => Promise<boolean>;
  copySingleTag: (tag: string) => Promise<boolean>;
}

export function useTagsExtractor(): UseTagsExtractorReturn {
  const [mode, setMode] = useState<TagsExtractorMode>('single');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [url, setUrl] = useState('');
  const [singleVideoResult, setSingleVideoResult] =
    useState<SingleVideoTagsResult | null>(null);
  const [channelAnalysisResult, setChannelAnalysisResult] =
    useState<ExtendedTagAnalysis | null>(null);

  // Fetch tags from a single video
  const fetchSingleVideoTags = useCallback(async (videoUrl: string) => {
    setLoading(true);
    setError(null);
    setSingleVideoResult(null);

    try {
      const response = await fetch('/api/youtube/video-tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: videoUrl }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch video tags');
      }

      setSingleVideoResult(data.data);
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
    setChannelAnalysisResult(null);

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
      let videos: Array<{
        tags?: string[];
        viewCount: number;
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
                // Get videos
                videos = data.data.videos || [];
              }
            } catch (parseError) {
              // Skip invalid JSON chunks
              console.error('Error parsing SSE data:', parseError);
            }
          }
        }
      }

      // Generate tag analysis from videos
      const analysis = generateExtendedTagAnalysis(
        videos,
        channelTitle,
        channelThumbnail
      );
      setChannelAnalysisResult(analysis);
      setUrl(channelUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, []);

  // Reset state
  const reset = useCallback(() => {
    setSingleVideoResult(null);
    setChannelAnalysisResult(null);
    setError(null);
    setUrl('');
  }, []);

  // Export tags to CSV or TXT
  const exportTags = useCallback(
    (format: TagsExportFormat) => {
      let content = '';
      let filename = '';

      if (mode === 'single' && singleVideoResult) {
        const tags = singleVideoResult.tags;
        filename = `tags-${singleVideoResult.videoId}`;

        if (format === 'csv') {
          content = 'Tag\n' + tags.map((t) => `"${t.replace(/"/g, '""')}"`).join('\n');
          filename += '.csv';
        } else {
          content = tags.join('\n');
          filename += '.txt';
        }
      } else if (mode === 'channel' && channelAnalysisResult) {
        const { topTags, tagEffectiveness } = channelAnalysisResult;
        filename = `channel-tags-analysis`;

        if (format === 'csv') {
          content =
            'Tag,Usage Count,Average Views,Views Per Use\n' +
            topTags
              .map((t) => {
                const effectiveness = tagEffectiveness.find(
                  (e) => e.tag === t.tag
                );
                return `"${t.tag.replace(/"/g, '""')}",${t.count},${t.avgViews},${effectiveness?.viewsPerUse || 'N/A'}`;
              })
              .join('\n');
          filename += '.csv';
        } else {
          content = topTags.map((t) => t.tag).join('\n');
          filename += '.txt';
        }
      }

      if (content) {
        const blob = new Blob([content], {
          type: format === 'csv' ? 'text/csv;charset=utf-8;' : 'text/plain;charset=utf-8;',
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }
    },
    [mode, singleVideoResult, channelAnalysisResult]
  );

  // Copy all tags to clipboard
  const copyAllTags = useCallback(async (): Promise<boolean> => {
    try {
      let tags: string[] = [];

      if (mode === 'single' && singleVideoResult) {
        tags = singleVideoResult.tags;
      } else if (mode === 'channel' && channelAnalysisResult) {
        tags = channelAnalysisResult.topTags.map((t) => t.tag);
      }

      if (tags.length > 0) {
        await navigator.clipboard.writeText(tags.join(', '));
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, [mode, singleVideoResult, channelAnalysisResult]);

  // Copy single tag to clipboard
  const copySingleTag = useCallback(async (tag: string): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(tag);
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
    singleVideoResult,
    channelAnalysisResult,

    // Actions
    setMode,
    setUrl,
    fetchSingleVideoTags,
    fetchChannelAnalysis,
    reset,

    // Export
    exportTags,
    copyAllTags,
    copySingleTag,
  };
}

// Helper function to generate extended tag analysis
function generateExtendedTagAnalysis(
  videos: Array<{ tags?: string[]; viewCount: number }>,
  channelTitle: string,
  channelThumbnail: string
): ExtendedTagAnalysis {
  if (videos.length === 0) {
    return {
      totalUniqueTags: 0,
      avgTagsPerVideo: 0,
      totalVideosAnalyzed: 0,
      videosWithTags: 0,
      videosWithoutTags: 0,
      channelTitle,
      channelThumbnail,
      topTags: [],
      tagEffectiveness: [],
      recommendations: [],
    };
  }

  const tagStats: Record<string, { count: number; totalViews: number }> = {};
  let totalTags = 0;
  let videosWithTags = 0;

  videos.forEach((video) => {
    const tags = video.tags || [];
    if (tags.length > 0) {
      videosWithTags++;
    }
    totalTags += tags.length;

    tags.forEach((tag) => {
      const normalizedTag = tag.toLowerCase().trim();
      if (!tagStats[normalizedTag]) {
        tagStats[normalizedTag] = { count: 0, totalViews: 0 };
      }
      tagStats[normalizedTag].count++;
      tagStats[normalizedTag].totalViews += video.viewCount;
    });
  });

  const uniqueTags = Object.keys(tagStats).length;
  const avgTagsPerVideo = videos.length > 0 ? totalTags / videos.length : 0;

  // Top tags by usage with percentage
  const topTags: TagFrequency[] = Object.entries(tagStats)
    .map(([tag, stats]) => ({
      tag,
      count: stats.count,
      avgViews: Math.round(stats.totalViews / stats.count),
      percentage: Math.round((stats.count / videos.length) * 100),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 20);

  // Most effective tags (views per use)
  const tagEffectiveness: TagEffectiveness[] = Object.entries(tagStats)
    .filter(([, stats]) => stats.count >= 3) // At least 3 uses
    .map(([tag, stats]) => ({
      tag,
      usageCount: stats.count,
      totalViews: stats.totalViews,
      viewsPerUse: Math.round(stats.totalViews / stats.count),
    }))
    .sort((a, b) => b.viewsPerUse - a.viewsPerUse)
    .slice(0, 20);

  // Recommendations
  const recommendations: string[] = [];
  if (avgTagsPerVideo < 5) {
    recommendations.push(
      'Add more tags (8-15 recommended) to improve discoverability'
    );
  } else if (avgTagsPerVideo > 20) {
    recommendations.push('Focus on fewer, more relevant tags (8-15 optimal)');
  }
  if (videosWithTags < videos.length * 0.5) {
    recommendations.push(
      `Only ${Math.round((videosWithTags / videos.length) * 100)}% of your videos have tags. Add tags to improve SEO.`
    );
  }
  if (tagEffectiveness.length > 0) {
    recommendations.push(
      `Your best performing tag is "${tagEffectiveness[0].tag}" with ${tagEffectiveness[0].viewsPerUse.toLocaleString()} average views per use`
    );
  }

  return {
    totalUniqueTags: uniqueTags,
    avgTagsPerVideo: Math.round(avgTagsPerVideo * 10) / 10,
    totalVideosAnalyzed: videos.length,
    videosWithTags,
    videosWithoutTags: videos.length - videosWithTags,
    channelTitle,
    channelThumbnail,
    topTags,
    tagEffectiveness,
    recommendations,
  };
}

'use client';

import { useState, useCallback } from 'react';
import type {
  AdsAnalyzerTab,
  ROIEstimatorInput,
  ROIEstimatorResult,
  BudgetPlannerInput,
  BudgetPlannerResult,
  VideoSelectorResult,
  AdsDetectorResult,
} from '@/types/ads-analyzer';
import type { AnalyticsData } from '@/lib/youtube';
import {
  calculateROIEstimate,
  calculateBudgetPlan,
  selectBestVideosForPromotion,
  analyzeChannelForPaidPromotion,
} from '@/lib/ads-analyzer';

interface UseAdsAnalyzerReturn {
  // Tab state
  activeTab: AdsAnalyzerTab;
  setActiveTab: (tab: AdsAnalyzerTab) => void;

  // Shared state
  loading: boolean;
  error: string | null;
  reset: () => void;

  // ROI Estimator (no API, local calculation)
  roiInput: ROIEstimatorInput;
  roiResult: ROIEstimatorResult | null;
  updateROIInput: (updates: Partial<ROIEstimatorInput>) => void;
  calculateROI: () => void;

  // Video Selector (uses /api/youtube SSE)
  videoSelectorResult: VideoSelectorResult | null;
  analyzeChannelForPromotion: (channelUrl: string) => Promise<void>;

  // Ads Detector (uses /api/youtube SSE)
  adsDetectorResult: AdsDetectorResult | null;
  detectPaidPromotion: (channelUrl: string) => Promise<void>;

  // Budget Planner (no API, local calculation)
  budgetInput: BudgetPlannerInput;
  budgetResult: BudgetPlannerResult | null;
  updateBudgetInput: (updates: Partial<BudgetPlannerInput>) => void;
  calculateBudget: () => void;
}

const DEFAULT_ROI: ROIEstimatorInput = {
  budget: 100,
  objective: 'video_views',
  niche: 'entertainment',
  targetRegion: 'global',
};

const DEFAULT_BUDGET: BudgetPlannerInput = {
  goalType: 'views',
  targetAmount: 10000,
  niche: 'entertainment',
  targetRegion: 'global',
};

export function useAdsAnalyzer(): UseAdsAnalyzerReturn {
  // Tab state
  const [activeTab, setActiveTab] = useState<AdsAnalyzerTab>('roi');

  // Shared state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ROI Estimator state
  const [roiInput, setROIInput] = useState<ROIEstimatorInput>(DEFAULT_ROI);
  const [roiResult, setROIResult] = useState<ROIEstimatorResult | null>(null);

  // Video Selector state
  const [videoSelectorResult, setVideoSelectorResult] =
    useState<VideoSelectorResult | null>(null);

  // Ads Detector state
  const [adsDetectorResult, setAdsDetectorResult] =
    useState<AdsDetectorResult | null>(null);

  // Budget Planner state
  const [budgetInput, setBudgetInput] =
    useState<BudgetPlannerInput>(DEFAULT_BUDGET);
  const [budgetResult, setBudgetResult] = useState<BudgetPlannerResult | null>(
    null
  );

  // ============================================
  // ROI ESTIMATOR
  // ============================================

  const updateROIInput = useCallback(
    (updates: Partial<ROIEstimatorInput>) => {
      setROIInput((prev) => ({ ...prev, ...updates }));
    },
    []
  );

  const calculateROI = useCallback(() => {
    const result = calculateROIEstimate(roiInput);
    setROIResult(result);
  }, [roiInput]);

  // ============================================
  // VIDEO SELECTOR
  // ============================================

  const analyzeChannelForPromotion = useCallback(async (channelUrl: string) => {
    setLoading(true);
    setError(null);
    setVideoSelectorResult(null);

    try {
      const analysis = await fetchChannelAnalytics(channelUrl);

      if (!analysis) {
        throw new Error('Failed to get channel analysis');
      }

      // Convert videos to the format needed by selectBestVideosForPromotion
      const videos = (analysis.videos || []).map((v) => ({
        id: v.id,
        title: v.title,
        thumbnailUrl: v.thumbnailUrl,
        publishedAt: v.publishedAt,
        viewCount: v.viewCount,
        likeCount: v.likeCount,
        commentCount: v.commentCount,
        durationSeconds: v.durationSeconds,
        tags: v.tags,
      }));

      const channel = {
        id: analysis.channel.id,
        title: analysis.channel.title,
        thumbnailUrl: analysis.channel.thumbnailUrl,
        subscriberCount: analysis.channel.subscriberCount,
      };

      const result = selectBestVideosForPromotion(videos, channel);
      setVideoSelectorResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, []);

  // ============================================
  // ADS DETECTOR
  // ============================================

  const detectPaidPromotion = useCallback(async (channelUrl: string) => {
    setLoading(true);
    setError(null);
    setAdsDetectorResult(null);

    try {
      const analysis = await fetchChannelAnalytics(channelUrl);

      if (!analysis) {
        throw new Error('Failed to get channel analysis');
      }

      // Convert videos to the format needed by analyzeChannelForPaidPromotion
      const videos = (analysis.videos || []).map((v) => ({
        id: v.id,
        title: v.title,
        thumbnailUrl: v.thumbnailUrl,
        publishedAt: v.publishedAt,
        viewCount: v.viewCount,
        likeCount: v.likeCount,
        commentCount: v.commentCount,
        durationSeconds: v.durationSeconds,
        tags: v.tags,
      }));

      const channel = {
        id: analysis.channel.id,
        title: analysis.channel.title,
        thumbnailUrl: analysis.channel.thumbnailUrl,
        subscriberCount: analysis.channel.subscriberCount,
      };

      const result = analyzeChannelForPaidPromotion(videos, channel);
      setAdsDetectorResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, []);

  // ============================================
  // BUDGET PLANNER
  // ============================================

  const updateBudgetInput = useCallback(
    (updates: Partial<BudgetPlannerInput>) => {
      setBudgetInput((prev) => ({ ...prev, ...updates }));
    },
    []
  );

  const calculateBudget = useCallback(() => {
    const result = calculateBudgetPlan(budgetInput);
    setBudgetResult(result);
  }, [budgetInput]);

  // ============================================
  // SHARED
  // ============================================

  const reset = useCallback(() => {
    setROIInput(DEFAULT_ROI);
    setROIResult(null);
    setVideoSelectorResult(null);
    setAdsDetectorResult(null);
    setBudgetInput(DEFAULT_BUDGET);
    setBudgetResult(null);
    setError(null);
  }, []);

  return {
    activeTab,
    setActiveTab,
    loading,
    error,
    reset,
    roiInput,
    roiResult,
    updateROIInput,
    calculateROI,
    videoSelectorResult,
    analyzeChannelForPromotion,
    adsDetectorResult,
    detectPaidPromotion,
    budgetInput,
    budgetResult,
    updateBudgetInput,
    calculateBudget,
  };
}

// ============================================
// HELPER: Fetch channel analytics via SSE
// ============================================

async function fetchChannelAnalytics(
  channelUrl: string
): Promise<AnalyticsData | null> {
  const response = await fetch('/api/youtube', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ url: channelUrl }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || 'Failed to analyze channel');
  }

  if (!response.body) {
    throw new Error('No response body');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  let analysis: AnalyticsData | null = null;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = line.slice(6);
        if (data === '[DONE]') continue;

        try {
          const parsed = JSON.parse(data);

          // API sends { type: 'complete', data: analytics }
          if (parsed.type === 'complete' && parsed.data) {
            analysis = parsed.data;
          }

          // Handle errors from API
          if (parsed.type === 'error') {
            throw new Error(parsed.message || 'Error analyzing channel');
          }
        } catch (parseError) {
          // Skip invalid JSON chunks - only log in development
          if (process.env.NODE_ENV === 'development') {
            console.error('Error parsing SSE data:', parseError);
          }
        }
      }
    }
  }

  return analysis;
}

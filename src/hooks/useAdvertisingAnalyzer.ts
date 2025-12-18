'use client';

import { useState, useCallback } from 'react';
import type { AnalyticsData } from '@/lib/youtube';
import {
  shouldAdvertise,
  detectAdUsage,
  optimizeAdInvestment,
  type ShouldAdvertiseResult,
  type AdDetectionResult,
  type AdInvestmentOptimization,
} from '@/lib/advertising';

export type AdvertisingTab = 'should-advertise' | 'ad-detection' | 'investment';

interface UseAdvertisingAnalyzerReturn {
  // Tab state
  activeTab: AdvertisingTab;
  setActiveTab: (tab: AdvertisingTab) => void;

  // Analysis results
  shouldAdvertiseResult: ShouldAdvertiseResult | null;
  adDetectionResult: AdDetectionResult | null;
  investmentResult: AdInvestmentOptimization | null;

  // Budget for investment optimizer
  budget: number;
  setBudget: (budget: number) => void;

  // Competitor analysis
  competitorUrl: string;
  setCompetitorUrl: (url: string) => void;

  // Actions
  analyzeChannel: (channelUrl: string) => Promise<void>;
  analyzeCompetitor: (competitorUrl: string) => Promise<void>;
  recalculateInvestment: (newBudget: number) => void;

  // State
  loading: boolean;
  competitorLoading: boolean;
  error: string | null;
  channelData: AnalyticsData | null;
  competitorData: AnalyticsData | null;
  reset: () => void;
}

export function useAdvertisingAnalyzer(): UseAdvertisingAnalyzerReturn {
  const [activeTab, setActiveTab] = useState<AdvertisingTab>('should-advertise');
  const [shouldAdvertiseResult, setShouldAdvertiseResult] =
    useState<ShouldAdvertiseResult | null>(null);
  const [adDetectionResult, setAdDetectionResult] =
    useState<AdDetectionResult | null>(null);
  const [investmentResult, setInvestmentResult] =
    useState<AdInvestmentOptimization | null>(null);
  const [budget, setBudget] = useState(100);
  const [competitorUrl, setCompetitorUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [competitorLoading, setCompetitorLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [channelData, setChannelData] = useState<AnalyticsData | null>(null);
  const [competitorData, setCompetitorData] = useState<AnalyticsData | null>(null);

  // Analyze main channel
  const analyzeChannel = useCallback(async (channelUrl: string) => {
    setLoading(true);
    setError(null);
    setShouldAdvertiseResult(null);
    setAdDetectionResult(null);
    setInvestmentResult(null);
    setChannelData(null);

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
              if (parsed.type === 'complete' && parsed.data) {
                analysis = parsed.data;
              }
              if (parsed.type === 'error') {
                throw new Error(parsed.message || 'Error analyzing channel');
              }
            } catch {
              // Skip invalid JSON chunks
            }
          }
        }
      }

      if (!analysis) {
        throw new Error('Failed to get channel analysis');
      }

      setChannelData(analysis);

      // Run advertising analyses
      const videos = analysis.videos || [];
      const shouldResult = shouldAdvertise(analysis, videos);
      const detectionResult = detectAdUsage(analysis, videos);
      const investResult = optimizeAdInvestment(analysis, videos, budget);

      setShouldAdvertiseResult(shouldResult);
      setAdDetectionResult(detectionResult);
      setInvestmentResult(investResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, [budget]);

  // Analyze competitor channel (for ad detection comparison)
  const analyzeCompetitor = useCallback(async (url: string) => {
    if (!url) return;

    setCompetitorLoading(true);
    setCompetitorData(null);

    try {
      const response = await fetch('/api/youtube', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to analyze competitor');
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
              if (parsed.type === 'complete' && parsed.data) {
                analysis = parsed.data;
              }
            } catch {
              // Skip invalid JSON chunks
            }
          }
        }
      }

      if (analysis) {
        setCompetitorData(analysis);
      }
    } catch {
      // Silently fail for competitor analysis
    } finally {
      setCompetitorLoading(false);
    }
  }, []);

  // Recalculate investment with new budget
  const recalculateInvestment = useCallback(
    (newBudget: number) => {
      setBudget(newBudget);
      if (channelData) {
        const videos = channelData.videos || [];
        const investResult = optimizeAdInvestment(channelData, videos, newBudget);
        setInvestmentResult(investResult);
      }
    },
    [channelData]
  );

  // Reset all state
  const reset = useCallback(() => {
    setShouldAdvertiseResult(null);
    setAdDetectionResult(null);
    setInvestmentResult(null);
    setChannelData(null);
    setCompetitorData(null);
    setError(null);
    setBudget(100);
    setCompetitorUrl('');
  }, []);

  return {
    activeTab,
    setActiveTab,
    shouldAdvertiseResult,
    adDetectionResult,
    investmentResult,
    budget,
    setBudget,
    competitorUrl,
    setCompetitorUrl,
    analyzeChannel,
    analyzeCompetitor,
    recalculateInvestment,
    loading,
    competitorLoading,
    error,
    channelData,
    competitorData,
    reset,
  };
}

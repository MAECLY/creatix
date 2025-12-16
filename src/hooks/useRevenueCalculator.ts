'use client';

import { useState, useCallback } from 'react';
import type {
  RevenueCalculatorTab,
  RevenueCalculatorInput,
  RevenueEstimate,
  ChannelRevenueAnalysis,
  NicheCategory,
} from '@/types/revenue';
import type { AnalyticsData } from '@/lib/youtube';
import { calculateRevenue, analyzeChannelRevenue } from '@/lib/revenue';

interface UseRevenueCalculatorReturn {
  // Tab state
  activeTab: RevenueCalculatorTab;
  setActiveTab: (tab: RevenueCalculatorTab) => void;

  // Calculator state
  calculatorInput: RevenueCalculatorInput;
  calculatorResult: RevenueEstimate | null;
  updateCalculatorInput: (updates: Partial<RevenueCalculatorInput>) => void;
  calculateManual: () => void;

  // Channel analysis state
  channelAnalysis: ChannelRevenueAnalysis | null;
  analysisCountry: string;
  analysisNiche: NicheCategory;
  setAnalysisCountry: (code: string) => void;
  setAnalysisNiche: (niche: NicheCategory) => void;
  analyzeChannel: (channelUrl: string) => Promise<void>;

  // Shared state
  loading: boolean;
  error: string | null;
  reset: () => void;
}

const DEFAULT_INPUT: RevenueCalculatorInput = {
  monthlyViews: 100000,
  countryCode: 'US',
  niche: 'entertainment',
  formatMix: {
    shorts: 10,
    regular: 70,
    long: 20,
  },
  includeSeasonality: true,
};

export function useRevenueCalculator(): UseRevenueCalculatorReturn {
  const [activeTab, setActiveTab] = useState<RevenueCalculatorTab>('calculator');
  const [calculatorInput, setCalculatorInput] =
    useState<RevenueCalculatorInput>(DEFAULT_INPUT);
  const [calculatorResult, setCalculatorResult] =
    useState<RevenueEstimate | null>(null);
  const [channelAnalysis, setChannelAnalysis] =
    useState<ChannelRevenueAnalysis | null>(null);
  const [analysisCountry, setAnalysisCountry] = useState('US');
  const [analysisNiche, setAnalysisNiche] = useState<NicheCategory>('other');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Update calculator input
  const updateCalculatorInput = useCallback(
    (updates: Partial<RevenueCalculatorInput>) => {
      setCalculatorInput((prev) => ({ ...prev, ...updates }));
    },
    []
  );

  // Calculate revenue from manual inputs
  const calculateManual = useCallback(() => {
    const result = calculateRevenue(calculatorInput);
    setCalculatorResult(result);
  }, [calculatorInput]);

  // Analyze channel and calculate revenue
  const analyzeChannel = useCallback(
    async (channelUrl: string) => {
      setLoading(true);
      setError(null);
      setChannelAnalysis(null);

      try {
        // Use the existing YouTube API with SSE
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
                // Skip invalid JSON chunks
                console.error('Error parsing SSE data:', parseError);
              }
            }
          }
        }

        if (!analysis) {
          throw new Error('Failed to get channel analysis');
        }

        // Generate revenue analysis - videos are inside analysis.videos
        const revenueAnalysis = analyzeChannelRevenue(
          analysis,
          analysis.videos || [],
          analysisCountry,
          analysisNiche
        );

        setChannelAnalysis(revenueAnalysis);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    },
    [analysisCountry, analysisNiche]
  );

  // Reset all state
  const reset = useCallback(() => {
    setCalculatorInput(DEFAULT_INPUT);
    setCalculatorResult(null);
    setChannelAnalysis(null);
    setError(null);
  }, []);

  return {
    activeTab,
    setActiveTab,
    calculatorInput,
    calculatorResult,
    updateCalculatorInput,
    calculateManual,
    channelAnalysis,
    analysisCountry,
    analysisNiche,
    setAnalysisCountry,
    setAnalysisNiche,
    analyzeChannel,
    loading,
    error,
    reset,
  };
}

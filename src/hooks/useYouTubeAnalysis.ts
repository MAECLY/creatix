'use client';

import { useState, useCallback } from 'react';
import { AnalyticsData } from '@/lib/youtube';

export interface ProgressStep {
  id: number;
  label: string;
  status: 'pending' | 'in_progress' | 'completed';
  /** Videos downloaded so far / expected, rendered as the localized "{current} of {total} videos". */
  detail?: { current: number; total: number };
}

/** Keys of the `errors` messages namespace the analyzer can show. */
export type AnalysisErrorKey = 'emptyUrl' | 'invalidUrl' | 'channelNotFound' | 'apiError' | 'unknownError';

/** Maps the analyzer route's `code` to a localized message key. */
export function analysisErrorKey(code: unknown): AnalysisErrorKey {
  switch (code) {
    case 'empty_url':
      return 'emptyUrl';
    case 'invalid_url':
      return 'invalidUrl';
    case 'channel_not_found':
      return 'channelNotFound';
    case 'not_configured':
    case 'youtube_unavailable':
      return 'apiError';
    default:
      return 'unknownError';
  }
}

/** Server-sent events of the analyzer route (`/api/youtube`). */
type AnalyzerEvent =
  | { type: 'progress'; step: number; progress: number; current?: number; total?: number }
  | { type: 'complete'; data: AnalyticsData }
  | { type: 'error'; code?: string };

class AnalysisError extends Error {
  constructor(readonly key: AnalysisErrorKey) {
    super(key);
  }
}

export interface AnalysisState {
  loading: boolean;
  progress: number;
  currentStep: number;
  steps: ProgressStep[];
  error: AnalysisErrorKey | null;
  data: AnalyticsData | null;
  limitReached: boolean;
  /** A signed-in user used up today's analyses (429 `daily_limit_reached`). */
  dailyLimitReached: boolean;
  /** The usage limit could not be checked (503 `service_unavailable`): try again later. */
  serviceUnavailable: boolean;
}

// Labels are translation keys that get mapped in AnalysisProgress component
const initialSteps: ProgressStep[] = [
  { id: 1, label: 'searchingChannel', status: 'pending' },
  { id: 2, label: 'gettingInfo', status: 'pending' },
  { id: 3, label: 'loadingVideos', status: 'pending' },
  { id: 4, label: 'downloadingStats', status: 'pending' },
  { id: 5, label: 'generatingAnalytics', status: 'pending' },
];

export function useYouTubeAnalysis() {
  const [state, setState] = useState<AnalysisState>({
    loading: false,
    progress: 0,
    currentStep: 0,
    steps: initialSteps,
    error: null,
    data: null,
    limitReached: false,
    dailyLimitReached: false,
    serviceUnavailable: false,
  });

  const analyze = useCallback(async (url: string) => {
    // Reset state
    setState({
      loading: true,
      progress: 0,
      currentStep: 0,
      steps: initialSteps.map(s => ({ ...s, status: 'pending' })),
      error: null,
      data: null,
      limitReached: false,
      dailyLimitReached: false,
      serviceUnavailable: false,
    });

    try {
      const response = await fetch('/api/youtube', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });

      // Handle rate limit (429) - anonymous user limit reached
      if (response.status === 429) {
        const errorData = await response.json();
        if (errorData.error === 'limit_reached') {
          setState(prev => ({
            ...prev,
            loading: false,
            limitReached: true,
            error: null,
          }));
          return;
        }
        if (errorData.error === 'daily_limit_reached') {
          setState(prev => ({
            ...prev,
            loading: false,
            dailyLimitReached: true,
            error: null,
          }));
          return;
        }
      }

      if (response.status === 503) {
        const errorData = await response.clone().json().catch(() => ({}));
        if (errorData.error === 'service_unavailable') {
          setState(prev => ({
            ...prev,
            loading: false,
            serviceUnavailable: true,
            error: null,
          }));
          return;
        }
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new AnalysisError(analysisErrorKey(errorData.code));
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new AnalysisError('unknownError');
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          let data: AnalyzerEvent;
          try {
            data = JSON.parse(line.slice(6));
          } catch (parseError) {
            // Skip invalid JSON
            console.error('Error parsing SSE data:', parseError);
            continue;
          }
          if (data.type === 'progress') {
            const event = data;
            setState(prev => ({
              ...prev,
              progress: event.progress,
              currentStep: event.step,
              steps: prev.steps.map(s => ({
                ...s,
                status: s.id < event.step ? 'completed'
                      : s.id === event.step ? 'in_progress'
                      : 'pending',
                detail:
                  s.id === event.step && typeof event.current === 'number' && typeof event.total === 'number'
                    ? { current: event.current, total: event.total }
                    : s.detail,
              })),
            }));
          } else if (data.type === 'complete') {
            const result = data.data;
            setState(prev => ({
              ...prev,
              loading: false,
              progress: 100,
              currentStep: 6,
              steps: prev.steps.map(s => ({ ...s, status: 'completed' })),
              data: result,
            }));
          } else if (data.type === 'error') {
            // Stop reading and show the localized message for the code.
            throw new AnalysisError(analysisErrorKey(data.code));
          }
        }
      }
    } catch (err) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: err instanceof AnalysisError ? err.key : 'unknownError',
      }));
    }
  }, []);

  const reset = useCallback(() => {
    setState({
      loading: false,
      progress: 0,
      currentStep: 0,
      steps: initialSteps,
      error: null,
      data: null,
      limitReached: false,
      dailyLimitReached: false,
      serviceUnavailable: false,
    });
  }, []);

  const resetLimit = useCallback(() => {
    setState(prev => ({
      ...prev,
      limitReached: false,
    }));
  }, []);

  return {
    ...state,
    analyze,
    reset,
    resetLimit,
  };
}

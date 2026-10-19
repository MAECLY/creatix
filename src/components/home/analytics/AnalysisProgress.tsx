'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { ProgressStep } from '@/hooks/useYouTubeAnalysis';

interface AnalysisProgressProps {
  progress: number;
  steps: ProgressStep[];
  currentStep: number;
}

export default function AnalysisProgress({ progress, steps, currentStep: _currentStep }: AnalysisProgressProps) {
  const t = useTranslations();
  const [currentTip, setCurrentTip] = useState(0);

  // Get tips from translations
  const tips = [
    t('tips.tip1'),
    t('tips.tip2'),
    t('tips.tip3'),
    t('tips.tip4'),
    t('tips.tip5'),
    t('tips.tip6'),
  ];

  // Map step labels to translation keys
  const stepLabelMap: Record<string, string> = {
    'searchingChannel': t('progress.searchingChannel'),
    'gettingInfo': t('progress.gettingInfo'),
    'loadingVideos': t('progress.loadingVideos'),
    'downloadingStats': t('progress.downloadingStats'),
    'generatingAnalytics': t('progress.generatingAnalytics'),
  };

  // Rotate tips every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTip(prev => (prev + 1) % tips.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [tips.length]);

  return (
    <div className="max-w-lg mx-auto">
      <div className="bg-zinc-800/70 backdrop-blur-sm rounded-2xl p-8 border border-zinc-700/50 shadow-2xl">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
              <svg
                className="w-5 h-5 text-white animate-pulse"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <div className="absolute inset-0 rounded-full bg-cyan-500/30 animate-ping" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-zinc-100">{t('progress.analyzing')}</h3>
            <p className="text-sm text-zinc-400">{t('progress.subtitle')}</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-zinc-400">{t('progress.progress')}</span>
            <span className="text-cyan-400 font-medium">{Math.round(progress)}%</span>
          </div>
          <div className="h-3 bg-zinc-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full transition-all duration-500 ease-out relative"
              style={{ width: `${progress}%` }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
            </div>
          </div>
        </div>

        {/* Steps */}
        <div className="space-y-3 mb-6">
          {steps.map((step) => (
            <div
              key={step.id}
              className={`flex items-center gap-3 transition-all duration-300 ${
                step.status === 'pending' ? 'opacity-50' : 'opacity-100'
              }`}
            >
              {/* Icon */}
              <div className="flex-shrink-0">
                {step.status === 'completed' ? (
                  <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center">
                    <svg className="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                ) : step.status === 'in_progress' ? (
                  <div className="w-6 h-6 rounded-full bg-cyan-500/20 flex items-center justify-center">
                    <div className="w-3 h-3 rounded-full bg-cyan-400 animate-pulse" />
                  </div>
                ) : (
                  <div className="w-6 h-6 rounded-full bg-zinc-700 flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-zinc-500" />
                  </div>
                )}
              </div>

              {/* Label */}
              <div className="flex-1">
                <span
                  className={`text-sm ${
                    step.status === 'completed'
                      ? 'text-green-400'
                      : step.status === 'in_progress'
                      ? 'text-cyan-400 font-medium'
                      : 'text-zinc-500'
                  }`}
                >
                  {stepLabelMap[step.label] || step.label}
                </span>
                {step.detail && step.status === 'in_progress' && (
                  <span className="text-xs text-zinc-500 ml-2">({t('progress.videosOf', step.detail)})</span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Tip */}
        <div className="bg-zinc-700/30 rounded-xl p-4 border border-zinc-700/50">
          <div className="flex items-start gap-3">
            <span className="text-xl">💡</span>
            <p className="text-sm text-zinc-400 leading-relaxed transition-opacity duration-300">
              {tips[currentTip]}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { validateYouTubeChannelUrl } from '@/lib/validation';

interface ChannelRevenueInputProps {
  onSubmit: (channelUrl: string) => void;
  loading: boolean;
  error: string | null;
}

export function ChannelRevenueInput({
  onSubmit,
  loading,
  error,
}: ChannelRevenueInputProps) {
  const t = useTranslations('tools.revenueCalculator');
  const tErrors = useTranslations('errors');
  const [url, setUrl] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!url.trim() || loading) return;

    // Validate the URL before submitting
    const validation = validateYouTubeChannelUrl(url.trim());
    if (!validation.isValid && validation.errorKey) {
      setValidationError(validation.errorKey);
      return;
    }

    onSubmit(url.trim());
  };

  // Clear validation error when input changes
  const handleInputChange = (value: string) => {
    setUrl(value);
    if (validationError) {
      setValidationError(null);
    }
  };

  const displayError = validationError ? tErrors(validationError) : error;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="channel-url"
          className="block text-sm font-medium text-zinc-300 mb-2"
        >
          {t('analysis.inputLabel')}
        </label>
        <div className="flex gap-3">
          <input
            id="channel-url"
            type="text"
            value={url}
            onChange={(e) => handleInputChange(e.target.value)}
            placeholder={t('analysis.placeholder')}
            className="flex-1 px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !url.trim()}
            className="px-6 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:from-zinc-600 disabled:to-zinc-600 text-white font-medium rounded-lg transition-all flex items-center gap-2"
          >
            {loading ? (
              <>
                <svg
                  className="w-5 h-5 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                {t('analysis.analyzing')}
              </>
            ) : (
              <>
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
                {t('analysis.analyze')}
              </>
            )}
          </button>
        </div>
      </div>

      {displayError && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
          <p className="text-sm text-red-400">{displayError}</p>
        </div>
      )}

      <p className="text-xs text-zinc-500">{t('analysis.hint')}</p>
    </form>
  );
}

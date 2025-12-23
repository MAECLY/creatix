'use client';

import { useState, FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import type { TagsExtractorMode } from '@/types/tags';
import { validateYouTubeChannelUrl, isYouTubeVideoUrl, isYouTubeUrl } from '@/lib/validation';

interface VideoTagsInputProps {
  mode: TagsExtractorMode;
  onModeChange: (mode: TagsExtractorMode) => void;
  onSubmit: (url: string) => void;
  loading: boolean;
  error: string | null;
}

export function VideoTagsInput({
  mode,
  onModeChange,
  onSubmit,
  loading,
  error,
}: VideoTagsInputProps) {
  const t = useTranslations('tools.tagsExtractor');
  const tErrors = useTranslations('errors');
  const [inputValue, setInputValue] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!inputValue.trim() || loading) return;

    const url = inputValue.trim();

    // Different validation based on mode
    if (mode === 'channel') {
      // Channel mode: validate as channel URL
      const validation = validateYouTubeChannelUrl(url);
      if (!validation.isValid && validation.errorKey) {
        setValidationError(validation.errorKey);
        return;
      }
    } else {
      // Single video mode: validate as video URL
      if (!isYouTubeUrl(url)) {
        setValidationError('notYouTubeUrl');
        return;
      }
      if (!isYouTubeVideoUrl(url)) {
        setValidationError('channelUrlNotVideo');
        return;
      }
    }

    onSubmit(url);
  };

  // Clear validation error when input changes
  const handleInputChange = (value: string) => {
    setInputValue(value);
    if (validationError) {
      setValidationError(null);
    }
  };

  // Clear validation error when mode changes
  const handleModeChange = (newMode: TagsExtractorMode) => {
    setValidationError(null);
    onModeChange(newMode);
  };

  const displayError = validationError || error;

  return (
    <div className="space-y-4">
      {/* Mode Tabs */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => handleModeChange('single')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            mode === 'single'
              ? 'bg-cyan-500 text-white'
              : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white'
          }`}
        >
          {t('singleTab')}
        </button>
        <button
          type="button"
          onClick={() => handleModeChange('channel')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            mode === 'channel'
              ? 'bg-cyan-500 text-white'
              : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white'
          }`}
        >
          {t('channelTab')}
        </button>
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="url-input"
            className="block text-sm font-medium text-zinc-300 mb-2"
          >
            {mode === 'single' ? t('inputLabelSingle') : t('inputLabelChannel')}
          </label>
          <div className="flex gap-2">
            <input
              id="url-input"
              type="text"
              value={inputValue}
              onChange={(e) => handleInputChange(e.target.value)}
              placeholder={
                mode === 'single'
                  ? t('inputPlaceholderSingle')
                  : t('inputPlaceholderChannel')
              }
              className="flex-1 px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !inputValue.trim()}
              className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 disabled:bg-zinc-700 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors flex items-center gap-2"
            >
              {loading ? (
                <>
                  <svg
                    className="animate-spin h-4 w-4"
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
                  {mode === 'single' ? t('extracting') : t('analyzing')}
                </>
              ) : mode === 'single' ? (
                t('extractButton')
              ) : (
                t('analyzeButton')
              )}
            </button>
          </div>
        </div>

        {/* Error Message */}
        {displayError && (
          <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
            <p className="text-red-400 text-sm">
              {validationError
                ? tErrors(validationError)
                : t(`errors.${error}`) || error}
            </p>
          </div>
        )}
      </form>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';

interface FeedbackFormProps {
  source?: 'modal' | 'page' | 'profile';
  onSuccess?: () => void;
  onCancel?: () => void;
  showCancel?: boolean;
}

const CATEGORIES = [
  'channel_analytics',
  'video_analysis',
  'thumbnail_tools',
  'title_tags_tools',
  'revenue_monetization',
  'competitor_analysis',
  'other',
] as const;

type Category = (typeof CATEGORIES)[number];

export default function FeedbackForm({
  source = 'modal',
  onSuccess,
  onCancel,
  showCancel = false,
}: FeedbackFormProps) {
  const t = useTranslations('feedback');
  const locale = useLocale();

  const [category, setCategory] = useState<Category | ''>('');
  const [features, setFeatures] = useState('');
  const [goals, setGoals] = useState('');
  const [channelUrl, setChannelUrl] = useState('');
  const [additionalContext, setAdditionalContext] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          feature_category: category,
          desired_features: features,
          channel_goals: goals,
          channel_url: channelUrl || undefined,
          additional_context: additionalContext || undefined,
          source,
          locale,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Handle specific errors
        switch (data.error) {
          case 'unauthorized':
            setError(t('errors.unauthorized'));
            break;
          case 'invalid_category':
            setError(t('errors.invalidCategory'));
            break;
          case 'features_required':
          case 'features_too_short':
            setError(t('errors.featuresTooShort'));
            break;
          case 'goals_required':
          case 'goals_too_short':
            setError(t('errors.goalsTooShort'));
            break;
          case 'rate_limit_hourly':
            setError(t('errors.rateLimitHourly', { minutes: data.retryAfterMinutes || 60 }));
            break;
          case 'rate_limit_daily':
            setError(t('errors.rateLimitDaily'));
            break;
          case 'invalid_channel_url':
            setError(t('errors.invalidChannelUrl'));
            break;
          default:
            setError(t('errors.generic'));
        }
        return;
      }

      setSuccess(true);
      onSuccess?.();
    } catch {
      setError(t('errors.generic'));
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
          <svg
            className="w-8 h-8 text-green-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-white mb-2">
          {t('success.title')}
        </h3>
        <p className="text-zinc-400 mb-2">{t('success.message')}</p>
        <p className="text-sm text-zinc-500">{t('success.subtext')}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Privacy message */}
      <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <svg
            className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
            />
          </svg>
          <p className="text-sm text-cyan-300">{t('form.privacyMessage')}</p>
        </div>
      </div>

      {/* Category */}
      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-2">
          {t('form.category.label')} <span className="text-red-400">*</span>
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as Category)}
          required
          className="w-full px-4 py-3 bg-zinc-800/50 border border-zinc-600/50 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-colors"
        >
          <option value="">{t('form.category.placeholder')}</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {t(`form.category.options.${cat}`)}
            </option>
          ))}
        </select>
      </div>

      {/* Desired Features */}
      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-2">
          {t('form.features.label')} <span className="text-red-400">*</span>
        </label>
        <textarea
          value={features}
          onChange={(e) => setFeatures(e.target.value)}
          required
          minLength={20}
          maxLength={2000}
          rows={4}
          placeholder={t('form.features.placeholder')}
          className="w-full px-4 py-3 bg-zinc-800/50 border border-zinc-600/50 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-colors resize-none"
        />
        <p className="text-xs text-zinc-500 mt-1">
          {t('form.features.hint')} ({features.length}/2000)
        </p>
      </div>

      {/* Channel Goals */}
      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-2">
          {t('form.goals.label')} <span className="text-red-400">*</span>
        </label>
        <textarea
          value={goals}
          onChange={(e) => setGoals(e.target.value)}
          required
          minLength={20}
          maxLength={1000}
          rows={3}
          placeholder={t('form.goals.placeholder')}
          className="w-full px-4 py-3 bg-zinc-800/50 border border-zinc-600/50 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-colors resize-none"
        />
        <p className="text-xs text-zinc-500 mt-1">
          {t('form.goals.hint')} ({goals.length}/1000)
        </p>
      </div>

      {/* Channel URL (optional) */}
      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-2">
          {t('form.channelUrl.label')}
        </label>
        <input
          type="url"
          value={channelUrl}
          onChange={(e) => setChannelUrl(e.target.value)}
          placeholder={t('form.channelUrl.placeholder')}
          className="w-full px-4 py-3 bg-zinc-800/50 border border-zinc-600/50 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-colors"
        />
        <p className="text-xs text-zinc-500 mt-1">{t('form.channelUrl.hint')}</p>
      </div>

      {/* Additional Context (optional) */}
      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-2">
          {t('form.additionalContext.label')}
        </label>
        <textarea
          value={additionalContext}
          onChange={(e) => setAdditionalContext(e.target.value)}
          maxLength={1000}
          rows={2}
          placeholder={t('form.additionalContext.placeholder')}
          className="w-full px-4 py-3 bg-zinc-800/50 border border-zinc-600/50 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-colors resize-none"
        />
      </div>

      {/* Error message */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
          <p className="text-sm text-red-400 text-center">{error}</p>
        </div>
      )}

      {/* Buttons */}
      <div className={showCancel ? 'flex gap-3' : ''}>
        {showCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium rounded-xl transition-colors border border-zinc-700"
          >
            {t('form.cancel')}
          </button>
        )}
        <button
          type="submit"
          disabled={loading || !category || features.length < 20 || goals.length < 20}
          className={`${showCancel ? 'flex-1' : 'w-full'} py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 disabled:from-zinc-600 disabled:to-zinc-700 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-cyan-500/25 disabled:hover:scale-100 disabled:hover:shadow-none`}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg
                className="animate-spin h-5 w-5"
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
              {t('form.submitting')}
            </span>
          ) : (
            t('form.submit')
          )}
        </button>
      </div>
    </form>
  );
}

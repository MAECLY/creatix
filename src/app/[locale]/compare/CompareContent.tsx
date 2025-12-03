'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import Header from '@/components/shared/layout/Header';
import PremiumGate from '@/components/shared/premium/PremiumGate';
import { type PremiumTier } from '@/lib/kofi';

interface ChannelInput {
  id: string;
  url: string;
  loading: boolean;
  data: ChannelData | null;
  error: string | null;
}

interface ChannelData {
  id: string;
  title: string;
  thumbnailUrl: string;
  subscriberCount: number;
  videoCount: number;
  viewCount: number;
}

interface CompareContentProps {
  maxChannels: number;
  isPremium: boolean;
  tier: string;
}

export default function CompareContent({ maxChannels, isPremium, tier }: CompareContentProps) {
  const t = useTranslations('premium');
  const tCommon = useTranslations('common');
  const [channels, setChannels] = useState<ChannelInput[]>([
    { id: '1', url: '', loading: false, data: null, error: null },
    { id: '2', url: '', loading: false, data: null, error: null },
  ]);
  const [comparing, setComparing] = useState(false);
  const [showResults, setShowResults] = useState(false);

  // If not premium, show upgrade prompt
  if (!isPremium || maxChannels === 0) {
    return (
      <div className="min-h-screen bg-zinc-900">
        <Header />
        <main className="max-w-4xl mx-auto px-4 py-12">
          <Link
            href="/"
            className="inline-flex items-center text-zinc-400 hover:text-cyan-400 transition-colors mb-8"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            {tCommon('back')}
          </Link>

          <PremiumGate minChannels={2} showUpgrade={true}>
            <div />
          </PremiumGate>
        </main>
      </div>
    );
  }

  const addChannel = () => {
    if (channels.length < maxChannels) {
      setChannels([
        ...channels,
        { id: String(Date.now()), url: '', loading: false, data: null, error: null },
      ]);
    }
  };

  const removeChannel = (id: string) => {
    if (channels.length > 2) {
      setChannels(channels.filter((c) => c.id !== id));
    }
  };

  const updateChannelUrl = (id: string, url: string) => {
    setChannels(
      channels.map((c) => (c.id === id ? { ...c, url, error: null } : c))
    );
  };

  const fetchChannelData = async (url: string): Promise<ChannelData> => {
    const response = await fetch('/api/youtube/channel', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Error fetching channel data');
    }

    return response.json();
  };

  const handleCompare = async () => {
    // Validate all URLs are filled
    const emptyChannels = channels.filter((c) => !c.url.trim());
    if (emptyChannels.length > 0) {
      return;
    }

    setComparing(true);
    setShowResults(false);

    // Fetch data for all channels
    const updatedChannels = await Promise.all(
      channels.map(async (channel) => {
        try {
          const data = await fetchChannelData(channel.url);
          return { ...channel, loading: false, data, error: null };
        } catch (error) {
          return {
            ...channel,
            loading: false,
            data: null,
            error: error instanceof Error ? error.message : 'Error',
          };
        }
      })
    );

    setChannels(updatedChannels);
    setComparing(false);
    setShowResults(true);
  };

  const validResults = channels.filter((c) => c.data !== null);

  return (
    <div className="min-h-screen bg-zinc-900">
      <Header />

      <main className="max-w-6xl mx-auto px-4 py-12">
        {/* Back link */}
        <Link
          href="/"
          className="inline-flex items-center text-zinc-400 hover:text-cyan-400 transition-colors mb-8"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          {tCommon('back')}
        </Link>

        {/* Title */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-zinc-100 mb-2">
            {t('compare.title')}
          </h1>
          <p className="text-zinc-400">
            {t('compare.subtitle')}
          </p>
          <p className="text-sm text-cyan-400 mt-2">
            {t('compare.maxChannels', { max: maxChannels })}
          </p>
        </div>

        {/* Channel inputs */}
        <div className="space-y-4 mb-8">
          {channels.map((channel, index) => (
            <div key={channel.id} className="flex items-center gap-3">
              <span className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full text-white text-sm font-bold">
                {index + 1}
              </span>
              <input
                type="url"
                value={channel.url}
                onChange={(e) => updateChannelUrl(channel.id, e.target.value)}
                placeholder="https://youtube.com/@channel"
                className="flex-1 px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-cyan-500 transition-colors"
                disabled={comparing}
              />
              {channels.length > 2 && (
                <button
                  onClick={() => removeChannel(channel.id)}
                  className="p-2 text-zinc-500 hover:text-red-400 transition-colors"
                  disabled={comparing}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
              {channel.error && (
                <span className="text-sm text-red-400">{channel.error}</span>
              )}
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-4 mb-8">
          {channels.length < maxChannels && (
            <button
              onClick={addChannel}
              disabled={comparing}
              className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-xl text-zinc-300 transition-colors disabled:opacity-50"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              {t('compare.addChannel')}
            </button>
          )}

          <button
            onClick={handleCompare}
            disabled={comparing || channels.some((c) => !c.url.trim())}
            className="inline-flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-medium rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {comparing ? (
              <>
                <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                {t('compare.analyzing')}
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                {t('compare.analyze')}
              </>
            )}
          </button>
        </div>

        {/* Results */}
        {showResults && validResults.length >= 2 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold text-zinc-100 mb-6">
              {t('compare.results')}
            </h2>

            {/* Channel cards */}
            <div className={`grid gap-4 mb-8 ${validResults.length === 2 ? 'grid-cols-2' : validResults.length === 3 ? 'grid-cols-3' : validResults.length === 4 ? 'grid-cols-2 md:grid-cols-4' : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-5'}`}>
              {validResults.map((channel) => (
                <div
                  key={channel.id}
                  className="p-4 bg-zinc-800/50 border border-zinc-700/50 rounded-xl text-center"
                >
                  {channel.data?.thumbnailUrl && (
                    <img
                      src={channel.data.thumbnailUrl}
                      alt={channel.data.title}
                      className="w-16 h-16 rounded-full mx-auto mb-3"
                    />
                  )}
                  <h3 className="font-semibold text-zinc-100 truncate">
                    {channel.data?.title}
                  </h3>
                </div>
              ))}
            </div>

            {/* Comparison table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-zinc-700">
                    <th className="text-left py-3 px-4 text-zinc-400 font-medium">
                      {t('compare.metrics')}
                    </th>
                    {validResults.map((channel) => (
                      <th key={channel.id} className="text-center py-3 px-4 text-zinc-400 font-medium">
                        {channel.data?.title}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-zinc-800">
                    <td className="py-3 px-4 text-zinc-300">Subscribers</td>
                    {validResults.map((channel) => (
                      <td key={channel.id} className="text-center py-3 px-4 text-zinc-100 font-medium">
                        {formatNumber(channel.data?.subscriberCount || 0)}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-b border-zinc-800">
                    <td className="py-3 px-4 text-zinc-300">Videos</td>
                    {validResults.map((channel) => (
                      <td key={channel.id} className="text-center py-3 px-4 text-zinc-100 font-medium">
                        {formatNumber(channel.data?.videoCount || 0)}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-b border-zinc-800">
                    <td className="py-3 px-4 text-zinc-300">Total Views</td>
                    {validResults.map((channel) => (
                      <td key={channel.id} className="text-center py-3 px-4 text-zinc-100 font-medium">
                        {formatNumber(channel.data?.viewCount || 0)}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-b border-zinc-800">
                    <td className="py-3 px-4 text-zinc-300">Avg Views/Video</td>
                    {validResults.map((channel) => {
                      const avg = channel.data?.videoCount
                        ? Math.round(
                            (channel.data?.viewCount || 0) / channel.data.videoCount
                          )
                        : 0;
                      return (
                        <td key={channel.id} className="text-center py-3 px-4 text-zinc-100 font-medium">
                          {formatNumber(avg)}
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* No results message */}
        {showResults && validResults.length < 2 && (
          <div className="text-center py-12">
            <p className="text-zinc-400">{t('compare.minChannels')}</p>
          </div>
        )}
      </main>
    </div>
  );
}

function formatNumber(num: number): string {
  if (num >= 1_000_000_000) {
    return (num / 1_000_000_000).toFixed(1) + 'B';
  }
  if (num >= 1_000_000) {
    return (num / 1_000_000).toFixed(1) + 'M';
  }
  if (num >= 1_000) {
    return (num / 1_000).toFixed(1) + 'K';
  }
  return num.toLocaleString();
}

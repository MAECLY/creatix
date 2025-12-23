'use client';

import { useState, useEffect, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/client';
import { usePremium } from '@/contexts/PremiumContext';
import PremiumGate from '@/components/shared/premium/PremiumGate';
import FormCard from '@/components/shared/forms/FormCard';

interface ScheduledReport {
  id: string;
  channel_id: string;
  channel_title: string;
  channel_thumbnail: string | null;
  frequency: 'weekly' | 'monthly';
  enabled: boolean;
  last_sent: string | null;
  next_send: string;
}

interface ChannelFromHistory {
  channel_id: string;
  channel_title: string;
  channel_thumbnail: string | null;
}

type InputMode = 'history' | 'url';

export default function ScheduledReportsSection() {
  const t = useTranslations('profile');
  const { canUseFeature, loading: isPremiumLoading } = usePremium();

  const [reports, setReports] = useState<ScheduledReport[]>([]);
  const [channels, setChannels] = useState<ChannelFromHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // New report form
  const [inputMode, setInputMode] = useState<InputMode>('history');
  const [selectedChannel, setSelectedChannel] = useState('');
  const [channelUrl, setChannelUrl] = useState('');
  const [resolvedChannel, setResolvedChannel] = useState<ChannelFromHistory | null>(null);
  const [resolvingUrl, setResolvingUrl] = useState(false);
  const [selectedFrequency, setSelectedFrequency] = useState<'weekly' | 'monthly'>('weekly');
  const [showAddForm, setShowAddForm] = useState(false);

  const loadData = useCallback(async () => {
    const supabase = createClient();

    // Load existing scheduled reports
    const { data: reportsData } = await supabase
      .from('scheduled_reports')
      .select('*')
      .order('created_at', { ascending: false });

    if (reportsData) {
      setReports(reportsData as ScheduledReport[]);
    }

    // Load channels from search history
    const { data: historyData } = await supabase
      .from('search_history')
      .select('channel_id, channel_title, thumbnail_url')
      .order('searched_at', { ascending: false })
      .limit(20);

    if (historyData) {
      // Dedupe channels
      const uniqueChannels = new Map<string, ChannelFromHistory>();
      historyData.forEach((item) => {
        if (!uniqueChannels.has(item.channel_id)) {
          uniqueChannels.set(item.channel_id, {
            channel_id: item.channel_id,
            channel_title: item.channel_title,
            channel_thumbnail: item.thumbnail_url,
          });
        }
      });
      setChannels(Array.from(uniqueChannels.values()));
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      if (!isPremiumLoading && canUseFeature('scheduledReports')) {
        await loadData();
      } else if (!isPremiumLoading && isMounted) {
        setLoading(false);
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [isPremiumLoading, canUseFeature, loadData]);

  const resolveChannelUrl = async () => {
    if (!channelUrl.trim()) return;

    setResolvingUrl(true);
    setError(null);
    setResolvedChannel(null);

    try {
      const response = await fetch(`/api/youtube/channel?url=${encodeURIComponent(channelUrl)}`);
      const data = await response.json();

      if (!response.ok || data.error) {
        setError(t('scheduledReports.invalidUrl'));
        return;
      }

      setResolvedChannel({
        channel_id: data.channelId,
        channel_title: data.title,
        channel_thumbnail: data.thumbnail,
      });
    } catch {
      setError(t('scheduledReports.invalidUrl'));
    } finally {
      setResolvingUrl(false);
    }
  };

  const handleAddReport = async () => {
    let channel: ChannelFromHistory | null = null;

    if (inputMode === 'history') {
      if (!selectedChannel) return;
      channel = channels.find((c) => c.channel_id === selectedChannel) || null;
    } else {
      channel = resolvedChannel;
    }

    if (!channel) return;

    setSaving(true);
    setError(null);

    const supabase = createClient();
    const now = new Date();
    const nextSend =
      selectedFrequency === 'weekly'
        ? new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
        : new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const { error: insertError } = await supabase.from('scheduled_reports').insert({
      channel_id: channel.channel_id,
      channel_title: channel.channel_title,
      channel_thumbnail: channel.channel_thumbnail,
      frequency: selectedFrequency,
      enabled: true,
      next_send: nextSend.toISOString(),
    });

    if (insertError) {
      if (insertError.code === '23505') {
        setError(t('scheduledReports.duplicateError'));
      } else {
        setError(insertError.message);
      }
    } else {
      setShowAddForm(false);
      setSelectedChannel('');
      setChannelUrl('');
      setResolvedChannel(null);
      loadData();
    }

    setSaving(false);
  };

  const handleToggleReport = async (reportId: string, enabled: boolean) => {
    const supabase = createClient();

    await supabase.from('scheduled_reports').update({ enabled }).eq('id', reportId);

    setReports((prev) => prev.map((r) => (r.id === reportId ? { ...r, enabled } : r)));
  };

  const handleDeleteReport = async (reportId: string) => {
    if (!confirm(t('scheduledReports.deleteConfirm'))) return;

    const supabase = createClient();

    await supabase.from('scheduled_reports').delete().eq('id', reportId);

    setReports((prev) => prev.filter((r) => r.id !== reportId));
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  // Check if user has VIP access
  if (isPremiumLoading) {
    return (
      <FormCard title={t('scheduledReports.title')} description={t('scheduledReports.description')}>
        <div className="flex items-center justify-center py-8">
          <div className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </FormCard>
    );
  }

  if (!canUseFeature('scheduledReports')) {
    return (
      <FormCard title={t('scheduledReports.title')} description={t('scheduledReports.description')}>
        <PremiumGate requiredTier="vip" feature="scheduledReports">
          <div className="text-center py-8 text-zinc-400">{t('scheduledReports.vipRequired')}</div>
        </PremiumGate>
      </FormCard>
    );
  }

  return (
    <FormCard title={t('scheduledReports.title')} description={t('scheduledReports.description')}>
      {loading ? (
        <div className="flex items-center justify-center py-8">
          <div className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-4">
          {/* Existing Reports */}
          {reports.length > 0 && (
            <div className="space-y-3">
              {reports.map((report) => (
                <div
                  key={report.id}
                  className={`flex items-center gap-3 p-3 rounded-xl border ${
                    report.enabled
                      ? 'bg-zinc-800/50 border-zinc-700'
                      : 'bg-zinc-900/50 border-zinc-800 opacity-60'
                  }`}
                >
                  {/* Channel Thumbnail */}
                  <div className="flex-shrink-0 w-10 h-10 bg-zinc-700 rounded-full overflow-hidden relative">
                    {report.channel_thumbnail ? (
                      <Image
                        src={report.channel_thumbnail}
                        alt={report.channel_title}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-zinc-500">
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
                            d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                          />
                        </svg>
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-white truncate">
                      {report.channel_title}
                    </h4>
                    <div className="flex items-center gap-2 text-xs text-zinc-500">
                      <span
                        className={`px-1.5 py-0.5 rounded ${
                          report.frequency === 'weekly'
                            ? 'bg-blue-500/10 text-blue-400'
                            : 'bg-purple-500/10 text-purple-400'
                        }`}
                      >
                        {t(`scheduledReports.${report.frequency}`)}
                      </span>
                      <span>
                        {t('scheduledReports.nextSend')}: {formatDate(report.next_send)}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    {/* Toggle */}
                    <button
                      onClick={() => handleToggleReport(report.id, !report.enabled)}
                      className={`relative w-10 h-6 rounded-full transition-colors ${
                        report.enabled ? 'bg-purple-500' : 'bg-zinc-700'
                      }`}
                    >
                      <span
                        className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                          report.enabled ? 'translate-x-4' : ''
                        }`}
                      />
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => handleDeleteReport(report.id)}
                      className="p-2 text-zinc-500 hover:text-red-400 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add New Report Form */}
          {showAddForm ? (
            <div className="p-4 bg-zinc-800/50 rounded-xl border border-zinc-700 space-y-4">
              <h4 className="text-sm font-medium text-white">{t('scheduledReports.addNew')}</h4>

              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
                  {error}
                </div>
              )}

              {/* Input Mode Toggle */}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setInputMode('history');
                    setResolvedChannel(null);
                    setChannelUrl('');
                  }}
                  className={`flex-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    inputMode === 'history'
                      ? 'bg-purple-500 text-white'
                      : 'bg-zinc-700 text-zinc-300 hover:bg-zinc-600'
                  }`}
                >
                  {t('scheduledReports.fromHistory')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setInputMode('url');
                    setSelectedChannel('');
                  }}
                  className={`flex-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    inputMode === 'url'
                      ? 'bg-purple-500 text-white'
                      : 'bg-zinc-700 text-zinc-300 hover:bg-zinc-600'
                  }`}
                >
                  {t('scheduledReports.enterUrl')}
                </button>
              </div>

              {/* Channel Select (History Mode) */}
              {inputMode === 'history' && (
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    {t('scheduledReports.selectChannel')}
                  </label>
                  {channels.length > 0 ? (
                    <select
                      value={selectedChannel}
                      onChange={(e) => setSelectedChannel(e.target.value)}
                      className="w-full px-3 py-2 bg-zinc-700 border border-zinc-600 rounded-lg text-white focus:outline-none focus:border-purple-500"
                    >
                      <option value="">{t('scheduledReports.selectPlaceholder')}</option>
                      {channels.map((channel) => (
                        <option key={channel.channel_id} value={channel.channel_id}>
                          {channel.channel_title}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <p className="text-sm text-zinc-500 py-2">{t('scheduledReports.noHistory')}</p>
                  )}
                </div>
              )}

              {/* URL Input (URL Mode) */}
              {inputMode === 'url' && (
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    {t('scheduledReports.channelUrl')}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={channelUrl}
                      onChange={(e) => {
                        setChannelUrl(e.target.value);
                        setResolvedChannel(null);
                      }}
                      placeholder={t('scheduledReports.urlPlaceholder')}
                      className="flex-1 px-3 py-2 bg-zinc-700 border border-zinc-600 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
                    />
                    <button
                      type="button"
                      onClick={resolveChannelUrl}
                      disabled={!channelUrl.trim() || resolvingUrl}
                      className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {resolvingUrl ? t('scheduledReports.resolving') : t('scheduledReports.verify')}
                    </button>
                  </div>
                  {resolvedChannel && (
                    <div className="mt-2 p-2 bg-green-500/10 border border-green-500/30 rounded-lg flex items-center gap-2">
                      {resolvedChannel.channel_thumbnail && (
                        <Image
                          src={resolvedChannel.channel_thumbnail}
                          alt={resolvedChannel.channel_title}
                          width={24}
                          height={24}
                          className="rounded-full"
                          unoptimized
                        />
                      )}
                      <span className="text-sm text-green-400">{resolvedChannel.channel_title}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Frequency Select */}
              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  {t('scheduledReports.frequency')}
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedFrequency('weekly')}
                    className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      selectedFrequency === 'weekly'
                        ? 'bg-purple-500 text-white'
                        : 'bg-zinc-700 text-zinc-300 hover:bg-zinc-600'
                    }`}
                  >
                    {t('scheduledReports.weekly')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedFrequency('monthly')}
                    className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      selectedFrequency === 'monthly'
                        ? 'bg-purple-500 text-white'
                        : 'bg-zinc-700 text-zinc-300 hover:bg-zinc-600'
                    }`}
                  >
                    {t('scheduledReports.monthly')}
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setShowAddForm(false);
                    setError(null);
                    setResolvedChannel(null);
                    setChannelUrl('');
                  }}
                  className="flex-1 px-4 py-2 bg-zinc-700 text-zinc-300 rounded-lg hover:bg-zinc-600 transition-colors"
                >
                  {t('cancel')}
                </button>
                <button
                  onClick={handleAddReport}
                  disabled={(inputMode === 'history' ? !selectedChannel : !resolvedChannel) || saving}
                  className="flex-1 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {saving ? t('saving') : t('scheduledReports.add')}
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowAddForm(true)}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-zinc-800/50 border border-dashed border-zinc-600 rounded-xl text-zinc-400 hover:text-white hover:border-purple-500 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              {t('scheduledReports.addNew')}
            </button>
          )}

          {/* Empty State */}
          {reports.length === 0 && !showAddForm && (
            <p className="text-center text-sm text-zinc-500 py-4">
              {t('scheduledReports.noReports')}
            </p>
          )}
        </div>
      )}
    </FormCard>
  );
}

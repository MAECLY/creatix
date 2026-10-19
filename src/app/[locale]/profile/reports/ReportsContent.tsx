'use client';

import { useCallback, useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useProfileContext } from '../ProfileLayoutClient';
import FormCard from '@/components/shared/forms/FormCard';
import { FormMessage } from '@/components/auth/AuthShell';
import { csrfFetch } from '@/lib/auth/api';

type Frequency = 'weekly' | 'monthly';

interface ReportItem {
  channelId: string;
  title: string;
  frequency: Frequency;
  locale: 'es' | 'en';
  nextSendAt: string;
  lastSentAt: string | null;
}

type Status = { kind: 'error' | 'success'; text: string } | null;

const inputClass =
  'w-full px-4 py-3 bg-zinc-700/50 border border-zinc-600 rounded-xl text-zinc-200 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20';
const primaryButton =
  'px-4 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-sm font-semibold rounded-xl hover:opacity-90 disabled:opacity-50 transition-opacity';
const secondaryButton =
  'px-3 py-2 bg-zinc-700 text-zinc-200 text-sm font-medium rounded-xl hover:bg-zinc-600 disabled:opacity-50 transition-colors';

const ERROR_KEYS: Record<string, string> = {
  invalid_channel: 'invalidChannel',
  channel_not_found: 'channelNotFound',
  limit_reached: 'limitReached',
  already_subscribed: 'alreadySubscribed',
  email_not_verified: 'verifyRequired',
  daily_limit_reached: 'rateLimited',
  reports_unavailable: 'unavailable',
  service_unavailable: 'unavailable',
  youtube_unavailable: 'unavailable',
};

/** Scheduled email reports: add a channel (URL or @handle), pick weekly/monthly, remove. */
export default function ReportsContent() {
  const t = useTranslations('profile.reports');
  const locale = useLocale();
  const { user } = useProfileContext();

  const [items, setItems] = useState<ReportItem[]>([]);
  const [limit, setLimit] = useState(3);
  const [loading, setLoading] = useState(true);
  const [channel, setChannel] = useState('');
  const [frequency, setFrequency] = useState<Frequency>('weekly');
  const [adding, setAdding] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>(null);

  const errorText = useCallback(
    (code: string | undefined) => {
      const key = (code && ERROR_KEYS[code]) || 'error';
      return key === 'limitReached' ? t('limitReached', { max: limit }) : t(key);
    },
    [t, limit],
  );

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/reports', { credentials: 'same-origin', cache: 'no-store' });
      const data = (await res.json().catch(() => ({}))) as { subscriptions?: ReportItem[]; limit?: number; error?: string };
      if (!res.ok) {
        setStatus({ kind: 'error', text: errorText(data.error) });
        return;
      }
      setItems(data.subscriptions ?? []);
      if (data.limit) setLimit(data.limit);
    } catch {
      setStatus({ kind: 'error', text: t('error') });
    } finally {
      setLoading(false);
    }
  }, [errorText, t]);

  useEffect(() => {
    void load();
    // Load once on mount; `load` only changes with the locale messages.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const formatDate = (iso: string) =>
    new Intl.DateTimeFormat(locale === 'es' ? 'es-ES' : 'en-US', { dateStyle: 'medium', timeZone: 'UTC' }).format(
      new Date(iso),
    );

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!channel.trim()) {
      setStatus({ kind: 'error', text: t('invalidChannel') });
      return;
    }
    setAdding(true);
    setStatus(null);
    try {
      const res = await csrfFetch('/api/reports', { method: 'POST', body: { channel: channel.trim(), frequency, locale } });
      const data = (await res.json().catch(() => ({}))) as { subscription?: ReportItem; error?: string };
      if (!res.ok || !data.subscription) {
        setStatus({ kind: 'error', text: errorText(data.error) });
        return;
      }
      setItems((prev) => [...prev, data.subscription!]);
      setChannel('');
      setStatus({ kind: 'success', text: t('added') });
    } catch {
      setStatus({ kind: 'error', text: t('error') });
    } finally {
      setAdding(false);
    }
  };

  const changeFrequency = async (item: ReportItem, next: Frequency) => {
    setBusyId(item.channelId);
    setStatus(null);
    try {
      const res = await csrfFetch('/api/reports', {
        method: 'PATCH',
        body: { channelId: item.channelId, frequency: next, locale },
      });
      const data = (await res.json().catch(() => ({}))) as { subscription?: ReportItem; error?: string };
      if (!res.ok || !data.subscription) {
        setStatus({ kind: 'error', text: errorText(data.error) });
        return;
      }
      setItems((prev) => prev.map((i) => (i.channelId === item.channelId ? data.subscription! : i)));
      setStatus({ kind: 'success', text: t('updated') });
    } catch {
      setStatus({ kind: 'error', text: t('error') });
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (item: ReportItem) => {
    if (!window.confirm(t('removeConfirm', { channel: item.title }))) return;
    setBusyId(item.channelId);
    setStatus(null);
    try {
      const res = await csrfFetch(`/api/reports?channelId=${encodeURIComponent(item.channelId)}`, { method: 'DELETE' });
      if (!res.ok && res.status !== 404) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setStatus({ kind: 'error', text: errorText(data.error) });
        return;
      }
      setItems((prev) => prev.filter((i) => i.channelId !== item.channelId));
      setStatus({ kind: 'success', text: t('removed') });
    } catch {
      setStatus({ kind: 'error', text: t('error') });
    } finally {
      setBusyId(null);
    }
  };

  const atLimit = items.length >= limit;

  return (
    <div className="space-y-6">
      <FormCard title={t('title')} description={t('description', { max: limit })}>
        {!user.emailVerified && (
          <div className="mb-4">
            <FormMessage kind="error">{t('verifyRequired')}</FormMessage>
          </div>
        )}
        <form onSubmit={add} className="space-y-4" data-testid="report-form">
          <div>
            <label htmlFor="reportChannel" className="block text-sm font-medium text-zinc-300 mb-2">
              {t('channelLabel')}
            </label>
            <input
              id="reportChannel"
              name="channel"
              value={channel}
              onChange={(e) => setChannel(e.target.value)}
              placeholder={t('channelPlaceholder')}
              maxLength={300}
              autoComplete="off"
              className={inputClass}
              disabled={!user.emailVerified || atLimit}
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
            <div className="sm:w-48">
              <label htmlFor="reportFrequency" className="block text-sm font-medium text-zinc-300 mb-2">
                {t('frequencyLabel')}
              </label>
              <select
                id="reportFrequency"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as Frequency)}
                className={inputClass}
                disabled={!user.emailVerified || atLimit}
              >
                <option value="weekly">{t('weekly')}</option>
                <option value="monthly">{t('monthly')}</option>
              </select>
            </div>
            <button type="submit" disabled={adding || !user.emailVerified || atLimit} className={primaryButton}>
              {adding ? t('adding') : t('add')}
            </button>
          </div>
          {atLimit && <p className="text-sm text-zinc-400">{t('limitReached', { max: limit })}</p>}
        </form>
        {status && (
          <div className="mt-4" data-testid="report-status">
            <FormMessage kind={status.kind}>{status.text}</FormMessage>
          </div>
        )}
      </FormCard>

      <FormCard title={t('listTitle')}>
        {loading ? (
          <p className="text-zinc-400 text-sm">{t('loading')}</p>
        ) : items.length === 0 ? (
          <p className="text-zinc-400 text-sm" data-testid="reports-empty">
            {t('empty')}
          </p>
        ) : (
          <ul className="divide-y divide-zinc-700/50" data-testid="reports-list">
            {items.map((item) => (
              <li key={item.channelId} className="py-4 flex flex-col sm:flex-row sm:items-center gap-3" data-testid="report-item">
                <div className="flex-1 min-w-0">
                  <a
                    href={`https://www.youtube.com/channel/${item.channelId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-zinc-100 font-medium hover:text-cyan-400 truncate block"
                  >
                    {item.title}
                  </a>
                  <p className="text-xs text-zinc-400 mt-1">
                    {t('nextSend', { date: formatDate(item.nextSendAt) })}
                    {' · '}
                    {item.lastSentAt ? t('lastSent', { date: formatDate(item.lastSentAt) }) : t('neverSent')}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    aria-label={t('frequencyLabel')}
                    value={item.frequency}
                    onChange={(e) => void changeFrequency(item, e.target.value as Frequency)}
                    disabled={busyId === item.channelId}
                    className="px-3 py-2 bg-zinc-700/50 border border-zinc-600 rounded-xl text-zinc-200 text-sm"
                  >
                    <option value="weekly">{t('weekly')}</option>
                    <option value="monthly">{t('monthly')}</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => void remove(item)}
                    disabled={busyId === item.channelId}
                    className={`${secondaryButton} hover:bg-red-500/20 hover:text-red-400`}
                  >
                    {t('remove')}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <p className="text-xs text-zinc-500 mt-4">{t('privacyNote')}</p>
      </FormCard>
    </div>
  );
}

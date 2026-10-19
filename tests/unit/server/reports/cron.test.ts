import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EMAIL_REPORT_DAILY_LIMIT } from '@/config/limits';
import type { ReportCronDeps } from '@/server/reports/cron';
import type { YouTubeChannel } from '@/server/youtube/client';

/**
 * The report job on the memory stores, with YouTube, the owner lookup and the
 * mailer injected.
 */

const NOW = new Date('2026-10-19T14:00:00.000Z');
const DUE = new Date('2026-10-19T00:00:00.000Z');

const channel = (id: string, extra: Partial<YouTubeChannel> = {}): YouTubeChannel => ({
  id,
  title: `Channel ${id}`,
  thumbnail: null,
  uploadsPlaylistId: `UU${id}`,
  subscriberCount: 1000,
  viewCount: 50_000,
  videoCount: 10,
  ...extra,
});

async function setup() {
  vi.resetModules();
  const data = await import('@/server/data');
  const cron = await import('@/server/reports/cron');
  const send = vi.fn<ReportCronDeps['send']>(async () => ({ ok: true, id: 'email_1', transport: 'resend' }));
  const fetchChannels = vi.fn<ReportCronDeps['fetchChannels']>(async (ids) => new Map(ids.map((id) => [id, channel(id)])));
  const fetchTopRecentVideos = vi.fn<ReportCronDeps['fetchTopRecentVideos']>(async () => [
    { id: 'v1', title: 'Top', publishedAt: null, viewCount: 99 },
  ]);
  const lookupOwner = vi.fn<ReportCronDeps['lookupOwner']>(async (uid) => ({ email: `${uid}@example.com`, emailVerified: true }));
  const deps = { now: NOW, send, fetchChannels, fetchTopRecentVideos, lookupOwner, appUrl: 'https://creatix.example' };
  const subscribe = (uid: string, channelId: string, frequency: 'weekly' | 'monthly' = 'weekly', nextSendAt = DUE) =>
    data.reports.add(uid, { channelId, title: `Old title ${channelId}`, frequency, locale: 'en', nextSendAt });
  return { data, cron, deps, send, fetchChannels, lookupOwner, subscribe };
}

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

describe('runReportCron', () => {
  it('sends due reports with unsubscribe headers and schedules the next one', async () => {
    const { data, cron, deps, send, fetchChannels, subscribe } = await setup();
    await subscribe('u1', 'UCa');
    await subscribe('u2', 'UCb', 'monthly');
    await subscribe('u3', 'UCc', 'weekly', new Date('2026-10-20T00:00:00Z')); // not due yet

    const summary = await cron.runReportCron(deps);
    expect(summary).toMatchObject({ due: 2, sent: 2, deferred: 0, failed: 0 });
    // One channels.list call for every channel of the run.
    expect(fetchChannels).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledTimes(2);

    const message = send.mock.calls[0][0] as unknown as { to: string; headers: Record<string, string>; idempotencyKey: string; html: string };
    expect(message.to).toBe('u1@example.com');
    expect(message.headers['List-Unsubscribe']).toMatch(/^<https:\/\/creatix\.example\/api\/reports\/unsubscribe\?token=[A-Za-z0-9_-]{43}&lang=en>$/);
    expect(message.headers['List-Unsubscribe-Post']).toBe('List-Unsubscribe=One-Click');
    expect(message.idempotencyKey).toBe('report-u1-UCa-20261019');

    const [weekly] = await data.reports.list('u1');
    expect(weekly.lastSentAt).toBe(NOW.toISOString());
    expect(weekly.nextSendAt).toBe('2026-10-26T00:00:00.000Z');
    expect(weekly.snapshot).toEqual({ subscriberCount: 1000, viewCount: 50_000, videoCount: 10, capturedAt: NOW.toISOString() });
    // The stored title is refreshed from channels.list with every report.
    expect(weekly.title).toBe(channel('UCa').title);
    const [monthly] = await data.reports.list('u2');
    expect(monthly.nextSendAt).toBe('2026-11-19T00:00:00.000Z');

    // The token in the email unsubscribes; only its hash was stored.
    const token = /token=([A-Za-z0-9_-]{43})/.exec(message.headers['List-Unsubscribe'])![1];
    const { hashUnsubscribeToken } = await import('@/server/reports/tokens');
    expect((await data.reports.findByTokenHash(hashUnsubscribeToken(token)))?.channelId).toBe('UCa');
  });

  it('defers what is over the report budget to the next day', async () => {
    const { data, cron, deps, send, subscribe } = await setup();
    // Use up all but 2 of today's report bucket.
    for (let i = 0; i < EMAIL_REPORT_DAILY_LIMIT - 2; i++) {
      await data.usage.checkAndIncrement({ kind: 'global', id: 'resend-report' }, EMAIL_REPORT_DAILY_LIMIT, 'emailReport');
    }
    for (const id of ['UCa', 'UCb', 'UCc', 'UCd']) await subscribe(`user-${id}`, id);

    const summary = await cron.runReportCron(deps);
    expect(summary).toMatchObject({ budget: 2, due: 4, sent: 2, deferred: 2 });
    expect(send).toHaveBeenCalledTimes(2);
    const deferred = (await Promise.all(['UCc', 'UCd'].map((id) => data.reports.list(`user-${id}`)))).flat();
    for (const sub of deferred) {
      expect(sub.nextSendAt).toBe('2026-10-20T00:00:00.000Z');
      expect(sub.lastSentAt).toBeNull();
    }
  });

  it('sends nothing (and calls no API) when the budget is used up', async () => {
    const { data, cron, deps, send, fetchChannels, subscribe } = await setup();
    for (let i = 0; i < EMAIL_REPORT_DAILY_LIMIT; i++) {
      await data.usage.checkAndIncrement({ kind: 'global', id: 'resend-report' }, EMAIL_REPORT_DAILY_LIMIT, 'emailReport');
    }
    await subscribe('u1', 'UCa');
    expect(await cron.runReportCron(deps)).toMatchObject({ budget: 0, sent: 0, deferred: 1 });
    expect(fetchChannels).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
  });

  it('stops and defers the rest when the mailer refuses for quota mid-run', async () => {
    const { data, cron, deps, send, subscribe } = await setup();
    send.mockResolvedValueOnce({ ok: true, id: 'a', transport: 'resend' }).mockResolvedValue({ ok: false, reason: 'quota', definite: true } as never);
    for (const id of ['UCa', 'UCb', 'UCc']) await subscribe(`user-${id}`, id);
    const summary = await cron.runReportCron(deps);
    expect(summary).toMatchObject({ sent: 1, deferred: 2 });
    expect(send).toHaveBeenCalledTimes(2);
    expect((await data.reports.list('user-UCc'))[0].nextSendAt).toBe('2026-10-20T00:00:00.000Z');
  });

  it('retries a definite failure tomorrow and keeps the schedule after an uncertain one', async () => {
    const { data, cron, deps, send, subscribe } = await setup();
    send
      .mockResolvedValueOnce({ ok: false, reason: 'error', definite: true } as never)
      .mockResolvedValueOnce({ ok: false, reason: 'error', definite: false } as never);
    await subscribe('u1', 'UCa');
    await subscribe('u2', 'UCb');
    expect(await cron.runReportCron(deps)).toMatchObject({ sent: 0, failed: 2 });
    expect((await data.reports.list('u1'))[0].nextSendAt).toBe('2026-10-20T00:00:00.000Z');
    expect((await data.reports.list('u2'))[0].nextSendAt).toBe('2026-10-26T00:00:00.000Z');
  });

  it('skips unverified owners, removes orphans and skips vanished channels', async () => {
    const { data, cron, deps, send, lookupOwner, fetchChannels, subscribe } = await setup();
    await subscribe('unverified', 'UCa');
    await subscribe('gone', 'UCb');
    await subscribe('u3', 'UCdeleted');
    lookupOwner.mockImplementation(async (uid: string) =>
      uid === 'gone' ? null : { email: `${uid}@example.com`, emailVerified: uid !== 'unverified' },
    );
    fetchChannels.mockImplementation(async (ids: readonly string[]) => new Map(ids.filter((id) => id !== 'UCdeleted').map((id) => [id, channel(id)])));

    const summary = await cron.runReportCron(deps);
    expect(summary).toMatchObject({ sent: 0, skipped: 2, removed: 1 });
    expect(send).not.toHaveBeenCalled();
    expect(await data.reports.list('gone')).toEqual([]);
    const [unverified] = await data.reports.list('unverified');
    expect(unverified.nextSendAt).toBe('2026-10-26T00:00:00.000Z');
    // Skipped ones still refresh the API-sourced title (or drop it when the channel is gone).
    expect(unverified.title).toBe(channel('UCa').title);
    expect((await data.reports.list('u3'))[0].title).toBe('UCdeleted');
  });

  it('defers everything when YouTube is unavailable', async () => {
    const { data, cron, deps, send, fetchChannels, subscribe } = await setup();
    fetchChannels.mockRejectedValue(new Error('quotaExceeded'));
    await subscribe('u1', 'UCa');
    expect(await cron.runReportCron(deps)).toMatchObject({ sent: 0, deferred: 1, error: 'youtube_unavailable' });
    expect(send).not.toHaveBeenCalled();
    expect((await data.reports.list('u1'))[0].nextSendAt).toBe('2026-10-20T00:00:00.000Z');
  });

  it('uses deltas only with a snapshot at most 30 days old', async () => {
    const { data, cron, deps, send, subscribe } = await setup();
    await subscribe('u1', 'UCa');
    await subscribe('u2', 'UCb', 'monthly');
    const recent = new Date(NOW.getTime() - 7 * 86_400_000);
    const old = new Date(NOW.getTime() - 31 * 86_400_000);
    await data.reports.markSent('u1', 'UCa', {
      lastSentAt: recent,
      nextSendAt: DUE,
      snapshot: { subscriberCount: 900, viewCount: 40_000, videoCount: 9, capturedAt: recent.toISOString() },
    });
    await data.reports.markSent('u2', 'UCb', {
      lastSentAt: old,
      nextSendAt: DUE,
      snapshot: { subscriberCount: 900, viewCount: 40_000, videoCount: 9, capturedAt: old.toISOString() },
    });

    await cron.runReportCron(deps);
    const [weeklyMail, monthlyMail] = send.mock.calls.map((c) => (c as unknown as [{ text: string }])[0].text);
    expect(weeklyMail).toContain('Subscribers: 1,000 (+100)');
    expect(monthlyMail).toContain('Subscribers: 1,000');
    expect(monthlyMail).not.toContain('(+100)');
    expect(monthlyMail).toContain('30 days');
  });

  it('does not send a subscription another run already claimed', async () => {
    const { data, cron, deps, send, subscribe } = await setup();
    await subscribe('u1', 'UCa');
    const [sub] = await data.reports.listDue(NOW, 10);
    expect(await data.reports.claim('u1', 'UCa', sub.nextSendAt, new Date(NOW.getTime() + 3_600_000), 'h')).toBe(true);
    // The listing still had the old nextSendAt: simulate a second run racing on it.
    const listDue = vi.spyOn(data.reports, 'listDue').mockResolvedValue([sub]);
    expect(await cron.runReportCron(deps)).toMatchObject({ sent: 0, skipped: 1 });
    expect(send).not.toHaveBeenCalled();
    listDue.mockRestore();
  });
});

describe('reportUrls', () => {
  it('builds the analyze, unsubscribe and manage links', async () => {
    const { reportUrls } = await import('@/server/reports/cron');
    const urls = reportUrls('https://x.example/', { channelId: 'UCa', locale: 'es' }, 'tok');
    expect(urls.analyzeUrl).toContain('/es/tools/channel-analyzer?url=');
    expect(urls).toEqual({
      analyzeUrl: 'https://x.example/es/tools/channel-analyzer?url=https%3A%2F%2Fwww.youtube.com%2Fchannel%2FUCa',
      unsubscribeUrl: 'https://x.example/api/reports/unsubscribe?token=tok&lang=es',
      manageUrl: 'https://x.example/es/profile/reports',
    });
  });
});

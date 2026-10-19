import { REPORT_CRON_MAX_DUE, REPORT_RECENT_UPLOADS, REPORT_TOP_VIDEOS } from '@/config/limits';
import { renderReportEmail } from '@/emails/report';
import { getAppUrl } from '@/lib/app-url';
import { reports, usage, type ReportSubscription } from '@/server/data';
import { EMAIL_GUARD_SUBJECTS, sendEmail, type OutgoingEmail, type SendResult } from '@/server/email/send';
import {
  fetchChannels as fetchChannelsFromYouTube,
  fetchTopRecentVideos as fetchTopRecentVideosFromYouTube,
  isYouTubeConfigured,
  type YouTubeChannel,
  type YouTubeVideoSummary,
} from '@/server/youtube/client';
import { allocate, reportBudget } from './budget';
import { deferredSendAt, nextSendAfter, REPORT_CLAIM_LEASE_MS } from './schedule';
import { computeDeltas, toSnapshot } from './snapshot';
import { createUnsubscribeToken, hashUnsubscribeToken } from './tokens';

/**
 * The daily report job behind `/api/cron/reports`:
 *
 * 1. Reads the remaining report budget (`reportBudget`: report bucket, global
 *    daily and monthly guards).
 * 2. Lists up to `REPORT_CRON_MAX_DUE` due subscriptions (`nextSendAt <= now`,
 *    oldest first). The first `budget` are sent; the rest are deferred to the
 *    next UTC day, so auth emails are never starved.
 * 3. Fetches the current statistics with `channels.list` (1 unit per 50
 *    channels) and, per channel, the most viewed recent uploads
 *    (`playlistItems.list` + `videos.list`, 2 units).
 * 4. Per subscription: checks the owner still exists with a verified email,
 *    claims it (lease + new unsubscribe token hash), sends the email with
 *    `List-Unsubscribe` headers, then stores the new single snapshot and the
 *    next send date. A refused send (budget) defers it and every remaining one.
 */

export interface ReportOwner {
  email: string | null;
  emailVerified: boolean;
}

export interface ReportCronDeps {
  now: Date;
  /** `null` when the user no longer exists. Throws when the lookup cannot run. */
  lookupOwner(uid: string): Promise<ReportOwner | null>;
  fetchChannels(ids: readonly string[]): Promise<Map<string, YouTubeChannel>>;
  fetchTopRecentVideos(uploadsPlaylistId: string): Promise<YouTubeVideoSummary[]>;
  send(message: OutgoingEmail): Promise<SendResult>;
  appUrl: string;
}

export interface ReportCronSummary {
  budget: number;
  due: number;
  sent: number;
  deferred: number;
  skipped: number;
  failed: number;
  removed: number;
  error?: string;
}

async function defaultLookupOwner(uid: string): Promise<ReportOwner | null> {
  const { getAdminAuth } = await import('@/server/firebase/admin');
  try {
    const user = await getAdminAuth().getUser(uid);
    return { email: user.email ?? null, emailVerified: user.emailVerified };
  } catch (error) {
    if ((error as { code?: string })?.code === 'auth/user-not-found') return null;
    throw error;
  }
}

function defaultDeps(now: Date): ReportCronDeps {
  return {
    now,
    lookupOwner: defaultLookupOwner,
    fetchChannels: fetchChannelsFromYouTube,
    fetchTopRecentVideos: (playlist) => fetchTopRecentVideosFromYouTube(playlist, REPORT_RECENT_UPLOADS, REPORT_TOP_VIDEOS),
    send: (message) => sendEmail(message, 'report'),
    appUrl: getAppUrl(),
  };
}

/** Remaining report emails for today (see `reportBudget`). */
export async function currentReportBudget(): Promise<number> {
  const [reportsToday, allToday, allThisMonth] = await Promise.all([
    usage.peek(EMAIL_GUARD_SUBJECTS.report, 'emailReport'),
    usage.peek(EMAIL_GUARD_SUBJECTS.daily, 'email'),
    usage.peek(EMAIL_GUARD_SUBJECTS.monthly, 'emailMonth'),
  ]);
  return reportBudget({ reportsToday, allToday, allThisMonth });
}

export function reportUrls(appUrl: string, sub: Pick<ReportSubscription, 'channelId' | 'locale'>, token: string) {
  const base = appUrl.replace(/\/+$/, '');
  const channelUrl = `https://www.youtube.com/channel/${sub.channelId}`;
  return {
    // The channel analyzer reads `?url=` and analyzes on load (the home page does not).
    analyzeUrl: `${base}/${sub.locale}/tools/channel-analyzer?url=${encodeURIComponent(channelUrl)}`,
    unsubscribeUrl: `${base}/api/reports/unsubscribe?token=${encodeURIComponent(token)}&lang=${sub.locale}`,
    manageUrl: `${base}/${sub.locale}/profile/reports`,
  };
}

function utcDayKey(date: Date): string {
  return date.toISOString().slice(0, 10).replace(/-/g, '');
}

export async function runReportCron(
  overrides: Partial<ReportCronDeps> = {},
): Promise<ReportCronSummary> {
  const deps: ReportCronDeps = { ...defaultDeps(overrides.now ?? new Date()), ...overrides };
  const { now } = deps;
  const summary: ReportCronSummary = { budget: 0, due: 0, sent: 0, deferred: 0, skipped: 0, failed: 0, removed: 0 };
  const nextDay = deferredSendAt(now);

  summary.budget = await currentReportBudget();
  const due = await reports.listDue(now, REPORT_CRON_MAX_DUE);
  summary.due = due.length;
  if (due.length === 0) return summary;

  const defer = async (items: readonly ReportSubscription[]) => {
    for (const item of items) {
      await reports.reschedule(item.uid, item.channelId, nextDay);
      summary.deferred += 1;
    }
  };

  const allocation = allocate(due, summary.budget);
  await defer(allocation.defer);
  const toSend = allocation.send;
  if (toSend.length === 0) return summary;

  if (overrides.fetchChannels === undefined && !isYouTubeConfigured()) {
    summary.error = 'youtube_not_configured';
    await defer(toSend);
    return summary;
  }

  let channels: Map<string, YouTubeChannel>;
  try {
    channels = await deps.fetchChannels(toSend.map((s) => s.channelId));
  } catch (error) {
    console.error('[reports] channels.list failed; deferring:', error instanceof Error ? error.message : error);
    summary.error = 'youtube_unavailable';
    await defer(toSend);
    return summary;
  }

  const videosByChannel = new Map<string, Promise<YouTubeVideoSummary[]>>();
  const topVideos = (channel: YouTubeChannel) => {
    if (!channel.uploadsPlaylistId) return Promise.resolve([]);
    let pending = videosByChannel.get(channel.id);
    if (!pending) {
      pending = deps.fetchTopRecentVideos(channel.uploadsPlaylistId).catch((error) => {
        console.warn('[reports] recent videos unavailable:', error instanceof Error ? error.message : error);
        return [];
      });
      videosByChannel.set(channel.id, pending);
    }
    return pending;
  };

  for (let i = 0; i < toSend.length; i++) {
    const sub = toSend[i];
    const regular = nextSendAfter(now, sub.frequency);

    let owner: ReportOwner | null;
    try {
      owner = await deps.lookupOwner(sub.uid);
    } catch (error) {
      console.error('[reports] owner lookup failed; deferring:', error instanceof Error ? error.message : error);
      await defer([sub]);
      continue;
    }
    if (!owner) {
      // The account is gone (its data should already be): drop the orphan.
      await reports.clear(sub.uid);
      summary.removed += 1;
      continue;
    }
    // Skipped subscriptions still refresh the stored title (YouTube 30-day rule):
    // the current one, or the bare channel id when the channel is gone.
    const channel = channels.get(sub.channelId);
    if (!owner.email || !owner.emailVerified) {
      await reports.reschedule(sub.uid, sub.channelId, regular, channel?.title || sub.channelId);
      summary.skipped += 1;
      continue;
    }

    if (!channel) {
      await reports.reschedule(sub.uid, sub.channelId, regular, sub.channelId);
      summary.skipped += 1;
      continue;
    }

    const token = createUnsubscribeToken();
    const claimed = await reports.claim(
      sub.uid,
      sub.channelId,
      sub.nextSendAt,
      new Date(now.getTime() + REPORT_CLAIM_LEASE_MS),
      hashUnsubscribeToken(token),
    );
    if (!claimed) {
      summary.skipped += 1;
      continue;
    }

    const stats = { subscriberCount: channel.subscriberCount, viewCount: channel.viewCount, videoCount: channel.videoCount };
    const deltas = computeDeltas(stats, sub.snapshot, now);
    const urls = reportUrls(deps.appUrl, sub, token);
    const rendered = renderReportEmail({
      locale: sub.locale,
      frequency: sub.frequency,
      channel: { id: channel.id, title: channel.title },
      stats,
      deltas,
      noDeltaReason: sub.lastSentAt ? 'retention' : 'first',
      previousAt: deltas ? sub.snapshot?.capturedAt ?? null : null,
      topVideos: await topVideos(channel),
      ...urls,
    });

    const result = await deps.send({
      to: owner.email,
      ...rendered,
      headers: {
        'List-Unsubscribe': `<${urls.unsubscribeUrl}>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      },
      idempotencyKey: `report-${sub.uid}-${sub.channelId}-${utcDayKey(now)}`,
    });

    if (result.ok) {
      await reports.markSent(sub.uid, sub.channelId, {
        lastSentAt: now,
        nextSendAt: regular,
        snapshot: toSnapshot(stats, now),
        // Refresh the API-sourced title with every report (30-day YouTube data rule).
        title: channel.title,
      });
      summary.sent += 1;
      continue;
    }

    if (result.reason === 'quota') {
      // Budget used up meanwhile (e.g. auth emails): this one and the rest wait for tomorrow.
      await defer([sub, ...toSend.slice(i + 1)]);
      break;
    }

    summary.failed += 1;
    // A definite failure is retried tomorrow; an uncertain one (thrown, timeout)
    // may have been delivered, so it keeps its regular schedule.
    await reports.reschedule(sub.uid, sub.channelId, result.definite ? nextDay : regular);
  }

  return summary;
}

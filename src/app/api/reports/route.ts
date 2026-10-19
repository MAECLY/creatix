import { NextRequest, NextResponse } from 'next/server';
import { getDailyApiLimit, REPORTS_MAX_SUBSCRIPTIONS } from '@/config/limits';
import { checkCsrf } from '@/server/auth/csrf';
import { getCurrentUser, withFreshRecord } from '@/server/auth/session';
import { reports, usage, type ReportLocale, type ReportSubscription } from '@/server/data';
import { isValidChannelId } from '@/server/data/reports';
import { ChannelNotFoundError, parseChannelInput, resolveReportChannel } from '@/server/reports/channelInput';
import { firstSendAt, isReportFrequency, nextSendOnFrequencyChange } from '@/server/reports/schedule';
import { YouTubeNotConfiguredError } from '@/server/youtube/client';

/**
 * Signed-in user's report subscriptions (`reports/{uid}/channels`).
 *
 *   GET    /api/reports                                   list + limit
 *   POST   /api/reports   {channel, frequency, locale}    subscribe (verified email only)
 *   PATCH  /api/reports   {channelId, frequency, locale?} change the frequency (keeps the cadence)
 *   DELETE /api/reports?channelId=X                       unsubscribe
 *
 * Mutations pass the CSRF guard (same origin, JSON, double-submit token) and
 * verify the session cookie without the cache. The uid always comes from the
 * cookie, so a user can never reach another user's subscriptions. Adding a
 * channel can cost YouTube quota (handle lookup), so it counts against the
 * user's daily `api` allowance.
 */

const NO_STORE = { 'Cache-Control': 'no-store' } as const;
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: NO_STORE });
const unauthorized = () => json({ error: 'unauthorized' }, 401);

/** Public shape: no snapshot, no token hashes. */
function toPublic(sub: ReportSubscription) {
  return {
    channelId: sub.channelId,
    title: sub.title,
    frequency: sub.frequency,
    locale: sub.locale,
    nextSendAt: sub.nextSendAt,
    lastSentAt: sub.lastSentAt,
    createdAt: sub.createdAt,
  };
}

const toLocale = (value: unknown): ReportLocale => (value === 'en' ? 'en' : 'es');

function storeError(action: string, error: unknown) {
  console.error(`[reports] ${action} failed:`, (error as Error)?.message ?? error);
  return json({ error: 'reports_unavailable' }, 503);
}

async function authorizeMutation(request: NextRequest) {
  const csrfError = checkCsrf(request);
  if (csrfError) return { error: csrfError, user: null } as const;
  const user = await getCurrentUser(request);
  if (!user) return { error: unauthorized(), user: null } as const;
  return { error: null, user } as const;
}

export async function GET(request: NextRequest) {
  const user = await getCurrentUser(request);
  if (!user) return unauthorized();
  try {
    const list = await reports.list(user.uid);
    return json({ subscriptions: list.map(toPublic), limit: REPORTS_MAX_SUBSCRIPTIONS });
  } catch (error) {
    return storeError('list', error);
  }
}

export async function POST(request: NextRequest) {
  const { error, user } = await authorizeMutation(request);
  if (error) return error;

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const input = parseChannelInput(body?.channel);
  if (!input) return json({ error: 'invalid_channel' }, 400);
  if (!isReportFrequency(body?.frequency)) return json({ error: 'invalid_frequency' }, 400);
  const frequency = body.frequency;
  const locale = toLocale(body?.locale);

  // Reports go to the account's email: it must be verified (fresh record, the cookie claim may be stale).
  const fresh = await withFreshRecord(user);
  if (!fresh.emailVerified || !fresh.email) return json({ error: 'email_not_verified' }, 403);

  let existing: ReportSubscription[];
  try {
    existing = await reports.list(user.uid);
  } catch (err) {
    return storeError('list', err);
  }
  if (existing.length >= REPORTS_MAX_SUBSCRIPTIONS) {
    return json({ error: 'limit_reached', limit: REPORTS_MAX_SUBSCRIPTIONS }, 409);
  }

  const subject = { kind: 'uid', id: user.uid } as const;
  try {
    const allowed = await usage.checkAndIncrement(subject, getDailyApiLimit(true), 'api');
    if (!allowed.allowed) return json({ error: 'daily_limit_reached' }, 429);
  } catch (err) {
    console.error('[reports] usage counter unavailable:', (err as Error)?.message ?? err);
    return json({ error: 'service_unavailable' }, 503);
  }

  let channel: { channelId: string; title: string };
  try {
    channel = await resolveReportChannel(input);
  } catch (err) {
    await usage.release(subject, 'api').catch(() => {});
    if (err instanceof ChannelNotFoundError) return json({ error: 'channel_not_found' }, 404);
    if (err instanceof YouTubeNotConfiguredError) return json({ error: 'reports_unavailable' }, 503);
    console.error('[reports] channel lookup failed:', (err as Error)?.message ?? err);
    return json({ error: 'youtube_unavailable' }, 502);
  }

  try {
    const result = await reports.add(user.uid, {
      channelId: channel.channelId,
      title: channel.title,
      frequency,
      locale,
      nextSendAt: firstSendAt(new Date()),
    });
    if (!result.ok) {
      return result.error === 'limit_reached'
        ? json({ error: 'limit_reached', limit: REPORTS_MAX_SUBSCRIPTIONS }, 409)
        : json({ error: 'already_subscribed' }, 409);
    }
    return json({ subscription: toPublic(result.subscription) }, 201);
  } catch (err) {
    return storeError('add', err);
  }
}

export async function PATCH(request: NextRequest) {
  const { error, user } = await authorizeMutation(request);
  if (error) return error;

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const channelId = body?.channelId;
  if (typeof channelId !== 'string' || !isValidChannelId(channelId)) return json({ error: 'invalid_body' }, 400);
  if (!isReportFrequency(body?.frequency)) return json({ error: 'invalid_frequency' }, 400);

  const frequency = body.frequency;
  const now = new Date();
  try {
    const updated = await reports.update(user.uid, channelId, {
      frequency,
      locale: body?.locale === undefined ? undefined : toLocale(body.locale),
      // Never earlier than the regular cadence after the last report, never later than a due report.
      nextSendAt: (current) => nextSendOnFrequencyChange(current, frequency, now),
    });
    return updated ? json({ subscription: toPublic(updated) }) : json({ error: 'not_found' }, 404);
  } catch (err) {
    return storeError('update', err);
  }
}

export async function DELETE(request: NextRequest) {
  const { error, user } = await authorizeMutation(request);
  if (error) return error;

  const channelId = request.nextUrl.searchParams.get('channelId');
  if (!channelId || !isValidChannelId(channelId)) return json({ error: 'not_found' }, 404);
  try {
    const removed = await reports.remove(user.uid, channelId);
    return removed ? json({ success: true }) : json({ error: 'not_found' }, 404);
  } catch (err) {
    return storeError('delete', err);
  }
}

import { describe, expect, it } from 'vitest';
import {
  EMAIL_AUTH_RESERVED_DAILY,
  EMAIL_DAILY_SEND_LIMIT,
  EMAIL_MONTHLY_SEND_LIMIT,
  EMAIL_NOTIFICATION_DAILY_LIMIT,
  EMAIL_REPORT_DAILY_LIMIT,
  RESEND_DAILY_QUOTA,
  RESEND_MONTHLY_QUOTA,
} from '@/config/limits';
import { allocate, reportBudget } from '@/server/reports/budget';
import { parseChannelInput } from '@/server/reports/channelInput';
import {
  addUtcMonths,
  deferredSendAt,
  firstSendAt,
  isReportFrequency,
  nextSendAfter,
  nextSendOnFrequencyChange,
  startOfUtcDay,
} from '@/server/reports/schedule';
import { computeDeltas, isSnapshotUsable, toSnapshot } from '@/server/reports/snapshot';
import {
  createUnsubscribeToken,
  hashUnsubscribeToken,
  isUnsubscribeTokenFormat,
  pushTokenHash,
  UNSUBSCRIBE_TOKEN_HISTORY,
} from '@/server/reports/tokens';

const d = (iso: string) => new Date(iso);
const DAY = 24 * 60 * 60 * 1000;

describe('report scheduling (nextSendAt)', () => {
  it('starts every computed date at 00:00 UTC', () => {
    expect(startOfUtcDay(d('2026-10-18T23:59:59.999Z')).toISOString()).toBe('2026-10-18T00:00:00.000Z');
  });

  it('sends the first report from the next UTC day', () => {
    expect(firstSendAt(d('2026-10-18T14:00:00Z')).toISOString()).toBe('2026-10-19T00:00:00.000Z');
    expect(firstSendAt(d('2026-12-31T23:30:00Z')).toISOString()).toBe('2027-01-01T00:00:00.000Z');
  });

  it('schedules weekly reports 7 days after the day they were sent', () => {
    expect(nextSendAfter(d('2026-10-19T14:00:05Z'), 'weekly').toISOString()).toBe('2026-10-26T00:00:00.000Z');
  });

  it('schedules monthly reports one calendar month later, clamped to short months', () => {
    expect(nextSendAfter(d('2026-10-19T14:00:00Z'), 'monthly').toISOString()).toBe('2026-11-19T00:00:00.000Z');
    expect(nextSendAfter(d('2026-01-31T14:00:00Z'), 'monthly').toISOString()).toBe('2026-02-28T00:00:00.000Z');
    expect(nextSendAfter(d('2028-01-31T14:00:00Z'), 'monthly').toISOString()).toBe('2028-02-29T00:00:00.000Z');
    expect(nextSendAfter(d('2026-12-15T14:00:00Z'), 'monthly').toISOString()).toBe('2027-01-15T00:00:00.000Z');
  });

  it('adds months across years in both directions', () => {
    expect(addUtcMonths(d('2026-11-30T00:00:00Z'), 3).toISOString()).toBe('2027-02-28T00:00:00.000Z');
    expect(addUtcMonths(d('2026-03-31T00:00:00Z'), -1).toISOString()).toBe('2026-02-28T00:00:00.000Z');
  });

  it('defers to the start of the next UTC day', () => {
    expect(deferredSendAt(d('2026-10-19T14:00:00Z')).toISOString()).toBe('2026-10-20T00:00:00.000Z');
  });

  it('a subscription scheduled by the cron is due at the next daily run, whatever its hour', () => {
    const sentAt = d('2026-10-19T14:03:00Z');
    const next = nextSendAfter(sentAt, 'weekly');
    expect(next.getTime() <= d('2026-10-26T14:00:00Z').getTime()).toBe(true);
    expect(next.getTime() > d('2026-10-25T14:00:00Z').getTime()).toBe(true);
  });

  it('a frequency change never brings a report forward of its cadence', () => {
    const now = d('2026-10-20T10:00:00Z');
    const sent = { frequency: 'weekly' as const, lastSentAt: '2026-10-19T14:00:00.000Z', nextSendAt: '2026-10-26T00:00:00.000Z' };
    // Same frequency or nothing sent yet: keep the current date.
    expect(nextSendOnFrequencyChange(sent, 'weekly', now)).toBeNull();
    expect(nextSendOnFrequencyChange({ ...sent, lastSentAt: null }, 'monthly', now)).toBeNull();
    // weekly -> monthly: one month after the last report.
    const monthly = nextSendOnFrequencyChange(sent, 'monthly', now)!;
    expect(monthly.toISOString()).toBe('2026-11-19T00:00:00.000Z');
    // ... and back to weekly: the weekly cadence, not tomorrow.
    const back = nextSendOnFrequencyChange({ ...sent, frequency: 'monthly', nextSendAt: monthly.toISOString() }, 'weekly', now)!;
    expect(back.toISOString()).toBe('2026-10-26T00:00:00.000Z');
    expect(back.getTime()).toBeGreaterThan(firstSendAt(now).getTime());
  });

  it('a frequency change never postpones a report that is already due', () => {
    const now = d('2026-12-01T10:00:00Z');
    const due = { frequency: 'monthly' as const, lastSentAt: '2026-10-19T14:00:00.000Z', nextSendAt: '2026-12-01T00:00:00.000Z' };
    expect(nextSendOnFrequencyChange(due, 'weekly', now)!.toISOString()).toBe('2026-12-01T00:00:00.000Z');
    // Overdue but scheduled later (e.g. a lease): at the latest tomorrow.
    const later = { ...due, nextSendAt: '2026-12-05T00:00:00.000Z' };
    expect(nextSendOnFrequencyChange(later, 'weekly', now)!.toISOString()).toBe('2026-12-02T00:00:00.000Z');
  });

  it('validates frequencies', () => {
    expect(isReportFrequency('weekly')).toBe(true);
    expect(isReportFrequency('monthly')).toBe(true);
    expect(isReportFrequency('daily')).toBe(false);
    expect(isReportFrequency(undefined)).toBe(false);
  });
});

describe('email budget buckets', () => {
  it('keeps at least 50 sends a day for auth and stays under the Resend quotas', () => {
    expect(EMAIL_NOTIFICATION_DAILY_LIMIT).toBeLessThanOrEqual(10);
    expect(EMAIL_REPORT_DAILY_LIMIT).toBeLessThanOrEqual(30);
    expect(EMAIL_AUTH_RESERVED_DAILY).toBeGreaterThanOrEqual(50);
    expect(EMAIL_AUTH_RESERVED_DAILY + EMAIL_NOTIFICATION_DAILY_LIMIT + EMAIL_REPORT_DAILY_LIMIT).toBe(EMAIL_DAILY_SEND_LIMIT);
    expect(EMAIL_DAILY_SEND_LIMIT).toBeLessThan(RESEND_DAILY_QUOTA);
    expect(EMAIL_MONTHLY_SEND_LIMIT).toBeLessThanOrEqual(2800);
    expect(EMAIL_MONTHLY_SEND_LIMIT).toBeLessThan(RESEND_MONTHLY_QUOTA);
  });

  it('gives reports what is left of their bucket', () => {
    expect(reportBudget({ reportsToday: 0, allToday: 0, allThisMonth: 0 })).toBe(EMAIL_REPORT_DAILY_LIMIT);
    expect(reportBudget({ reportsToday: 12, allToday: 20, allThisMonth: 100 })).toBe(EMAIL_REPORT_DAILY_LIMIT - 12);
    expect(reportBudget({ reportsToday: 30, allToday: 30, allThisMonth: 30 })).toBe(0);
  });

  it('never more than what is left of the daily and monthly guards', () => {
    expect(reportBudget({ reportsToday: 0, allToday: EMAIL_DAILY_SEND_LIMIT - 4, allThisMonth: 0 })).toBe(4);
    expect(reportBudget({ reportsToday: 0, allToday: 0, allThisMonth: EMAIL_MONTHLY_SEND_LIMIT - 2 })).toBe(2);
    expect(reportBudget({ reportsToday: 0, allToday: EMAIL_DAILY_SEND_LIMIT + 5, allThisMonth: 0 })).toBe(0);
  });

  it('sends the first items up to the budget and defers the rest', () => {
    expect(allocate([1, 2, 3, 4], 2)).toEqual({ send: [1, 2], defer: [3, 4] });
    expect(allocate([1, 2], 5)).toEqual({ send: [1, 2], defer: [] });
    expect(allocate([1, 2], 0)).toEqual({ send: [], defer: [1, 2] });
    expect(allocate([1, 2], -3)).toEqual({ send: [], defer: [1, 2] });
  });
});

describe('snapshot 30-day rule (YouTube API policy)', () => {
  const now = d('2026-10-19T14:00:00Z');
  const stats = { subscriberCount: 1200, viewCount: 50_000, videoCount: 40 };

  it('uses a snapshot up to 30 days old for deltas', () => {
    const previous = toSnapshot({ subscriberCount: 1000, viewCount: 45_000, videoCount: 38 }, new Date(now.getTime() - 7 * DAY));
    expect(isSnapshotUsable(previous, now)).toBe(true);
    expect(computeDeltas(stats, previous, now)).toEqual({ subscriberCount: 200, viewCount: 5000, videoCount: 2 });
    const exactly30 = { ...previous, capturedAt: new Date(now.getTime() - 30 * DAY).toISOString() };
    expect(computeDeltas(stats, exactly30, now)).not.toBeNull();
  });

  it('discards a snapshot older than 30 days: current values only (monthly reports)', () => {
    const old = toSnapshot({ subscriberCount: 1000, viewCount: 45_000, videoCount: 38 }, new Date(now.getTime() - 31 * DAY));
    expect(isSnapshotUsable(old, now)).toBe(false);
    expect(computeDeltas(stats, old, now)).toBeNull();
  });

  it('has no deltas without a snapshot, with a broken one or one from the future', () => {
    expect(computeDeltas(stats, null, now)).toBeNull();
    expect(computeDeltas(stats, { ...stats, capturedAt: 'nope' }, now)).toBeNull();
    expect(computeDeltas(stats, { ...stats, capturedAt: new Date(now.getTime() + DAY).toISOString() }, now)).toBeNull();
  });

  it('leaves the subscriber delta empty when the count is hidden', () => {
    const previous = toSnapshot({ subscriberCount: null, viewCount: 1, videoCount: 1 }, new Date(now.getTime() - DAY));
    expect(computeDeltas(stats, previous, now)?.subscriberCount).toBeNull();
  });
});

describe('unsubscribe tokens', () => {
  it('are 256-bit random base64url strings', () => {
    const a = createUnsubscribeToken();
    const b = createUnsubscribeToken();
    expect(a).not.toBe(b);
    expect(isUnsubscribeTokenFormat(a)).toBe(true);
    expect(isUnsubscribeTokenFormat('short')).toBe(false);
    expect(isUnsubscribeTokenFormat(`${a.slice(0, 42)}/`)).toBe(false);
    expect(isUnsubscribeTokenFormat(null)).toBe(false);
  });

  it('are stored only as a SHA-256 hash', () => {
    const token = createUnsubscribeToken();
    const hash = hashUnsubscribeToken(token);
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(hash).not.toContain(token);
    expect(hashUnsubscribeToken(token)).toBe(hash);
  });

  it(`keeps the newest ${UNSUBSCRIBE_TOKEN_HISTORY} hashes, newest first, without duplicates`, () => {
    let hashes: string[] = [];
    for (let i = 0; i < UNSUBSCRIBE_TOKEN_HISTORY + 3; i++) hashes = pushTokenHash(hashes, `h${i}`);
    expect(hashes).toHaveLength(UNSUBSCRIBE_TOKEN_HISTORY);
    expect(hashes[0]).toBe(`h${UNSUBSCRIBE_TOKEN_HISTORY + 2}`);
    expect(pushTokenHash(['a', 'b'], 'b')).toEqual(['b', 'a']);
    expect(pushTokenHash(undefined, 'x')).toEqual(['x']);
  });
});

describe('channel input', () => {
  it('accepts channel URLs, handles and ids', () => {
    expect(parseChannelInput('https://www.youtube.com/@CreatixFixture')).toEqual({ type: 'handle', value: 'CreatixFixture' });
    expect(parseChannelInput('https://www.youtube.com/channel/UCcreatixFixture000000001')).toEqual({
      type: 'id',
      value: 'UCcreatixFixture000000001',
    });
    expect(parseChannelInput('youtube.com/user/legacy')).toEqual({ type: 'username', value: 'legacy' });
    expect(parseChannelInput('@MrBeast')).toEqual({ type: 'handle', value: 'mrbeast' });
    expect(parseChannelInput('mrbeast')).toEqual({ type: 'handle', value: 'mrbeast' });
    expect(parseChannelInput('  UCX6OQ3DkcsbYNE6H8uQQuVA  ')).toEqual({ type: 'id', value: 'UCX6OQ3DkcsbYNE6H8uQQuVA' });
  });

  it('rejects anything else', () => {
    expect(parseChannelInput('')).toBeNull();
    expect(parseChannelInput('https://www.youtube.com/watch?v=abc')).toBeNull();
    expect(parseChannelInput('not a channel!')).toBeNull();
    expect(parseChannelInput('ab')).toBeNull();
    expect(parseChannelInput(42)).toBeNull();
    expect(parseChannelInput('x'.repeat(301))).toBeNull();
  });
});

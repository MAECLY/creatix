import { Resend } from 'resend';
import {
  EMAIL_DAILY_SEND_LIMIT,
  EMAIL_MONTHLY_SEND_LIMIT,
  EMAIL_NOTIFICATION_DAILY_LIMIT,
  EMAIL_REPORT_DAILY_LIMIT,
} from '@/config/limits';
import { usage, type UsageBucket, type UsageSubject } from '@/server/data';

/**
 * Every outgoing email goes through `sendEmail`, which enforces the budget
 * below the Resend free quota (100/day, 3,000/month) with the `usage` seam:
 *
 * - `email` bucket: one global counter for every email (`EMAIL_DAILY_SEND_LIMIT`, 90/day).
 * - `emailMonth` bucket: every email per UTC month (`EMAIL_MONTHLY_SEND_LIMIT`, 2,800).
 * - `emailNotification` bucket: feedback notifications (`kind: 'notification'`)
 *   stop at `EMAIL_NOTIFICATION_DAILY_LIMIT` (10/day).
 * - `emailReport` bucket: scheduled reports (`kind: 'report'`) stop at
 *   `EMAIL_REPORT_DAILY_LIMIT` (30/day).
 *
 * Auth emails (`kind: 'auth'`, the default) have no sub-cap, so they always
 * keep at least `EMAIL_AUTH_RESERVED_DAILY` (50) of the 90 a day.
 *
 * With Firestore the counters are global across server instances. When a
 * guard trips, a warning is logged and nothing is sent. Units are given back
 * only when the email was definitely not sent (the guard refused, or Resend
 * answered with an error); a thrown call or a timeout may still have
 * delivered it, so its units stay counted.
 *
 * Without `RESEND_API_KEY` nothing is sent: in development (and the emulator
 * test runs) the message is logged instead so the links can be followed.
 */

export interface OutgoingEmail {
  to: string;
  subject: string;
  html: string;
  text: string;
  /** Extra headers, e.g. `List-Unsubscribe` on reports. */
  headers?: Record<string, string>;
  /** Resend idempotency key: a retried call with the same key sends once. */
  idempotencyKey?: string;
}

/** `auth`: verification / password reset. `notification`: admin notices. `report`: scheduled reports. */
export type EmailKind = 'auth' | 'notification' | 'report';

export type SendResult =
  | { ok: true; id: string | null; transport: 'resend' | 'log' }
  | {
      ok: false;
      reason: 'quota' | 'disabled' | 'error';
      error?: string;
      /** True when the email was certainly not sent (callers may give their own units back). */
      definite: boolean;
    };

const GUARD_SUBJECT = { kind: 'global', id: 'resend' } as const;
const MONTH_SUBJECT = { kind: 'global', id: 'resend-month' } as const;

const SUB_CAPS: Partial<Record<EmailKind, { subject: UsageSubject; bucket: UsageBucket; limit: number }>> = {
  notification: {
    subject: { kind: 'global', id: 'resend-notification' },
    bucket: 'emailNotification',
    limit: EMAIL_NOTIFICATION_DAILY_LIMIT,
  },
  report: { subject: { kind: 'global', id: 'resend-report' }, bucket: 'emailReport', limit: EMAIL_REPORT_DAILY_LIMIT },
};

/** Counter subjects, exported so the report cron can read the remaining budget. */
export const EMAIL_GUARD_SUBJECTS = {
  daily: GUARD_SUBJECT,
  monthly: MONTH_SUBJECT,
  report: SUB_CAPS.report!.subject,
  notification: SUB_CAPS.notification!.subject,
} as const;

/** Resend errors after which the message may still have been accepted. */
const UNCERTAIN_RESEND_ERRORS = new Set(['application_error', 'internal_server_error', 'concurrent_idempotent_requests']);

let client: Resend | null = null;

function getClient(apiKey: string): Resend {
  if (!client) client = new Resend(apiKey);
  return client;
}

export const DEFAULT_FROM_ADDRESS = 'Creatix <creatix@maecly.com>';

const ADDRESS = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;
const NAMED_ADDRESS = /^[^<>"\r\n]{1,100} <[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+>$/;

/** Strips whitespace and one pair of wrapping quotes, a common env var paste mistake. */
function unquote(value: string): string {
  const trimmed = value.trim();
  const match = trimmed.match(/^(["'])([\s\S]*)\1$/);
  return (match ? match[2] : trimmed).trim();
}

/**
 * Sender for every email: `RESEND_FROM_EMAIL` when it is a valid
 * `Name <address>` or bare address (wrapping quotes are tolerated), otherwise
 * the default, with a warning. Resend answers a malformed `from` with a
 * `validation_error`, which would silently drop every email.
 */
export function getFromAddress(env: Record<string, string | undefined> = process.env): string {
  const raw = env.RESEND_FROM_EMAIL;
  if (!raw) return DEFAULT_FROM_ADDRESS;
  const value = unquote(raw);
  if (ADDRESS.test(value) || NAMED_ADDRESS.test(value)) return value;
  console.warn('[email] RESEND_FROM_EMAIL is not a valid sender ("Name <address>"); using the default');
  return DEFAULT_FROM_ADDRESS;
}

/** A plain recipient address from an env var (wrapping quotes tolerated), or `null` when invalid. */
export function parseRecipient(raw: string | undefined): string | null {
  if (!raw) return null;
  const value = unquote(raw);
  return ADDRESS.test(value) ? value : null;
}

interface TakenUnit {
  subject: UsageSubject;
  bucket: UsageBucket;
}

async function releaseAll(units: TakenUnit[]) {
  for (const unit of units.reverse()) {
    await usage.release(unit.subject, unit.bucket).catch(() => {});
  }
}

export async function sendEmail(message: OutgoingEmail, kind: EmailKind = 'auth'): Promise<SendResult> {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    if (process.env.NODE_ENV === 'production' && !process.env.FIREBASE_AUTH_EMULATOR_HOST) {
      console.error('[email] RESEND_API_KEY is not set; email not sent');
      return { ok: false, reason: 'disabled', definite: true };
    }
    console.info(`[email:log] to=${message.to} subject=${JSON.stringify(message.subject)}\n${message.text}`);
    return { ok: true, id: null, transport: 'log' };
  }

  // Sub-cap first (cheapest refusal), then the global daily and monthly guards.
  const checks: Array<TakenUnit & { limit: number; label: string }> = [];
  const subCap = SUB_CAPS[kind];
  if (subCap) checks.push({ ...subCap, label: `${kind} guard` });
  checks.push({ subject: GUARD_SUBJECT, bucket: 'email', limit: EMAIL_DAILY_SEND_LIMIT, label: 'daily send guard' });
  checks.push({ subject: MONTH_SUBJECT, bucket: 'emailMonth', limit: EMAIL_MONTHLY_SEND_LIMIT, label: 'monthly send guard' });

  const taken: TakenUnit[] = [];
  try {
    for (const check of checks) {
      const result = await usage.checkAndIncrement(check.subject, check.limit, check.bucket);
      if (!result.allowed) {
        await releaseAll(taken);
        console.warn(`[email] ${check.label} reached (${check.limit}, kind=${kind}); email not sent`);
        return { ok: false, reason: 'quota', definite: true };
      }
      taken.push({ subject: check.subject, bucket: check.bucket });
    }
  } catch (error) {
    // Without a working counter we cannot prove we are under the quota: do not send.
    await releaseAll(taken);
    console.error('[email] usage guard unavailable; email not sent:', error instanceof Error ? error.message : error);
    return { ok: false, reason: 'error', error: 'guard_unavailable', definite: true };
  }

  try {
    const payload = {
      from: getFromAddress(),
      to: message.to,
      subject: message.subject,
      html: message.html,
      text: message.text,
      ...(message.headers ? { headers: message.headers } : {}),
    };
    const emails = getClient(apiKey).emails;
    const { data, error } = message.idempotencyKey
      ? await emails.send(payload, { idempotencyKey: message.idempotencyKey })
      : await emails.send(payload);
    if (error) {
      const name = (error as { name?: string }).name ?? 'unknown';
      const definite = !UNCERTAIN_RESEND_ERRORS.has(name);
      if (definite) await releaseAll(taken);
      console.error(`[email] Resend rejected the message (kind=${kind}): ${name}: ${error.message}`);
      return { ok: false, reason: 'error', error: name, definite };
    }
    return { ok: true, id: data?.id ?? null, transport: 'resend' };
  } catch (err) {
    // Thrown or timed out: Resend may have accepted it, so the units stay counted.
    console.error(`[email] send failed (kind=${kind}):`, err instanceof Error ? err.message : err);
    return { ok: false, reason: 'error', error: 'send_failed', definite: false };
  }
}

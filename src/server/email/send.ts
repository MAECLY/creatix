import { Resend } from 'resend';
import { EMAIL_DAILY_SEND_LIMIT, EMAIL_NOTIFICATION_DAILY_LIMIT } from '@/config/limits';
import { usage } from '@/server/data';

/**
 * Every outgoing email goes through `sendEmail`, which enforces the daily
 * guard below the Resend free quota (100/day) with the `usage` seam:
 *
 * - `email` bucket: one global counter for every email (`EMAIL_DAILY_SEND_LIMIT`, 90).
 * - `emailNotification` bucket: low-value emails (`kind: 'notification'`,
 *   e.g. feedback notifications) also count here and stop at
 *   `EMAIL_NOTIFICATION_DAILY_LIMIT` (20), so auth emails (`kind: 'auth'`,
 *   the default) always keep at least 70 a day.
 *
 * With Firestore the counters are global across server instances. When a
 * guard trips, a warning is logged and nothing is sent.
 *
 * Without `RESEND_API_KEY` nothing is sent: in development (and the emulator
 * test runs) the message is logged instead so the links can be followed.
 */

export interface OutgoingEmail {
  to: string;
  subject: string;
  html: string;
  text: string;
}

/** `auth`: verification / password reset. `notification`: low-value admin notices. */
export type EmailKind = 'auth' | 'notification';

export type SendResult =
  | { ok: true; id: string | null; transport: 'resend' | 'log' }
  | { ok: false; reason: 'quota' | 'disabled' | 'error'; error?: string };

const GUARD_SUBJECT = { kind: 'global', id: 'resend' } as const;
const NOTIFICATION_SUBJECT = { kind: 'global', id: 'resend-notification' } as const;

let client: Resend | null = null;

function getClient(apiKey: string): Resend {
  if (!client) client = new Resend(apiKey);
  return client;
}

export function getFromAddress(): string {
  return process.env.RESEND_FROM_EMAIL || 'Creatix <creatix@maecly.com>';
}

export async function sendEmail(message: OutgoingEmail, kind: EmailKind = 'auth'): Promise<SendResult> {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    if (process.env.NODE_ENV === 'production' && !process.env.FIREBASE_AUTH_EMULATOR_HOST) {
      console.error('[email] RESEND_API_KEY is not set; email not sent');
      return { ok: false, reason: 'disabled' };
    }
    console.info(`[email:log] to=${message.to} subject=${JSON.stringify(message.subject)}\n${message.text}`);
    return { ok: true, id: null, transport: 'log' };
  }

  const isNotification = kind === 'notification';
  let releaseGuards: () => Promise<void>;
  try {
    if (isNotification) {
      const notification = await usage.checkAndIncrement(NOTIFICATION_SUBJECT, EMAIL_NOTIFICATION_DAILY_LIMIT, 'emailNotification');
      if (!notification.allowed) {
        console.warn(`[email] notification guard reached (${EMAIL_NOTIFICATION_DAILY_LIMIT}/day); email not sent`);
        return { ok: false, reason: 'quota' };
      }
    }
    const guard = await usage.checkAndIncrement(GUARD_SUBJECT, EMAIL_DAILY_SEND_LIMIT, 'email');
    if (!guard.allowed) {
      if (isNotification) await usage.release(NOTIFICATION_SUBJECT, 'emailNotification');
      console.warn(`[email] daily send guard reached (${EMAIL_DAILY_SEND_LIMIT}/day, kind=${kind}); email not sent`);
      return { ok: false, reason: 'quota' };
    }
    releaseGuards = async () => {
      await usage.release(GUARD_SUBJECT, 'email');
      if (isNotification) await usage.release(NOTIFICATION_SUBJECT, 'emailNotification');
    };
  } catch (error) {
    // Without a working counter we cannot prove we are under the quota: do not send.
    console.error('[email] usage guard unavailable; email not sent:', error instanceof Error ? error.message : error);
    return { ok: false, reason: 'error', error: 'guard_unavailable' };
  }

  try {
    const { data, error } = await getClient(apiKey).emails.send({
      from: getFromAddress(),
      to: message.to,
      subject: message.subject,
      html: message.html,
      text: message.text,
    });
    if (error) {
      await releaseGuards().catch(() => {});
      console.error('[email] Resend rejected the message:', error.name ?? error.message);
      return { ok: false, reason: 'error', error: error.message };
    }
    return { ok: true, id: data?.id ?? null, transport: 'resend' };
  } catch (err) {
    await releaseGuards().catch(() => {});
    console.error('[email] send failed:', err instanceof Error ? err.message : err);
    return { ok: false, reason: 'error', error: err instanceof Error ? err.message : 'send failed' };
  }
}

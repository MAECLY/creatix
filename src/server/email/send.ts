import { Resend } from 'resend';
import { EMAIL_DAILY_SEND_LIMIT } from '@/config/limits';
import { usage } from '@/server/data';

/**
 * Every outgoing email goes through `sendEmail`, which enforces the daily
 * guard below the Resend free quota (100/day) with the `usage` seam
 * (`email` bucket, one global counter).
 *
 * Until P4 the usage store is in memory, so the guard is per server
 * instance; P4's Firestore counter makes it global.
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

export type SendResult =
  | { ok: true; id: string | null; transport: 'resend' | 'log' }
  | { ok: false; reason: 'quota' | 'disabled' | 'error'; error?: string };

const GUARD_SUBJECT = { kind: 'global', id: 'resend' } as const;

let client: Resend | null = null;

function getClient(apiKey: string): Resend {
  if (!client) client = new Resend(apiKey);
  return client;
}

export function getFromAddress(): string {
  return process.env.RESEND_FROM_EMAIL || 'Creatix <creatix@maecly.com>';
}

export async function sendEmail(message: OutgoingEmail): Promise<SendResult> {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    if (process.env.NODE_ENV === 'production' && !process.env.FIREBASE_AUTH_EMULATOR_HOST) {
      console.error('[email] RESEND_API_KEY is not set; email not sent');
      return { ok: false, reason: 'disabled' };
    }
    console.info(`[email:log] to=${message.to} subject=${JSON.stringify(message.subject)}\n${message.text}`);
    return { ok: true, id: null, transport: 'log' };
  }

  const guard = await usage.checkAndIncrement(GUARD_SUBJECT, EMAIL_DAILY_SEND_LIMIT, 'email');
  if (!guard.allowed) {
    console.error(`[email] daily send guard reached (${EMAIL_DAILY_SEND_LIMIT}); email not sent`);
    return { ok: false, reason: 'quota' };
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
      await usage.release(GUARD_SUBJECT, 'email');
      console.error('[email] Resend rejected the message:', error.name ?? error.message);
      return { ok: false, reason: 'error', error: error.message };
    }
    return { ok: true, id: data?.id ?? null, transport: 'resend' };
  } catch (err) {
    await usage.release(GUARD_SUBJECT, 'email');
    console.error('[email] send failed:', err instanceof Error ? err.message : err);
    return { ok: false, reason: 'error', error: err instanceof Error ? err.message : 'send failed' };
  }
}

import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  EMAIL_DAILY_SEND_LIMIT,
  EMAIL_MONTHLY_SEND_LIMIT,
  EMAIL_NOTIFICATION_DAILY_LIMIT,
  EMAIL_REPORT_DAILY_LIMIT,
} from '@/config/limits';

const resend = vi.hoisted(() => ({ send: vi.fn() }));

vi.mock('resend', () => ({
  Resend: class {
    emails = { send: resend.send };
  },
}));

const message = { to: 'ana@example.com', subject: 'Hi', html: '<p>Hi</p>', text: 'Hi' };

beforeEach(() => {
  vi.resetModules();
  resend.send.mockReset().mockResolvedValue({ data: { id: 'email_1' }, error: null });
});

describe('sendEmail', () => {
  it('sends through Resend with the configured sender', async () => {
    vi.stubEnv('RESEND_API_KEY', 're_test');
    vi.stubEnv('RESEND_FROM_EMAIL', 'Creatix <creatix@maecly.com>');
    const { sendEmail } = await import('@/server/email/send');
    await expect(sendEmail(message)).resolves.toEqual({ ok: true, id: 'email_1', transport: 'resend' });
    expect(resend.send).toHaveBeenCalledWith(expect.objectContaining({ from: 'Creatix <creatix@maecly.com>', to: 'ana@example.com' }));
  });

  it(`stops at the daily guard (${EMAIL_DAILY_SEND_LIMIT}) below the Resend free quota`, async () => {
    vi.stubEnv('RESEND_API_KEY', 're_test');
    const { sendEmail } = await import('@/server/email/send');
    for (let i = 0; i < EMAIL_DAILY_SEND_LIMIT; i++) {
      expect((await sendEmail(message)).ok).toBe(true);
    }
    await expect(sendEmail(message)).resolves.toEqual({ ok: false, reason: 'quota', definite: true });
    expect(resend.send).toHaveBeenCalledTimes(EMAIL_DAILY_SEND_LIMIT);
  });

  it(`caps notifications at ${EMAIL_NOTIFICATION_DAILY_LIMIT}/day and keeps the rest for auth emails`, async () => {
    vi.stubEnv('RESEND_API_KEY', 're_test');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { sendEmail } = await import('@/server/email/send');
    for (let i = 0; i < EMAIL_NOTIFICATION_DAILY_LIMIT; i++) {
      expect((await sendEmail(message, 'notification')).ok).toBe(true);
    }
    await expect(sendEmail(message, 'notification')).resolves.toEqual({ ok: false, reason: 'quota', definite: true });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('notification guard'));

    // Auth emails still get every remaining unit of the global guard.
    const reserved = EMAIL_DAILY_SEND_LIMIT - EMAIL_NOTIFICATION_DAILY_LIMIT;
    for (let i = 0; i < reserved; i++) expect((await sendEmail(message, 'auth')).ok).toBe(true);
    await expect(sendEmail(message)).resolves.toEqual({ ok: false, reason: 'quota', definite: true });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('daily send guard'));
    expect(resend.send).toHaveBeenCalledTimes(EMAIL_DAILY_SEND_LIMIT);
  });

  it('notifications cannot eat into the global guard once auth emails used it', async () => {
    vi.stubEnv('RESEND_API_KEY', 're_test');
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { sendEmail } = await import('@/server/email/send');
    const { usage } = await import('@/server/data');
    for (let i = 0; i < EMAIL_DAILY_SEND_LIMIT; i++) expect((await sendEmail(message)).ok).toBe(true);
    await expect(sendEmail(message, 'notification')).resolves.toEqual({ ok: false, reason: 'quota', definite: true });
    // The notification unit taken before the global check was given back.
    const notif = await usage.checkAndIncrement({ kind: 'global', id: 'resend-notification' }, 100, 'emailNotification');
    expect(notif.count).toBe(1);
  });

  it('does not send when the usage guard is unavailable', async () => {
    vi.stubEnv('RESEND_API_KEY', 're_test');
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { usage } = await import('@/server/data');
    vi.spyOn(usage, 'checkAndIncrement').mockRejectedValue(new Error('down'));
    const { sendEmail } = await import('@/server/email/send');
    await expect(sendEmail(message)).resolves.toMatchObject({ ok: false, reason: 'error' });
    expect(resend.send).not.toHaveBeenCalled();
  });

  it('gives the guard unit back when Resend fails', async () => {
    vi.stubEnv('RESEND_API_KEY', 're_test');
    resend.send.mockResolvedValueOnce({ data: null, error: { name: 'validation_error', message: 'bad' } });
    const { sendEmail } = await import('@/server/email/send');
    const { usage } = await import('@/server/data');
    expect((await sendEmail(message)).ok).toBe(false);
    const after = await usage.checkAndIncrement({ kind: 'global', id: 'resend' }, EMAIL_DAILY_SEND_LIMIT, 'email');
    expect(after.count).toBe(1);
  });

  it('logs instead of sending without an API key outside production', async () => {
    vi.stubEnv('RESEND_API_KEY', '');
    vi.stubEnv('NODE_ENV', 'development');
    const info = vi.spyOn(console, 'info').mockImplementation(() => {});
    const { sendEmail } = await import('@/server/email/send');
    await expect(sendEmail(message)).resolves.toEqual({ ok: true, id: null, transport: 'log' });
    expect(info).toHaveBeenCalled();
    expect(resend.send).not.toHaveBeenCalled();
  });

  it('refuses to send without an API key in production', async () => {
    vi.stubEnv('RESEND_API_KEY', '');
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('FIREBASE_AUTH_EMULATOR_HOST', '');
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { sendEmail } = await import('@/server/email/send');
    await expect(sendEmail(message)).resolves.toEqual({ ok: false, reason: 'disabled', definite: true });
  });
});

describe('sendEmail budget buckets', () => {
  it(`caps reports at ${EMAIL_REPORT_DAILY_LIMIT}/day, separately from notifications, leaving the rest for auth`, async () => {
    vi.stubEnv('RESEND_API_KEY', 're_test');
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { sendEmail } = await import('@/server/email/send');
    for (let i = 0; i < EMAIL_REPORT_DAILY_LIMIT; i++) expect((await sendEmail(message, 'report')).ok).toBe(true);
    await expect(sendEmail(message, 'report')).resolves.toEqual({ ok: false, reason: 'quota', definite: true });
    for (let i = 0; i < EMAIL_NOTIFICATION_DAILY_LIMIT; i++) expect((await sendEmail(message, 'notification')).ok).toBe(true);
    await expect(sendEmail(message, 'notification')).resolves.toMatchObject({ ok: false, reason: 'quota' });
    const reserved = EMAIL_DAILY_SEND_LIMIT - EMAIL_REPORT_DAILY_LIMIT - EMAIL_NOTIFICATION_DAILY_LIMIT;
    expect(reserved).toBeGreaterThanOrEqual(50);
    for (let i = 0; i < reserved; i++) expect((await sendEmail(message, 'auth')).ok).toBe(true);
    await expect(sendEmail(message, 'auth')).resolves.toMatchObject({ ok: false, reason: 'quota' });
  });

  it(`stops every kind at the monthly guard (${EMAIL_MONTHLY_SEND_LIMIT})`, async () => {
    vi.stubEnv('RESEND_API_KEY', 're_test');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { usage } = await import('@/server/data');
    for (let i = 0; i < EMAIL_MONTHLY_SEND_LIMIT; i++) {
      await usage.checkAndIncrement({ kind: 'global', id: 'resend-month' }, EMAIL_MONTHLY_SEND_LIMIT, 'emailMonth');
    }
    const { sendEmail } = await import('@/server/email/send');
    await expect(sendEmail(message)).resolves.toEqual({ ok: false, reason: 'quota', definite: true });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('monthly send guard'));
    // The daily unit taken before the monthly check was given back.
    expect(await usage.peek({ kind: 'global', id: 'resend' }, 'email')).toBe(0);
    expect(resend.send).not.toHaveBeenCalled();
  });

  it('passes headers and the idempotency key to Resend', async () => {
    vi.stubEnv('RESEND_API_KEY', 're_test');
    const { sendEmail } = await import('@/server/email/send');
    await sendEmail({ ...message, headers: { 'List-Unsubscribe': '<https://x>' }, idempotencyKey: 'k1' }, 'report');
    expect(resend.send).toHaveBeenCalledWith(
      expect.objectContaining({ headers: { 'List-Unsubscribe': '<https://x>' } }),
      { idempotencyKey: 'k1' },
    );
  });

  it('keeps the units when the send throws (it may have been delivered)', async () => {
    vi.stubEnv('RESEND_API_KEY', 're_test');
    vi.spyOn(console, 'error').mockImplementation(() => {});
    resend.send.mockRejectedValueOnce(new Error('timeout'));
    const { sendEmail } = await import('@/server/email/send');
    const { usage } = await import('@/server/data');
    await expect(sendEmail(message, 'report')).resolves.toMatchObject({ ok: false, reason: 'error', definite: false });
    expect(await usage.peek({ kind: 'global', id: 'resend' }, 'email')).toBe(1);
    expect(await usage.peek({ kind: 'global', id: 'resend-report' }, 'emailReport')).toBe(1);
  });

  it('keeps the units after an uncertain Resend error and releases them after a definite one', async () => {
    vi.stubEnv('RESEND_API_KEY', 're_test');
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { sendEmail } = await import('@/server/email/send');
    const { usage } = await import('@/server/data');
    resend.send.mockResolvedValueOnce({ data: null, error: { name: 'application_error', message: 'fetch failed' } });
    await expect(sendEmail(message)).resolves.toMatchObject({ ok: false, definite: false });
    expect(await usage.peek({ kind: 'global', id: 'resend' }, 'email')).toBe(1);
    resend.send.mockResolvedValueOnce({ data: null, error: { name: 'validation_error', message: 'API key is invalid' } });
    await expect(sendEmail(message)).resolves.toMatchObject({ ok: false, definite: true, error: 'validation_error' });
    expect(await usage.peek({ kind: 'global', id: 'resend' }, 'email')).toBe(1);
  });
});

describe('sender and recipient parsing', () => {
  it('accepts a named or bare sender and tolerates wrapping quotes', async () => {
    const { getFromAddress, DEFAULT_FROM_ADDRESS } = await import('@/server/email/send');
    expect(getFromAddress({ RESEND_FROM_EMAIL: 'Creatix <creatix@maecly.com>' })).toBe('Creatix <creatix@maecly.com>');
    expect(getFromAddress({ RESEND_FROM_EMAIL: '"Creatix <creatix@maecly.com>"' })).toBe('Creatix <creatix@maecly.com>');
    expect(getFromAddress({ RESEND_FROM_EMAIL: " 'creatix@maecly.com' " })).toBe('creatix@maecly.com');
    expect(getFromAddress({})).toBe(DEFAULT_FROM_ADDRESS);
  });

  it('falls back to the default sender for a malformed value', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { getFromAddress, DEFAULT_FROM_ADDRESS } = await import('@/server/email/send');
    expect(getFromAddress({ RESEND_FROM_EMAIL: 'Creatix <creatix@maecly.com' })).toBe(DEFAULT_FROM_ADDRESS);
    expect(getFromAddress({ RESEND_FROM_EMAIL: 'Creatix\n<creatix@maecly.com>' })).toBe(DEFAULT_FROM_ADDRESS);
    expect(warn).toHaveBeenCalled();
  });

  it('parses ADMIN_EMAIL-style recipients', async () => {
    const { parseRecipient } = await import('@/server/email/send');
    expect(parseRecipient('admin@example.com')).toBe('admin@example.com');
    expect(parseRecipient('"admin@example.com"')).toBe('admin@example.com');
    expect(parseRecipient('Admin <admin@example.com>')).toBeNull();
    expect(parseRecipient('nope')).toBeNull();
    expect(parseRecipient(undefined)).toBeNull();
  });
});

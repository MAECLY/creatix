import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EMAIL_DAILY_SEND_LIMIT, EMAIL_NOTIFICATION_DAILY_LIMIT } from '@/config/limits';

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
    await expect(sendEmail(message)).resolves.toEqual({ ok: false, reason: 'quota' });
    expect(resend.send).toHaveBeenCalledTimes(EMAIL_DAILY_SEND_LIMIT);
  });

  it(`caps notifications at ${EMAIL_NOTIFICATION_DAILY_LIMIT}/day and keeps the rest for auth emails`, async () => {
    vi.stubEnv('RESEND_API_KEY', 're_test');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { sendEmail } = await import('@/server/email/send');
    for (let i = 0; i < EMAIL_NOTIFICATION_DAILY_LIMIT; i++) {
      expect((await sendEmail(message, 'notification')).ok).toBe(true);
    }
    await expect(sendEmail(message, 'notification')).resolves.toEqual({ ok: false, reason: 'quota' });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('notification guard'));

    // Auth emails still get every remaining unit of the global guard.
    const reserved = EMAIL_DAILY_SEND_LIMIT - EMAIL_NOTIFICATION_DAILY_LIMIT;
    for (let i = 0; i < reserved; i++) expect((await sendEmail(message, 'auth')).ok).toBe(true);
    await expect(sendEmail(message)).resolves.toEqual({ ok: false, reason: 'quota' });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('daily send guard'));
    expect(resend.send).toHaveBeenCalledTimes(EMAIL_DAILY_SEND_LIMIT);
  });

  it('notifications cannot eat into the global guard once auth emails used it', async () => {
    vi.stubEnv('RESEND_API_KEY', 're_test');
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { sendEmail } = await import('@/server/email/send');
    const { usage } = await import('@/server/data');
    for (let i = 0; i < EMAIL_DAILY_SEND_LIMIT; i++) expect((await sendEmail(message)).ok).toBe(true);
    await expect(sendEmail(message, 'notification')).resolves.toEqual({ ok: false, reason: 'quota' });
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
    await expect(sendEmail(message)).resolves.toEqual({ ok: false, reason: 'disabled' });
  });
});

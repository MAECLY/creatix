import { describe, expect, it } from 'vitest';
import { escapeHtml, renderPasswordResetEmail, renderVerifyEmail, toEmailLocale } from '@/emails/auth';
import en from '@/messages/en.json';
import es from '@/messages/es.json';

const LINK = 'https://creatix-yt.maecly.com/es/auth/action?mode=verifyEmail&oobCode=abc123';

describe('auth email templates', () => {
  it.each(['es', 'en'] as const)('renders the verification email in %s', (locale) => {
    const m = (locale === 'es' ? es : en).emails.verifyEmail;
    const email = renderVerifyEmail({ locale, link: LINK, displayName: 'Ana' });
    expect(email.subject).toBe(m.subject);
    expect(email.html).toContain(`<html lang="${locale}">`);
    expect(email.html).toContain(escapeHtml(LINK));
    expect(email.html).toContain(escapeHtml(m.button));
    expect(email.html).toContain('Ana');
    expect(email.text).toContain(LINK);
    expect(email.text).toContain(m.ignore);
  });

  it.each(['es', 'en'] as const)('renders the password reset email in %s', (locale) => {
    const m = (locale === 'es' ? es : en).emails.passwordReset;
    const email = renderPasswordResetEmail({ locale, link: LINK });
    expect(email.subject).toBe(m.subject);
    expect(email.html).toContain(escapeHtml(m.heading));
    expect(email.html).toContain(escapeHtml(m.expiry));
    expect(email.text).toContain(`${m.button}: ${LINK}`);
  });

  it('uses the anonymous greeting without a name', () => {
    const email = renderVerifyEmail({ locale: 'en', link: LINK, displayName: '  ' });
    expect(email.text).toContain(en.emails.verifyEmail.greetingAnonymous);
  });

  it('escapes user-controlled values', () => {
    const email = renderVerifyEmail({ locale: 'en', link: LINK, displayName: '<script>alert(1)</script>' });
    expect(email.html).not.toContain('<script>alert(1)</script>');
    expect(email.html).toContain('&lt;script&gt;');
  });

  it('escapes the link inside attributes', () => {
    const email = renderPasswordResetEmail({ locale: 'en', link: 'https://x.test/?a=1&b="2"' });
    expect(email.html).toContain('href="https://x.test/?a=1&amp;b=&quot;2&quot;"');
  });

  it('defaults unknown locales to es', () => {
    expect(toEmailLocale('en')).toBe('en');
    expect(toEmailLocale('fr')).toBe('es');
    expect(toEmailLocale(undefined)).toBe('es');
  });
});

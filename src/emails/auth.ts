import en from '@/messages/en.json';
import es from '@/messages/es.json';

/**
 * Branded auth emails (es/en) sent through Resend instead of the Firebase
 * templates. Copy lives in `src/messages/{locale}.json` under `emails`, so
 * `npm run i18n:check` keeps both languages in sync.
 *
 * Plain inline-styled HTML (no client-side React): email clients ignore
 * stylesheets and scripts. Every interpolated value is HTML-escaped.
 */

export type EmailLocale = 'es' | 'en';

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

const MESSAGES = { es: es.emails, en: en.emails } as const;

export function toEmailLocale(value: unknown): EmailLocale {
  return value === 'en' ? 'en' : 'es';
}

export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[char]!,
  );
}

function interpolate(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);
}

interface LayoutInput {
  locale: EmailLocale;
  preheader: string;
  heading: string;
  paragraphs: string[];
  buttonLabel: string;
  link: string;
  fallback: string;
  notes: string[];
}

function renderLayout(input: LayoutInput): { html: string; text: string } {
  const footer = MESSAGES[input.locale].footer;
  const link = escapeHtml(input.link);
  const paragraphs = input.paragraphs
    .map((p) => `<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#e4e4e7;">${escapeHtml(p)}</p>`)
    .join('');
  const notes = input.notes
    .map((n) => `<p style="margin:0 0 8px;font-size:13px;line-height:1.5;color:#a1a1aa;">${escapeHtml(n)}</p>`)
    .join('');

  const html = `<!DOCTYPE html>
<html lang="${input.locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="color-scheme" content="dark light">
<title>${escapeHtml(input.heading)}</title>
</head>
<body style="margin:0;padding:0;background-color:#09090b;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',sans-serif;">
<div style="display:none;max-height:0;overflow:hidden;">${escapeHtml(input.preheader)}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#09090b;padding:32px 16px;">
<tr><td align="center">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;">
<tr><td style="background:linear-gradient(135deg,#0891b2 0%,#3b82f6 50%,#8b5cf6 100%);border-radius:16px 16px 0 0;padding:28px 32px;text-align:center;">
<p style="margin:0;font-size:22px;font-weight:700;color:#ffffff;letter-spacing:0.3px;">Creatix YT</p>
</td></tr>
<tr><td style="background-color:#18181b;padding:32px;border:1px solid #27272a;border-top:none;">
<h1 style="margin:0 0 20px;font-size:22px;font-weight:700;color:#fafafa;">${escapeHtml(input.heading)}</h1>
${paragraphs}
<table role="presentation" cellspacing="0" cellpadding="0" style="margin:24px 0;"><tr><td style="border-radius:12px;background:linear-gradient(90deg,#06b6d4,#2563eb);">
<a href="${link}" style="display:inline-block;padding:14px 28px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:12px;">${escapeHtml(input.buttonLabel)}</a>
</td></tr></table>
<p style="margin:0 0 6px;font-size:13px;color:#a1a1aa;">${escapeHtml(input.fallback)}</p>
<p style="margin:0 0 24px;font-size:12px;word-break:break-all;"><a href="${link}" style="color:#22d3ee;">${link}</a></p>
${notes}
</td></tr>
<tr><td style="background-color:#18181b;border-radius:0 0 16px 16px;padding:20px 32px;text-align:center;border:1px solid #27272a;border-top:none;">
<p style="margin:0;font-size:12px;color:#71717a;">${escapeHtml(footer)}</p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

  const text = [
    input.heading,
    '',
    ...input.paragraphs,
    '',
    `${input.buttonLabel}: ${input.link}`,
    '',
    ...input.notes,
    '',
    `-- ${footer}`,
  ].join('\n');

  return { html, text };
}

export function renderVerifyEmail(input: { locale: EmailLocale; link: string; displayName?: string | null }): RenderedEmail {
  const m = MESSAGES[input.locale].verifyEmail;
  const name = input.displayName?.trim();
  const { html, text } = renderLayout({
    locale: input.locale,
    preheader: m.preheader,
    heading: m.heading,
    paragraphs: [name ? interpolate(m.greeting, { name }) : m.greetingAnonymous, m.body],
    buttonLabel: m.button,
    link: input.link,
    fallback: m.fallback,
    notes: [m.ignore],
  });
  return { subject: m.subject, html, text };
}

export function renderPasswordResetEmail(input: { locale: EmailLocale; link: string }): RenderedEmail {
  const m = MESSAGES[input.locale].passwordReset;
  const { html, text } = renderLayout({
    locale: input.locale,
    preheader: m.preheader,
    heading: m.heading,
    paragraphs: [m.body],
    buttonLabel: m.button,
    link: input.link,
    fallback: m.fallback,
    notes: [m.expiry, m.ignore],
  });
  return { subject: m.subject, html, text };
}

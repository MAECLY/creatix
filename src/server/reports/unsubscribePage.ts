import en from '@/messages/en.json';
import es from '@/messages/es.json';
import { escapeHtml, type EmailLocale } from '@/emails/auth';

/**
 * Minimal branded HTML pages for `/api/reports/unsubscribe` (works without
 * login and without JavaScript). Copy under `emails.unsubscribe`.
 */

const MESSAGES = { es: es.emails.unsubscribe, en: en.emails.unsubscribe } as const;

export type UnsubscribeView =
  | { kind: 'confirm'; channel: string; token: string }
  | { kind: 'done'; channel: string | null }
  | { kind: 'invalid' };

function interpolate(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);
}

export function renderUnsubscribePage(view: UnsubscribeView, locale: EmailLocale, appUrl: string): string {
  const m = MESSAGES[locale];
  const base = appUrl.replace(/\/+$/, '');
  const home = escapeHtml(`${base}/${locale}`);
  const manage = escapeHtml(`${base}/${locale}/profile/reports`);

  let title: string;
  let body: string;
  let action = '';
  if (view.kind === 'confirm') {
    title = m.title;
    body = interpolate(m.confirmBody, { channel: view.channel });
    action = `<form method="post" action="/api/reports/unsubscribe?token=${encodeURIComponent(view.token)}&amp;lang=${locale}">
<button type="submit" data-testid="unsubscribe-confirm" style="margin-top:8px;padding:14px 28px;font-size:15px;font-weight:600;color:#ffffff;border:0;border-radius:12px;background:linear-gradient(90deg,#06b6d4,#2563eb);cursor:pointer;">${escapeHtml(m.confirmButton)}</button>
</form>`;
  } else if (view.kind === 'done') {
    title = m.doneTitle;
    body = interpolate(m.doneBody, { channel: view.channel ?? 'Creatix YT' });
  } else {
    title = m.invalidTitle;
    body = m.invalidBody;
  }

  return `<!DOCTYPE html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex, nofollow">
<title>${escapeHtml(title)} · Creatix YT</title>
</head>
<body style="margin:0;min-height:100vh;background-color:#09090b;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',sans-serif;color:#e4e4e7;">
<main style="max-width:520px;margin:0 auto;padding:48px 16px;">
<div style="background:linear-gradient(135deg,#0891b2 0%,#3b82f6 50%,#8b5cf6 100%);border-radius:16px 16px 0 0;padding:24px;text-align:center;">
<p style="margin:0;font-size:22px;font-weight:700;color:#ffffff;">Creatix YT</p>
</div>
<div style="background-color:#18181b;border:1px solid #27272a;border-top:none;border-radius:0 0 16px 16px;padding:32px;">
<h1 data-testid="unsubscribe-title" style="margin:0 0 16px;font-size:22px;color:#fafafa;">${escapeHtml(title)}</h1>
<p style="margin:0 0 16px;font-size:15px;line-height:1.6;">${escapeHtml(body)}</p>
${action}
<p style="margin:24px 0 0;font-size:13px;"><a href="${home}" style="color:#22d3ee;">${escapeHtml(m.home)}</a> · <a href="${manage}" style="color:#22d3ee;">${escapeHtml(m.manage)}</a></p>
</div>
</main>
</body>
</html>`;
}

import { toEmailLocale } from '@/emails/auth';
import { getAppUrl } from '@/lib/app-url';
import { reports } from '@/server/data';
import { hashUnsubscribeToken, isUnsubscribeTokenFormat } from '@/server/reports/tokens';
import { renderUnsubscribePage, type UnsubscribeView } from '@/server/reports/unsubscribePage';

/**
 * One-click unsubscribe from a report email; no login needed (the random
 * token in the link is the capability, only its SHA-256 hash is stored).
 *
 *   GET  /api/reports/unsubscribe?token=...&lang=es  confirmation page (changes nothing,
 *        so link scanners and prefetchers cannot unsubscribe anyone)
 *   POST /api/reports/unsubscribe?token=...          deletes the subscription. Used by the
 *        page's form and by mail clients through `List-Unsubscribe-Post:
 *        List-Unsubscribe=One-Click` (RFC 8058).
 */

export const dynamic = 'force-dynamic';

const HEADERS = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 'no-store',
  'Referrer-Policy': 'no-referrer',
  'X-Robots-Tag': 'noindex',
} as const;

function page(view: UnsubscribeView, locale: ReturnType<typeof toEmailLocale>, status = 200) {
  return new Response(renderUnsubscribePage(view, locale, getAppUrl()), { status, headers: HEADERS });
}

function readParams(request: Request) {
  const url = new URL(request.url);
  return { token: url.searchParams.get('token'), locale: toEmailLocale(url.searchParams.get('lang')) };
}

export async function GET(request: Request) {
  const { token, locale } = readParams(request);
  if (!isUnsubscribeTokenFormat(token)) return page({ kind: 'invalid' }, locale, 404);
  try {
    const subscription = await reports.findByTokenHash(hashUnsubscribeToken(token));
    if (!subscription) return page({ kind: 'invalid' }, locale, 404);
    return page({ kind: 'confirm', channel: subscription.title, token }, subscription.locale);
  } catch (error) {
    console.error('[reports] unsubscribe lookup failed:', error instanceof Error ? error.message : error);
    return page({ kind: 'invalid' }, locale, 503);
  }
}

export async function POST(request: Request) {
  const { token, locale } = readParams(request);
  if (!isUnsubscribeTokenFormat(token)) return page({ kind: 'invalid' }, locale, 404);
  try {
    const hash = hashUnsubscribeToken(token);
    const subscription = await reports.findByTokenHash(hash);
    if (!subscription) return page({ kind: 'invalid' }, locale, 404);
    await reports.removeByTokenHash(hash);
    return page({ kind: 'done', channel: subscription.title }, subscription.locale);
  } catch (error) {
    console.error('[reports] unsubscribe failed:', error instanceof Error ? error.message : error);
    return page({ kind: 'invalid' }, locale, 503);
  }
}

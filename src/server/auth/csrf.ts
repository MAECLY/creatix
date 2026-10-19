import { randomBytes, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { CSRF_COOKIE, CSRF_HEADER } from '@/lib/auth/constants';
import { getAppUrl } from '@/lib/app-url';
import { readCookie } from './session';

/**
 * CSRF protection for every state-changing route that relies on the session
 * cookie or must not be driven cross-site (`/api/auth/*`, `/api/history`
 * POST/PATCH/DELETE, `/api/feedback` POST). A request must pass all checks:
 *
 * 1. Same origin: the `Origin` header (or, when a browser omits it,
 *    `Sec-Fetch-Site: same-origin`) must match the request host or `APP_URL`.
 * 2. `Content-Type: application/json`, which a plain HTML form cannot send.
 * 3. Double submit: the `x-csrf-token` header must equal the httpOnly
 *    `creatix_csrf` cookie (path `/`) issued by `GET /api/auth/csrf`. A
 *    cross-site page can neither read the token nor set the custom header
 *    without a CORS preflight, which we never grant.
 *
 * The session cookie is also `SameSite=Lax`, so cross-site POSTs never carry it.
 */

export function createCsrfToken(): string {
  return randomBytes(32).toString('base64url');
}

function originOf(value: string | null): string | null {
  if (!value) return null;
  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
}

/** Origins this deployment answers on: the request's own host and `APP_URL`. */
export function allowedOrigins(request: Request): Set<string> {
  const origins = new Set<string>([getAppUrl()]);
  const url = new URL(request.url);
  origins.add(url.origin);
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (host) {
    const proto = request.headers.get('x-forwarded-proto') ?? url.protocol.replace(':', '');
    origins.add(`${proto}://${host}`);
  }
  return origins;
}

export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (origin) {
    const normalized = originOf(origin);
    return normalized !== null && allowedOrigins(request).has(normalized);
  }
  // Every modern browser sends Origin on POST; fall back to Fetch Metadata.
  return request.headers.get('sec-fetch-site') === 'same-origin';
}

export function hasValidCsrfToken(request: Request): boolean {
  const header = request.headers.get(CSRF_HEADER);
  const cookie = readCookie(request.headers.get('cookie'), CSRF_COOKIE);
  if (!header || !cookie) return false;
  const a = Buffer.from(header);
  const b = Buffer.from(cookie);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function isJsonRequest(request: Request): boolean {
  const type = request.headers.get('content-type');
  return type !== null && type.split(';')[0].trim().toLowerCase() === 'application/json';
}

/**
 * `null` when the request passes every check, otherwise the error response:
 * 403 `cross_origin`, 415 `unsupported_media_type` or 403 `invalid_csrf`.
 */
export function checkCsrf(request: Request): NextResponse | null {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: 'cross_origin' }, { status: 403 });
  }
  if (!isJsonRequest(request)) {
    return NextResponse.json({ error: 'unsupported_media_type' }, { status: 415 });
  }
  if (!hasValidCsrfToken(request)) {
    return NextResponse.json({ error: 'invalid_csrf' }, { status: 403 });
  }
  return null;
}

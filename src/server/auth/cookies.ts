import type { NextResponse } from 'next/server';
import {
  CSRF_COOKIE,
  SESSION_COOKIE,
  SESSION_HINT_COOKIE,
  SESSION_MAX_AGE_MS,
} from '@/lib/auth/constants';

/**
 * `Secure` everywhere except plain-http local development. Browsers treat
 * `localhost` as a secure context, so `next start` on http://localhost works
 * with Secure cookies too.
 */
export function shouldUseSecureCookies(request: Request): boolean {
  const proto = request.headers.get('x-forwarded-proto') ?? new URL(request.url).protocol.replace(':', '');
  return proto === 'https' || process.env.NODE_ENV === 'production';
}

export function setSessionCookies(response: NextResponse, request: Request, sessionCookie: string) {
  const secure = shouldUseSecureCookies(request);
  const maxAge = Math.floor(SESSION_MAX_AGE_MS / 1000);
  response.cookies.set(SESSION_COOKIE, sessionCookie, {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path: '/',
    maxAge,
  });
  response.cookies.set(SESSION_HINT_COOKIE, '1', {
    httpOnly: false,
    secure,
    sameSite: 'lax',
    path: '/',
    maxAge,
  });
}

export function clearSessionCookies(response: NextResponse, request: Request) {
  const secure = shouldUseSecureCookies(request);
  for (const [name, httpOnly] of [
    [SESSION_COOKIE, true],
    [SESSION_HINT_COOKIE, false],
  ] as const) {
    response.cookies.set(name, '', { httpOnly, secure, sameSite: 'lax', path: '/', maxAge: 0 });
  }
}

export function setCsrfCookie(response: NextResponse, request: Request, token: string) {
  response.cookies.set(CSRF_COOKIE, token, {
    httpOnly: true,
    secure: shouldUseSecureCookies(request),
    sameSite: 'strict',
    // Every state-changing API route checks it (`/api/history`, `/api/feedback`, `/api/auth/*`).
    path: '/',
    maxAge: 60 * 60 * 24,
  });
}

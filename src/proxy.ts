import createIntlMiddleware from 'next-intl/middleware';
import { type NextRequest, NextResponse } from 'next/server';
import { routing } from '@/i18n/routing';
import { SESSION_COOKIE, SESSION_HINT_COOKIE } from '@/lib/auth/constants';
import { safeRedirectPath } from '@/lib/safe-redirect';

const intlMiddleware = createIntlMiddleware(routing);

/** Routes (without locale prefix) that require a signed-in user. */
const PROTECTED_ROUTES = ['/profile'];

function isProtectedPath(pathWithoutLocale: string): boolean {
  return PROTECTED_ROUTES.some((route) => pathWithoutLocale === route || pathWithoutLocale.startsWith(`${route}/`));
}

/**
 * next-intl locale routing, plus the auth gate for protected pages.
 *
 * Proxy runs on the Node.js runtime (Next 16 default). Firebase is only
 * touched for protected paths that carry a session cookie: the session
 * module (and firebase-admin) is imported lazily there, so public and
 * static pages never load or call it. The profile layout verifies again
 * (defense in depth) and loads the fresh user record.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Skip API routes
  if (pathname.startsWith('/api')) {
    return NextResponse.next();
  }

  const localeMatch = pathname.match(/^\/(es|en)(\/|$)/);
  const locale = localeMatch ? localeMatch[1] : routing.defaultLocale;
  const pathWithoutLocale = localeMatch ? pathname.replace(/^\/(es|en)/, '') || '/' : pathname;

  if (isProtectedPath(pathWithoutLocale)) {
    const cookie = request.cookies.get(SESSION_COOKIE)?.value;
    let status: 'valid' | 'rejected' | 'error' = 'rejected';
    if (cookie) {
      const { verifySessionDetailed } = await import('@/server/auth/session');
      status = (await verifySessionDetailed(cookie)).status;
    }

    if (status !== 'valid') {
      const url = request.nextUrl.clone();
      url.pathname = `/${locale}/auth/login`;
      url.search = '';
      url.searchParams.set('redirectTo', safeRedirectPath(`${pathWithoutLocale}${search}`, '/profile'));
      const response = NextResponse.redirect(url);
      if (cookie && status === 'rejected') {
        // Expired or revoked: drop it so the next visit skips verification.
        // A transient error (Firebase/WIF outage) keeps the cookie: it may
        // still be valid once the check can run again.
        response.cookies.delete(SESSION_COOKIE);
        response.cookies.delete(SESSION_HINT_COOKIE);
      }
      return response;
    }
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - sitemap.xml (sitemap)
     * - robots.txt (robots)
     * - root metadata routes (manifest.webmanifest, icon, apple-icon,
     *   opengraph-image, twitter-image): without this exclusion next-intl
     *   redirects them to /es/... and they answer 404
     * - public folder assets
     */
    '/((?!_next/static|_next/image|_vercel|favicon.ico|sitemap\\.xml|robots\\.txt|manifest\\.webmanifest$|(?:icon|apple-icon|opengraph-image|twitter-image)(?:$|/)|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
};

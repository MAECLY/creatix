import createIntlMiddleware from 'next-intl/middleware';
import { type NextRequest, NextResponse } from 'next/server';
import { routing } from '@/i18n/routing';
import { getCurrentUser } from '@/server/auth/session';

const intlMiddleware = createIntlMiddleware(routing);

/** Routes (without locale prefix) that require a signed-in user. */
const PROTECTED_ROUTES = ['/profile'];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip API routes
  if (pathname.startsWith('/api')) {
    return NextResponse.next();
  }

  const localeMatch = pathname.match(/^\/(es|en)(\/|$)/);
  const locale = localeMatch ? localeMatch[1] : routing.defaultLocale;
  const pathWithoutLocale = localeMatch ? pathname.replace(/^\/(es|en)/, '') || '/' : pathname;

  if (PROTECTED_ROUTES.some((route) => pathWithoutLocale.startsWith(route))) {
    // TODO(P3): getCurrentUser() verifies the Firebase session cookie.
    const user = await getCurrentUser();
    if (!user) {
      const url = request.nextUrl.clone();
      url.pathname = `/${locale}/auth/login`;
      url.search = '';
      url.searchParams.set('redirectTo', pathWithoutLocale);
      return NextResponse.redirect(url);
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
     * - public folder assets
     */
    '/((?!_next/static|_next/image|favicon.ico|sitemap\\.xml|robots\\.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};

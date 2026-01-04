import createMiddleware from 'next-intl/middleware';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const intlMiddleware = createMiddleware({
  // A list of all locales that are supported
  locales: ['en', 'ur'],

  // Used when no locale matches
  defaultLocale: 'en',

  // Don't use locale prefix for default locale
  localePrefix: 'as-needed'
});

export default function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Redirect /sign-in and /sign-up to root with locale
  if (pathname === '/sign-in' || pathname === '/sign-up') {
    const url = request.nextUrl.clone();
    url.pathname = '/';
    return NextResponse.redirect(url);
  }

  // Handle locale-prefixed sign-in/sign-up
  const localeMatch = pathname.match(/^\/(en|ur)\/(sign-in|sign-up)$/);
  if (localeMatch) {
    const url = request.nextUrl.clone();
    url.pathname = `/${localeMatch[1]}`;
    return NextResponse.redirect(url);
  }

  return intlMiddleware(request);
}

export const config = {
  // Match only internationalized pathnames
  matcher: ['/', '/(en|ur)/:path*', '/((?!api|_next|_vercel|.*\\..*).*)']
};

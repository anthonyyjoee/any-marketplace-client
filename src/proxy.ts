import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import createMiddleware from 'next-intl/middleware';

import { routing } from '@/i18n/routing';
import { refreshSession } from '@/lib/supabase/session';

const intlMiddleware = createMiddleware(routing);

/** Paths outside the localized store: the admin area and Supabase's auth callback. */
const UNLOCALIZED = ['/admin', '/auth'];

function isUnlocalized(pathname: string): boolean {
  return UNLOCALIZED.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

/**
 * Runs on every page request: next-intl redirects / to /id, detects the visitor's language and
 * keeps localized paths consistent (store pages only); then the Supabase session is refreshed.
 */
export default async function proxy(request: NextRequest) {
  const response = isUnlocalized(request.nextUrl.pathname)
    ? NextResponse.next({ request })
    : intlMiddleware(request);
  return refreshSession(request, response);
}

export const config = {
  // Everything except API routes, Next internals, developer pages and files with an extension.
  matcher: ['/((?!api|_next|_vercel|dev|.*\\..*).*)'],
};

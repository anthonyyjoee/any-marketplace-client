import createMiddleware from 'next-intl/middleware';

import { routing } from '@/i18n/routing';

/** Redirects / to /id, detects the visitor's language and keeps localized paths consistent. */
export default createMiddleware(routing);

export const config = {
  // Everything except API routes, Next internals, developer and admin pages, and files with an extension.
  matcher: ['/((?!api|_next|_vercel|dev|admin|.*\\..*).*)'],
};

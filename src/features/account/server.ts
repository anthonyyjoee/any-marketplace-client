import 'server-only';

import { getPathname, redirect } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import type { Href } from '@/lib/seo';
import { getServerAccessToken } from '@/lib/supabase/server';

export { pageParam } from './page-params';

/**
 * Sends a guest to sign in, and back to this account page afterwards. The API checks the token
 * again on every request; this only spares guests a page of errors.
 */
export async function requireSignedIn(href: Href, locale: Locale): Promise<void> {
  if (await getServerAccessToken()) return;
  redirect({
    href: { pathname: '/login', query: { next: getPathname({ href, locale }) } },
    locale,
  });
}

import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

import { safeNextPath } from '@/features/auth';
import { getPathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import type { Locale } from '@/i18n/routing';
import { getSupabaseServerClient } from '@/lib/supabase/server';

function localeOf(path: string): Locale {
  const segment = path.split('/')[1];
  return routing.locales.find((locale) => locale === segment) ?? routing.defaultLocale;
}

/**
 * Where Supabase sends people back to from email links (confirm sign-up, reset password) and
 * Google: exchanges the one-time code for a session cookie, then continues to `next`.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const next = safeNextPath(searchParams.get('next'), `/${routing.defaultLocale}`);
  const code = searchParams.get('code');

  if (code) {
    const supabase = await getSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, origin));
  }

  const login = getPathname({ href: '/login', locale: localeOf(next) });
  return NextResponse.redirect(new URL(`${login}?error=link`, origin));
}

'use server';

import { cookies } from 'next/headers';
import { hasLocale } from 'next-intl';

import { ADMIN_LOCALE_COOKIE } from '@/config/admin';
import { routing } from '@/i18n/routing';

const ONE_YEAR = 60 * 60 * 24 * 365;

/** Remembers the admin's language for a year; the page then renders again in it. */
export async function setAdminLocale(formData: FormData): Promise<void> {
  const locale = formData.get('locale');
  if (typeof locale !== 'string' || !hasLocale(routing.locales, locale)) return;
  (await cookies()).set(ADMIN_LOCALE_COOKIE, locale, {
    path: '/admin',
    maxAge: ONE_YEAR,
    sameSite: 'lax',
    httpOnly: true,
  });
}

import { cookies } from 'next/headers';
import { hasLocale } from 'next-intl';
import type { Messages } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';

import { ADMIN_LOCALE_COOKIE } from '@/config/admin';

import { routing } from './routing';

export default getRequestConfig(async ({ requestLocale }) => {
  // Store pages carry their locale in the URL; the admin's comes from the cookie its switcher sets.
  const requested = (await requestLocale) ?? (await cookies()).get(ADMIN_LOCALE_COOKIE)?.value;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  return {
    locale,
    timeZone: 'Asia/Jakarta',
    messages: ((await import(`../../messages/${locale}.json`)) as { default: Messages }).default,
  };
});

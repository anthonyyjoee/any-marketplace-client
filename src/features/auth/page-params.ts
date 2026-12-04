import type { Locale } from '@/i18n/routing';

/** Props of the localized auth pages; the [locale] layout has already rejected unknown locales. */
export type AuthPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string; error?: string }>;
};

export async function pageLocale(params: AuthPageProps['params']): Promise<Locale> {
  return (await params).locale as Locale;
}

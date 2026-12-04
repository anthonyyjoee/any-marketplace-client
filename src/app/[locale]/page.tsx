import { setRequestLocale } from 'next-intl/server';

import type { Locale } from '@/i18n/routing';

type HomePageProps = { params: Promise<{ locale: string }> };

export default async function HomePage({ params }: HomePageProps) {
  // The [locale] layout has already rejected unknown locales with a 404.
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  // The landing page arrives with the store pages; until then the route only proves routing works.
  return <main />;
}

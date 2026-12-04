import { setRequestLocale } from 'next-intl/server';

import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import type { Locale } from '@/i18n/routing';

type HomePageProps = { params: Promise<{ locale: string }> };

export default async function HomePage({ params }: HomePageProps) {
  // The [locale] layout has already rejected unknown locales with a 404.
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  // The landing page and header arrive with the store pages; until then the switcher lives here.
  return (
    <main className="mx-auto flex max-w-page justify-end px-4 py-4">
      <LanguageSwitcher />
    </main>
  );
}

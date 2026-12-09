import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';

import { JsonLd } from '@/components/seo/JsonLd';
import { brand } from '@/config/brand';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';
import { organization, website } from '@/lib/structured-data';

type HomePageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  return pageMetadata({
    href: '/',
    locale,
    title: { absolute: `${brand.name} · ${brand.tagline[locale]}` },
    description: brand.description[locale],
  });
}

export default async function HomePage({ params }: HomePageProps) {
  // The [locale] layout has already rejected unknown locales with a 404.
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  // Stand-in until the landing page sections are built: the store name and tagline.
  return (
    <div className="mx-auto flex max-w-page flex-col gap-2 px-4 py-section">
      <JsonLd data={[organization(locale), website(locale)]} />
      <h1 className="text-4xl">{brand.name}</h1>
      <p className="text-muted-foreground">{brand.tagline[locale]}</p>
    </div>
  );
}

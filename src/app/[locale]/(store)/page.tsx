import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { JsonLd } from '@/components/seo/JsonLd';
import { brand } from '@/config/brand';
import { LandingPage } from '@/features/landing';
import { getFeaturedProducts, getLandingContent } from '@/features/landing/server';
import { getStoreProfile } from '@/features/store-profile/server';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';
import { organization, website } from '@/lib/structured-data';

type HomePageProps = { params: Promise<{ locale: string }> };

// Refreshed when the API revalidates the landing content or products; the hourly refresh only
// heals a page built while the API was unreachable.
export const revalidate = 3600;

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
  const t = await getTranslations('landing');
  const [content, profile] = await Promise.all([getLandingContent(locale), getStoreProfile()]);
  const featured = await getFeaturedProducts(content?.featuredProductIds ?? [], locale);

  return (
    <>
      <JsonLd data={[organization(locale, profile), website(locale)]} />
      <LandingPage
        content={content}
        featured={featured}
        locale={locale}
        fallbackCta={t('fallbackCta')}
      />
    </>
  );
}

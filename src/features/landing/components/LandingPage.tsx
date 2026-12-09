import { brand } from '@/config/brand';
import type { ProductListItem } from '@/features/products';
import type { Locale } from '@/i18n/routing';

import type { LandingContent } from '../landing.api';
import { Faq } from './Faq';
import { FeaturedProducts } from './FeaturedProducts';
import { Hero } from './Hero';
import { Testimonials } from './Testimonials';
import { ValuePoints } from './ValuePoints';

type LandingPageProps = {
  content: LandingContent | null;
  featured: ProductListItem[];
  locale: Locale;
  /** Shown as the call to action when there is no content yet. */
  fallbackCta: string;
};

/**
 * The landing page sections in order. Empty sections are left out; without saved content the
 * page still has a hero with the store's tagline and a link to the products.
 */
export function LandingPage({ content, featured, locale, fallbackCta }: LandingPageProps) {
  const hero = content?.hero ?? {
    title: brand.name,
    subtitle: brand.tagline[locale],
    cta: { label: fallbackCta, href: '/products' },
    image: null,
  };

  const values = content?.values ?? [];

  return (
    <>
      <Hero hero={hero} locale={locale} />
      {(values.length > 0 || featured.length > 0) && (
        // One gap between these two white sections instead of each section's own padding.
        <div className="flex flex-col gap-section py-section">
          <ValuePoints values={values} />
          <FeaturedProducts products={featured} />
        </div>
      )}
      <Testimonials items={content?.testimonials ?? []} />
      <Faq items={content?.faq ?? []} />
    </>
  );
}

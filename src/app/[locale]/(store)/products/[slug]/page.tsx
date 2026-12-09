import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { cache } from 'react';

import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { categoryHref, categoryPath } from '@/features/categories';
import { getCategories } from '@/features/categories/server';
import {
  largestImageUrl,
  ProductDetail,
  ProductPurchase,
  productStructuredData,
} from '@/features/products';
import type { Product } from '@/features/products';
import { getProduct } from '@/features/products/server';
import type { Locale } from '@/i18n/routing';
import { absoluteUrl, localizedPath, pageMetadata } from '@/lib/seo';
import type { Href } from '@/lib/seo';

type ProductPageProps = { params: Promise<{ locale: string; slug: string }> };

// Pages are rendered on first visit and cached until the API revalidates `products`; the hourly
// refresh only heals a page rendered while the API was unreachable.
export const revalidate = 3600;

export function generateStaticParams(): { slug: string }[] {
  return [];
}

/** Metadata and the page ask for the same product once per request. */
const loadProduct = cache(getProduct);

function productHref(slug: string): Href {
  return { pathname: '/products/[slug]', params: { slug } };
}

/** The product's route in each language, from its slugs. */
function productHrefs(product: Product): Record<Locale, Href> {
  return { id: productHref(product.slugs.id), en: productHref(product.slugs.en) };
}

async function load(params: ProductPageProps['params']) {
  const { locale: raw, slug } = await params;
  const locale = raw as Locale;
  const product = await loadProduct(decodeURIComponent(slug), locale);
  if (!product) notFound();
  return { locale, slug, product };
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { locale, product } = await load(params);
  const image = product.images[0];
  return pageMetadata({
    href: productHrefs(product),
    locale,
    title: product.seo.title ?? product.name,
    description: product.seo.description ?? product.description.slice(0, 160),
    ...(image && { image: { url: largestImageUrl(image.url), alt: image.alt } }),
  });
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { locale, slug, product } = await load(params);
  setRequestLocale(locale);
  // A link in the other language (or an old slug) lands on this language's address.
  if (decodeURIComponent(slug) !== product.slug) {
    permanentRedirect(localizedPath(productHref(product.slug), locale));
  }
  const t = await getTranslations('products.listing');
  const href = productHref(product.slug);
  const categories = categoryPath(await getCategories(locale), product.categoryId);

  return (
    <div className="mx-auto flex max-w-page flex-col gap-6 px-4 py-12">
      <Breadcrumbs
        items={[
          { name: t('title'), href: '/products' },
          ...categories.map((item) => ({ name: item.name, href: categoryHref(item.slug) })),
          { name: product.name, href },
        ]}
      />
      <ProductDetail product={product}>
        <ProductPurchase product={product} />
      </ProductDetail>
      <JsonLd data={productStructuredData(product, absoluteUrl(localizedPath(href, locale)))} />
    </div>
  );
}

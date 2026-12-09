import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { flattenTree } from '@/features/categories';
import { getCategories } from '@/features/categories/server';
import { parseListingQuery, ProductListing } from '@/features/products';
import type { ListingSearchParams } from '@/features/products';
import { listProducts } from '@/features/products/server';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';

type ProductsPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<ListingSearchParams>;
};

export async function generateMetadata({
  params,
  searchParams,
}: ProductsPageProps): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const query = parseListingQuery(await searchParams);
  const t = await getTranslations({ locale, namespace: 'products.listing' });
  return pageMetadata({
    href: '/products',
    locale,
    title: t('title'),
    description: t('description'),
    // Search results are endless variations of the same list.
    noindex: Boolean(query.q),
  });
}

export default async function ProductsPage({ params, searchParams }: ProductsPageProps) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations('products.listing');
  const query = parseListingQuery(await searchParams);
  const categories = await getCategories(locale);
  const categoryId = query.category
    ? categories.find((category) => category.slug === query.category)?.id
    : undefined;
  const result = await listProducts({
    locale,
    q: query.q,
    categoryId,
    sort: query.sort,
    page: query.page,
  });

  return (
    <div className="mx-auto flex max-w-page flex-col gap-6 px-4 py-12">
      <Breadcrumbs items={[{ name: t('title'), href: '/products' }]} />
      <h1 className="text-3xl">{t('title')}</h1>
      <ProductListing
        base="/products"
        query={query}
        result={result}
        categories={flattenTree(categories)}
      />
    </div>
  );
}

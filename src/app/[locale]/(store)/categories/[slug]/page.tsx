import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { cache } from 'react';

import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { brand } from '@/config/brand';
import { categoryHref, categoryPath, childCategories, flattenTree } from '@/features/categories';
import { getCategories } from '@/features/categories/server';
import { parseListingQuery, ProductListing } from '@/features/products';
import type { ListingSearchParams } from '@/features/products';
import { listProducts } from '@/features/products/server';
import { Link } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';

type CategoryPageProps = {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<ListingSearchParams>;
};

/** Metadata and the page read the same lists once per request. */
const loadCategories = cache(getCategories);

async function load(params: CategoryPageProps['params']) {
  const { locale: raw, slug } = await params;
  const locale = raw as Locale;
  const categories = await loadCategories(locale);
  const category = categories.find((item) => item.slug === decodeURIComponent(slug));
  if (!category) notFound();
  return { locale, categories, category };
}

export async function generateMetadata({
  params,
  searchParams,
}: CategoryPageProps): Promise<Metadata> {
  const { locale, category } = await load(params);
  const t = await getTranslations({ locale, namespace: 'products.category' });
  // The category's slug in each language, for hreflang.
  const slugs = Object.fromEntries(
    await Promise.all(
      routing.locales.map(async (other) => {
        const match = (await loadCategories(other)).find((item) => item.id === category.id);
        return [other, categoryHref(match?.slug ?? category.slug)] as const;
      }),
    ),
  ) as Record<Locale, ReturnType<typeof categoryHref>>;
  return pageMetadata({
    href: slugs,
    locale,
    title: category.name,
    description: t('description', { category: category.name, store: brand.name }),
    noindex: Boolean(parseListingQuery(await searchParams).q),
  });
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const { locale, categories, category } = await load(params);
  setRequestLocale(locale);
  const t = await getTranslations('products');
  const query = parseListingQuery(await searchParams);
  const result = await listProducts({
    locale,
    q: query.q,
    categoryId: category.id,
    sort: query.sort,
    page: query.page,
  });
  const children = childCategories(categories, category.id);
  const base = categoryHref(category.slug);

  return (
    <div className="mx-auto flex max-w-page flex-col gap-6 px-4 py-12">
      <Breadcrumbs
        items={[
          { name: t('listing.title'), href: '/products' },
          ...categoryPath(categories, category.id).map((item) => ({
            name: item.name,
            href: categoryHref(item.slug),
          })),
        ]}
      />
      <h1 className="text-3xl">{category.name}</h1>
      {children.length > 0 && (
        <nav aria-label={t('category.subcategories')}>
          <ul className="flex flex-wrap gap-2">
            {children.map((child) => (
              <li key={child.id}>
                <Link
                  href={categoryHref(child.slug)}
                  className="inline-flex h-control items-center rounded-full border border-border px-4 text-sm transition-colors duration-fast hover:bg-secondary"
                >
                  {child.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <ProductListing
        base={base}
        query={query}
        result={result}
        categories={flattenTree(categories)}
        category={category.slug}
      />
    </div>
  );
}

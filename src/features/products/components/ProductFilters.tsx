import { Search } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import type { CategoryWithDepth } from '@/features/categories';
import { getPathname } from '@/i18n/navigation';

import { PRODUCT_SORTS } from '../listing-query';
import type { ListingQuery } from '../listing-query';

type ProductFiltersProps = {
  query: ListingQuery;
  categories: CategoryWithDepth[];
};

const SORT_LABELS = {
  'createdAt:desc': 'newest',
  'price:asc': 'priceAsc',
  'price:desc': 'priceDesc',
} as const;

/**
 * Search, category and sort as a plain GET form to the product list, so filtering works without
 * JavaScript and every result has a shareable URL. Submitting starts again at page 1.
 */
export function ProductFilters({ query, categories }: ProductFiltersProps) {
  const t = useTranslations('products.filters');
  const locale = useLocale();

  return (
    <form
      action={getPathname({ href: '/products', locale })}
      method="get"
      role="search"
      aria-label={t('label')}
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6 lg:items-end"
    >
      <div className="flex flex-col gap-1.5 sm:col-span-2 lg:col-span-3">
        <Label htmlFor="products-q">{t('search')}</Label>
        <Input
          id="products-q"
          name="q"
          type="search"
          defaultValue={query.q}
          placeholder={t('searchPlaceholder')}
          maxLength={100}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="products-category">{t('category')}</Label>
        <Select
          id="products-category"
          name="category"
          defaultValue={query.category ?? ''}
          options={[
            { value: '', label: t('allCategories') },
            ...categories.map(({ category, depth }) => ({
              value: category.slug,
              label: category.name,
              depth,
            })),
          ]}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="products-sort">{t('sort')}</Label>
        <Select
          id="products-sort"
          name="sort"
          defaultValue={query.sort}
          options={PRODUCT_SORTS.map((sort) => ({
            value: sort,
            label: t(`sorts.${SORT_LABELS[sort]}`),
          }))}
        />
      </div>
      <Button type="submit">
        <Search aria-hidden />
        {t('apply')}
      </Button>
    </form>
  );
}

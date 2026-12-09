import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import type { CategoryWithDepth } from '@/features/categories';
import { Link } from '@/i18n/navigation';
import type { Href } from '@/lib/seo';

import { withQuery } from '../listing-href';
import { listingSearch } from '../listing-query';
import type { ListingQuery } from '../listing-query';
import type { ProductPage } from '../products.api';
import { Pagination } from './Pagination';
import { ProductCard } from './ProductCard';
import { ProductFilters } from './ProductFilters';

/** Cards in the widest grid's first row, whose images load at once. */
const FIRST_ROW = 4;

type ProductListingProps = {
  /** The list's own page: all products, or a category. */
  base: Href;
  query: ListingQuery;
  /** null when the products couldn't be loaded. */
  result: ProductPage | null;
  categories: CategoryWithDepth[];
  /** The category page's own category, chosen in the filter. */
  category?: string;
};

/** Filters, the product grid and pagination, shared by the product list and category pages. */
export function ProductListing({ base, query, result, categories, category }: ProductListingProps) {
  const t = useTranslations('products.listing');
  const filtered = Boolean(query.q || query.category);

  return (
    <div className="flex flex-col gap-8">
      <ProductFilters
        query={{ ...query, category: category ?? query.category }}
        categories={categories}
      />
      {result === null ? (
        <FormAlert>{t('error')}</FormAlert>
      ) : result.items.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-section text-center">
          <p className="text-lg">{filtered ? t('noMatches') : t('empty')}</p>
          {filtered && (
            <Button asChild variant="outline">
              <Link href={base}>{t('clearFilters')}</Link>
            </Button>
          )}
        </div>
      ) : (
        <>
          <p className="text-sm text-muted-foreground" role="status">
            {t('count', { count: result.meta.total })}
          </p>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
            {result.items.map((product, index) => (
              <li key={product.id}>
                <ProductCard product={product} eager={index < FIRST_ROW} />
              </li>
            ))}
          </ul>
          <Pagination
            page={result.meta.page}
            totalPages={result.meta.totalPages}
            hrefFor={(page) => withQuery(base, listingSearch({ ...query, page }))}
          />
        </>
      )}
    </div>
  );
}

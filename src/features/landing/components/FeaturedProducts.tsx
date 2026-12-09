import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { ProductCard } from '@/features/products';
import type { ProductListItem } from '@/features/products';
import { Link } from '@/i18n/navigation';

/** The products the admin picked, with a link to the full catalog. */
export function FeaturedProducts({ products }: { products: ProductListItem[] }) {
  const t = useTranslations('landing');
  if (products.length === 0) return null;

  return (
    <section aria-labelledby="landing-featured" className="mx-auto w-full max-w-page px-4">
      <div className="mb-8 flex items-end justify-between gap-4">
        <h2 id="landing-featured" className="text-3xl">
          {t('featuredTitle')}
        </h2>
        <Button asChild variant="outline">
          <Link href="/products">{t('viewAll')}</Link>
        </Button>
      </div>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
        {products.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}

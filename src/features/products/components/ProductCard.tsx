import Image from 'next/image';
import { useTranslations } from 'next-intl';

import { Badge } from '@/components/ui/badge';
import { Link } from '@/i18n/navigation';

import type { ProductListItem } from '../products.types';
import { Price } from './Price';

type ProductCardProps = {
  product: ProductListItem;
  /** The card's width at each breakpoint, so the right image size is picked. */
  sizes?: string;
  /** Load the image at once: for the first row, which holds the page's largest image. */
  eager?: boolean;
};

/** A product in a grid: image, name and price, linking to its page. Sold-out products stay listed. */
export function ProductCard({
  product,
  sizes = '(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw',
  eager = false,
}: ProductCardProps) {
  const t = useTranslations('products.card');

  return (
    <article className="group relative flex flex-col gap-3">
      <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
        {product.image && (
          <Image
            src={product.image.url}
            alt={product.image.alt}
            fill
            sizes={sizes}
            {...(eager && { loading: 'eager' as const })}
            className="object-cover transition-transform duration-normal group-hover:scale-105"
          />
        )}
        {product.soldOut ? (
          <Badge variant="secondary" className="absolute top-2 left-2">
            {t('soldOut')}
          </Badge>
        ) : (
          product.compareAtPrice != null &&
          product.compareAtPrice > product.price && (
            <Badge variant="sale" className="absolute top-2 left-2">
              {t('sale')}
            </Badge>
          )
        )}
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="text-base font-medium">
          <Link
            href={{ pathname: '/products/[slug]', params: { slug: product.slug } }}
            // The whole card is clickable through the link's ::after.
            className="after:absolute after:inset-0"
          >
            {product.name}
          </Link>
        </h3>
        <Price
          price={product.price}
          priceMax={product.priceMax}
          compareAtPrice={product.compareAtPrice}
        />
      </div>
    </article>
  );
}

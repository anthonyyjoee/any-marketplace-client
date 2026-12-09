import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { Badge } from '@/components/ui/badge';

import type { Product } from '../products.types';
import { GalleryProvider } from './GalleryContext';
import { Price } from './Price';
import { ProductGallery } from './ProductGallery';

type ProductDetailProps = {
  product: Product;
  /** Shown under the title: the variant picker and purchase controls. */
  children?: ReactNode;
};

/** The product page body: gallery, name, price, stock status and description. */
export function ProductDetail({ product, children }: ProductDetailProps) {
  const t = useTranslations('products.detail');

  return (
    <GalleryProvider>
      <div className="grid gap-8 md:grid-cols-2 md:gap-12">
        <ProductGallery images={product.images} />
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <h1 className="text-3xl">{product.name}</h1>
            {children ?? (
              <>
                <Price
                  price={product.price}
                  priceMax={product.priceMax}
                  compareAtPrice={product.compareAtPrice}
                  className="text-xl"
                />
                {product.soldOut && (
                  <Badge variant="secondary" className="self-start">
                    {t('soldOut')}
                  </Badge>
                )}
              </>
            )}
            {product.type === 'digital' && (
              <p className="text-sm text-muted-foreground">{t('digital')}</p>
            )}
          </div>
          <section aria-labelledby="product-description" className="flex flex-col gap-2">
            <h2 id="product-description" className="text-lg">
              {t('description')}
            </h2>
            <p className="whitespace-pre-line text-muted-foreground">{product.description}</p>
          </section>
        </div>
      </div>
    </GalleryProvider>
  );
}

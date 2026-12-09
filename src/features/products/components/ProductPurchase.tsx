'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { AddToCart } from '@/features/cart';

import type { Product } from '../products.types';
import { findVariant, initialSelection, selectValue } from '../variant-selection';
import { useShowImage } from './GalleryContext';
import { Price } from './Price';
import { VariantPicker } from './VariantPicker';

/**
 * Choosing what to buy: one value per option, then the chosen variant's price, whether it can be
 * bought, and the quantity to add to the cart. Sold out variants stay visible with "Stok habis".
 * Picking a value that an image is linked to shows that image in the gallery.
 */
export function ProductPurchase({ product }: { product: Product }) {
  const t = useTranslations('products.picker');
  const [selection, setSelection] = useState(() => initialSelection(product.variants));
  const variant = findVariant(product.options, product.variants, selection);
  const showImage = useShowImage();

  function select(optionKey: string, value: string) {
    setSelection((current) => selectValue(product.variants, current, optionKey, value));
    const linked = product.images.findIndex(
      ({ option }) => option?.key === optionKey && option.value === value,
    );
    if (linked !== -1) showImage(linked);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2" aria-live="polite">
        {variant ? (
          <Price
            price={variant.price}
            compareAtPrice={variant.compareAtPrice}
            className="text-xl"
          />
        ) : (
          <Price price={product.price} priceMax={product.priceMax} className="text-xl" />
        )}
        {!variant ? (
          <p className="text-sm text-muted-foreground">{t('unavailable')}</p>
        ) : variant.soldOut ? (
          <Badge variant="secondary" className="self-start">
            {t('soldOut')}
          </Badge>
        ) : (
          <Badge variant="success" className="self-start">
            {t('available')}
          </Badge>
        )}
      </div>
      {product.options.length > 0 && (
        <VariantPicker
          options={product.options}
          variants={product.variants}
          selection={selection}
          onSelect={select}
        />
      )}
      <AddToCart variant={variant} />
    </div>
  );
}

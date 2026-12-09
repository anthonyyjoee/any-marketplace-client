import { useTranslations } from 'next-intl';

import { formatRupiah } from '@/lib/format';
import { cn } from '@/lib/utils';

type PriceProps = {
  price: number;
  /** Highest price among the variants; shows "From <price>" when it differs. */
  priceMax?: number;
  /** Price before discount, struck through when higher than the price. */
  compareAtPrice?: number | null;
  className?: string;
};

/** A product's price in rupiah, with the pre-discount price when there is one. */
export function Price({ price, priceMax, compareAtPrice, className }: PriceProps) {
  const t = useTranslations('products.price');
  const amount = formatRupiah(price);
  const onSale = compareAtPrice != null && compareAtPrice > price;

  return (
    <p className={cn('flex flex-wrap items-baseline gap-x-2', className)}>
      <span className="font-semibold text-price">
        {priceMax != null && priceMax > price ? t('from', { price: amount }) : amount}
      </span>
      {onSale && (
        <s className="text-sm text-muted-foreground">
          <span className="sr-only">{t('before')} </span>
          {formatRupiah(compareAtPrice)}
        </s>
      )}
    </p>
  );
}

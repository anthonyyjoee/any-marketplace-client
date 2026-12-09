'use client';

import { ShoppingCart } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';

import { useCart } from '../hooks/useCart';

/** The header's cart link, with the number of items once the cart has loaded. */
export function CartLink() {
  const t = useTranslations('cart.link');
  const count = useCart().data?.itemCount ?? 0;

  return (
    <Link
      href="/cart"
      aria-label={count > 0 ? t('labelWithCount', { count }) : t('label')}
      className="relative inline-flex size-control items-center justify-center rounded-md text-foreground transition-colors duration-fast hover:bg-secondary"
    >
      <ShoppingCart aria-hidden className="size-5" />
      {count > 0 && (
        <span
          aria-hidden
          className="absolute top-0 right-0 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-semibold text-primary-foreground"
        >
          {count > 99 ? '99+' : count}
        </span>
      )}
    </Link>
  );
}

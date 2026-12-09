'use client';

import { Trash2 } from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { Link } from '@/i18n/navigation';
import { errorMessageKey } from '@/lib/api/error-messages';
import { formatRupiah } from '@/lib/format';

import type { CartLine } from '../cart.types';
import { useRemoveCartItem, useUpdateCartItem } from '../hooks/useCartMutations';
import { QuantityStepper } from './QuantityStepper';

/** One cart line: the variant, its price, quantity and total, and what blocks buying it. */
export function CartLineItem({ line, eager = false }: { line: CartLine; eager?: boolean }) {
  const t = useTranslations('cart.line');
  const messages = useTranslations();
  const update = useUpdateCartItem();
  const remove = useRemoveCartItem();
  const busy = update.isPending || remove.isPending;
  const error = update.error ?? remove.error;
  // A line over the stock can still be lowered; one that can't be bought at all can only go.
  const canChange = line.issue === null || line.issue === 'exceedsStock';

  return (
    <li className="flex gap-4 py-6">
      <div className="relative size-24 shrink-0 overflow-hidden rounded-md bg-muted">
        {line.image && (
          <Image
            src={line.image.url}
            alt={line.image.alt}
            fill
            sizes="96px"
            loading={eager ? 'eager' : 'lazy'}
            className="object-cover"
          />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex min-w-0 flex-col gap-1">
            <Link
              href={{ pathname: '/products/[slug]', params: { slug: line.slug } }}
              className="font-medium hover:underline"
            >
              {line.name}
            </Link>
            {line.options.length > 0 && (
              <p className="text-sm text-muted-foreground">
                {line.options.map((option) => `${option.name}: ${option.value}`).join(' · ')}
              </p>
            )}
            <p className="text-sm text-muted-foreground">
              {t('unitPrice', { price: formatRupiah(line.price) })}
            </p>
          </div>
          <p className="font-semibold text-price">{formatRupiah(line.lineTotal)}</p>
        </div>
        {line.issue && (
          <p className="text-sm text-destructive">
            {line.issue === 'exceedsStock'
              ? t('exceedsStock', { max: line.maxQuantity })
              : t(line.issue)}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-3">
          {canChange && (
            <QuantityStepper
              value={line.quantity}
              max={Math.max(line.maxQuantity, 1)}
              disabled={busy}
              label={t('quantity', { name: line.name })}
              onChange={(quantity) => update.mutate({ id: line.id, quantity })}
            />
          )}
          {line.issue === 'exceedsStock' && line.maxQuantity > 0 && (
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => update.mutate({ id: line.id, quantity: line.maxQuantity })}
            >
              {t('useMax', { max: line.maxQuantity })}
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            disabled={busy}
            onClick={() => remove.mutate(line.id)}
            aria-label={t('removeLabel', { name: line.name })}
          >
            <Trash2 aria-hidden />
            {t('remove')}
          </Button>
        </div>
        {error && <FormAlert>{messages(errorMessageKey(error))}</FormAlert>}
      </div>
    </li>
  );
}

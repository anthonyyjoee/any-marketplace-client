'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocale } from 'next-intl';
import { useState } from 'react';

import { CART_QUERY_ROOT } from '@/features/cart';
import { getPathname } from '@/i18n/navigation';
import { ApiError } from '@/lib/api/api-error';

import { placeOrder } from '../checkout.api';
import type { CheckoutRequest } from '../checkout.api';

/** Errors that mean the cart is no longer what checkout showed. */
const CART_ERRORS = new Set(['CART_EMPTY', 'CART_NOT_READY', 'CART_CHANGED', 'OUT_OF_STOCK']);

/**
 * Places the order and sends the customer to the payment page (CHK-3). One idempotency key per
 * review of the order: retrying after a failure reuses it, so the order is never placed twice.
 */
export function usePlaceOrder() {
  const locale = useLocale();
  const queryClient = useQueryClient();
  const [idempotencyKey] = useState(() => crypto.randomUUID());

  return useMutation({
    mutationFn: async (input: Omit<CheckoutRequest, 'returnUrl'>) => {
      const returnUrl = new URL(
        getPathname({ href: '/checkout/complete', locale }),
        window.location.origin,
      ).toString();
      return placeOrder(locale, idempotencyKey, { ...input, returnUrl });
    },
    onSuccess: (result) => {
      if (result.checkoutUrl) window.location.assign(result.checkoutUrl);
    },
    onError: async (error) => {
      if (error instanceof ApiError && CART_ERRORS.has(error.code)) {
        await queryClient.invalidateQueries({ queryKey: CART_QUERY_ROOT });
      }
    },
  });
}

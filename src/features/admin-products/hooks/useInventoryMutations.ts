'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { storeProduct } from '../product-cache';
import { setVariantPrice, setVariantStock } from '../products.api';
import type { VariantRef } from '../products.api';

type PriceVariables = VariantRef & { price: number; compareAtPrice: number | null };
type StockVariables = VariantRef & { stock: number; expectedStock: number };

export function useSetVariantPrice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, variantId, ...body }: PriceVariables) =>
      setVariantPrice({ productId, variantId }, body),
    onSuccess: (product) => storeProduct(queryClient, product),
  });
}

export function useSetVariantStock() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, variantId, ...body }: StockVariables) =>
      setVariantStock({ productId, variantId }, body),
    onSuccess: (product) => storeProduct(queryClient, product),
  });
}

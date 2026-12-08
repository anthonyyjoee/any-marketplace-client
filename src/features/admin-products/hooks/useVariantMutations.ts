'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { OptionsBody } from '../options-form';
import { storeProduct } from '../product-cache';
import { setProductOptions, updateVariant } from '../products.api';
import type { UpdateVariantBody, VariantRef } from '../products.api';

export function useSetProductOptions(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (options: OptionsBody) => setProductOptions(productId, options),
    onSuccess: (product) => storeProduct(queryClient, product),
  });
}

export function useUpdateVariant() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, variantId, ...body }: VariantRef & UpdateVariantBody) =>
      updateVariant({ productId, variantId }, body),
    onSuccess: (product) => storeProduct(queryClient, product),
  });
}

'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { OptionsBody } from '../options-form';
import { storeProduct } from '../product-cache';
import { saveVariants, setProductOptions } from '../products.api';
import type { VariantChange } from '../products.api';

export function useSetProductOptions(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (options: OptionsBody) => setProductOptions(productId, options),
    onSuccess: (product) => storeProduct(queryClient, product),
  });
}

/** Saves the variant table: every variant's changed fields in one request. */
export function useSaveVariants(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variants: VariantChange[]) => saveVariants(productId, variants),
    onSuccess: (product) => storeProduct(queryClient, product),
  });
}

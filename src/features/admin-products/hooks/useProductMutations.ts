'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { storeProduct } from '../product-cache';
import { archiveProduct, createProduct, duplicateProduct, updateProduct } from '../products.api';
import type { CreateProductBody, UpdateProductBody } from '../products.api';

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateProductBody) => createProduct(body),
    onSuccess: (product) => storeProduct(queryClient, product),
  });
}

export function useUpdateProduct(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: UpdateProductBody) => updateProduct(id, body),
    onSuccess: (product) => storeProduct(queryClient, product),
  });
}

export function useArchiveProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => archiveProduct(id),
    onSuccess: (product) => storeProduct(queryClient, product),
  });
}

/** Resolves with the copy, a new draft. */
export function useDuplicateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => duplicateProduct(id),
    onSuccess: (copy) => storeProduct(queryClient, copy),
  });
}

'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { storeProduct } from '../product-cache';
import { createProduct, updateProduct } from '../products.api';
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

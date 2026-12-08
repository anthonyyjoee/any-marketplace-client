'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { productKeys } from '../admin-products.constants';
import { fetchProduct, fetchProducts } from '../products.api';
import type { ProductListQuery } from '../products.api';

/** One page of the product list. The previous page stays on screen while the next one loads. */
export function useProducts(query: ProductListQuery) {
  return useQuery({
    queryKey: productKeys.list(query),
    queryFn: () => fetchProducts(query),
    placeholderData: keepPreviousData,
  });
}

/** A product with its variants, images and digital files. */
export function useProduct(id: string) {
  return useQuery({ queryKey: productKeys.detail(id), queryFn: () => fetchProduct(id) });
}

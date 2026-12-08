'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { productKeys } from '../admin-products.constants';
import {
  addDigitalFile,
  deleteDigitalFile,
  importLicenseKeys,
  uploadDigitalFile,
} from '../media.api';
import { refreshProduct, storeProduct } from '../product-cache';
import type { AdminProduct } from '../products.api';

/** Uploads a file privately and attaches it to the product under its own name. */
export function useAddDigitalFile(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (file: File) => {
      const { storageKey, filename } = await uploadDigitalFile(file);
      return addDigitalFile(productId, { storageKey, filename });
    },
    onSuccess: (product) => storeProduct(queryClient, product),
  });
}

export function useDeleteDigitalFile(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (fileId: string) => deleteDigitalFile(productId, fileId),
    onSuccess: () => refreshProduct(queryClient, productId),
  });
}

/** Imports keys; the product's page then shows the pool's new size. */
export function useImportLicenseKeys(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (keys: string[]) => importLicenseKeys(productId, keys),
    onSuccess: ({ available, low }) =>
      queryClient.setQueryData<AdminProduct>(productKeys.detail(productId), (product) =>
        product ? { ...product, licenseKeys: { available, low } } : product,
      ),
  });
}

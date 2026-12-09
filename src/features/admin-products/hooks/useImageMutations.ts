'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  addProductImage,
  deleteProductImage,
  reorderProductImages,
  updateImageAlt,
  updateImageOption,
  uploadImage,
} from '../media.api';
import type { AdminProductImage } from '../media.api';
import { refreshProduct, storeProduct } from '../product-cache';

/** Uploads one image and adds it at the end of the product's images. */
export function useAddImage(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (file: File) => {
      const uploaded = await uploadImage(file);
      return addProductImage(productId, uploaded.id);
    },
    onSuccess: (product) => storeProduct(queryClient, product),
  });
}

export function useReorderImages(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (ids: string[]) => reorderProductImages(productId, ids),
    onSuccess: (product) => storeProduct(queryClient, product),
  });
}

export function useUpdateImageAlt(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ imageId, alt }: { imageId: string; alt: { id: string; en: string } }) =>
      updateImageAlt(productId, imageId, alt),
    onSuccess: (product) => storeProduct(queryClient, product),
  });
}

export function useUpdateImageOption(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ imageId, option }: { imageId: string; option: AdminProductImage['option'] }) =>
      updateImageOption(productId, imageId, option),
    onSuccess: (product) => storeProduct(queryClient, product),
  });
}

export function useDeleteImage(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (imageId: string) => deleteProductImage(productId, imageId),
    onSuccess: () => refreshProduct(queryClient, productId),
  });
}

import { unwrap } from '@/lib/api/api-error';
import { browserApi } from '@/lib/api/browser';
import type { components } from '@/types/api';

import { PRODUCT_SEARCH_SIZE } from './admin-content.constants';

export type AdminContent = components['schemas']['AdminContent'];
export type LandingContent = components['schemas']['LandingContent'];
type UploadedImage = components['schemas']['UploadedImage'];
/** A product to feature: its id and Indonesian name. */
export type ProductChoice = { id: string; name: string };

const CONTENT_PATH = '/api/v1/admin/content/{key}';
const landing = { params: { path: { key: 'landing' as const } } };

export async function fetchLandingContent(): Promise<AdminContent> {
  const { data } = await unwrap(browserApi.GET(CONTENT_PATH, landing));
  return data;
}

export async function saveLandingContent(body: {
  id: LandingContent;
  en: LandingContent;
}): Promise<AdminContent> {
  const { data } = await unwrap(browserApi.PUT(CONTENT_PATH, { ...landing, body }));
  return data;
}

/** Stores an image as WebP in every size; the content keeps its base URL. */
export async function uploadContentImage(file: File): Promise<UploadedImage> {
  const { data } = await unwrap(
    browserApi.POST('/api/v1/admin/uploads', {
      body: { kind: 'image', file: file.name },
      bodySerializer: () => {
        const form = new FormData();
        form.append('kind', 'image');
        form.append('file', file);
        return form;
      },
    }),
  );
  if (data.kind !== 'image') throw new Error('The API stored the image as another kind of file');
  return data;
}

/** Products on sale whose name or SKU matches, to pick one to feature. */
export async function searchProducts(q: string): Promise<ProductChoice[]> {
  const { data } = await unwrap(
    browserApi.GET('/api/v1/admin/products', {
      params: { query: { q, status: 'active', pageSize: PRODUCT_SEARCH_SIZE } },
    }),
  );
  return data.map((product) => ({ id: product.id, name: product.name.id }));
}

/** The names of featured products that are still on sale; the others are left out. */
export async function fetchProductNames(ids: readonly string[]): Promise<ProductChoice[]> {
  if (ids.length === 0) return [];
  const { data } = await unwrap(
    browserApi.GET('/api/v1/products', {
      params: { query: { ids: ids.join(','), pageSize: ids.length, locale: 'id' } },
    }),
  );
  return data.map((product) => ({ id: product.id, name: product.name }));
}

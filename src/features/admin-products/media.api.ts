import { unwrap } from '@/lib/api/api-error';
import { browserApi } from '@/lib/api/browser';
import type { components } from '@/types/api';

import type { AdminProduct } from './products.api';

export type AdminProductImage = components['schemas']['AdminProductImage'];
type UploadedImage = components['schemas']['UploadedImage'];
type Localized = components['schemas']['Localized'];

const UPLOAD_PATH = '/api/v1/admin/uploads';
const IMAGES_PATH = '/api/v1/admin/products/{id}/images';
const IMAGE_PATH = '/api/v1/admin/products/{id}/images/{imageId}';

/** Sends a file as multipart form data; the spec types the binary part as a string. */
function uploadFile(kind: 'image' | 'digital-file', file: File) {
  return unwrap(
    browserApi.POST(UPLOAD_PATH, {
      body: { kind, file: file.name },
      bodySerializer: () => {
        const form = new FormData();
        form.append('kind', kind);
        form.append('file', file);
        return form;
      },
    }),
  );
}

/** Stores an image as WebP in every size; attach it to a product with `addProductImage`. */
export async function uploadImage(file: File): Promise<UploadedImage> {
  const { data } = await uploadFile('image', file);
  if (data.kind !== 'image') throw new Error('The API stored the image as another kind of file');
  return data;
}

export async function addProductImage(productId: string, uploadId: string): Promise<AdminProduct> {
  const { data } = await unwrap(
    browserApi.POST(IMAGES_PATH, { params: { path: { id: productId } }, body: { uploadId } }),
  );
  return data;
}

/** Saves the order of every image of the product, the main one first. */
export async function reorderProductImages(
  productId: string,
  ids: string[],
): Promise<AdminProduct> {
  const { data } = await unwrap(
    browserApi.PUT(`${IMAGES_PATH}/order`, { params: { path: { id: productId } }, body: { ids } }),
  );
  return data;
}

export async function updateImageAlt(
  productId: string,
  imageId: string,
  alt: Localized,
): Promise<AdminProduct> {
  const { data } = await unwrap(
    browserApi.PATCH(IMAGE_PATH, { params: { path: { id: productId, imageId } }, body: { alt } }),
  );
  return data;
}

export async function deleteProductImage(productId: string, imageId: string): Promise<void> {
  await unwrap(browserApi.DELETE(IMAGE_PATH, { params: { path: { id: productId, imageId } } }));
}

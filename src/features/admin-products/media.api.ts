import { unwrap } from '@/lib/api/api-error';
import { browserApi } from '@/lib/api/browser';
import type { components } from '@/types/api';

import type { AdminProduct } from './products.api';

export type AdminProductImage = components['schemas']['AdminProductImage'];
type UploadedImage = components['schemas']['UploadedImage'];
type UploadedDigitalFile = components['schemas']['UploadedDigitalFile'];
export type KeyImport = components['schemas']['LicenseKeyImport'];
type Localized = components['schemas']['Localized'];

const UPLOAD_PATH = '/api/v1/admin/uploads';
const IMAGES_PATH = '/api/v1/admin/products/{id}/images';
const IMAGE_PATH = '/api/v1/admin/products/{id}/images/{imageId}';
const FILES_PATH = '/api/v1/admin/products/{id}/files';
const FILE_PATH = '/api/v1/admin/products/{id}/files/{fileId}';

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

/** Shows the image in the store's gallery when the buyer picks that value; null for any choice. */
export async function updateImageOption(
  productId: string,
  imageId: string,
  option: AdminProductImage['option'],
): Promise<AdminProduct> {
  const { data } = await unwrap(
    browserApi.PATCH(IMAGE_PATH, {
      params: { path: { id: productId, imageId } },
      body: { option },
    }),
  );
  return data;
}

export async function deleteProductImage(productId: string, imageId: string): Promise<void> {
  await unwrap(browserApi.DELETE(IMAGE_PATH, { params: { path: { id: productId, imageId } } }));
}

/** Stores a digital product's file privately; attach it with `addDigitalFile`. */
export async function uploadDigitalFile(file: File): Promise<UploadedDigitalFile> {
  const { data } = await uploadFile('digital-file', file);
  if (data.kind !== 'digital-file') throw new Error('The API stored the file as an image');
  return data;
}

/** Attaches an uploaded file; buyers download it as `filename`. */
export async function addDigitalFile(
  productId: string,
  file: { storageKey: string; filename: string },
): Promise<AdminProduct> {
  const { data } = await unwrap(
    browserApi.POST(FILES_PATH, { params: { path: { id: productId } }, body: file }),
  );
  return data;
}

/** Removes the file from the product and from storage. */
export async function deleteDigitalFile(productId: string, fileId: string): Promise<void> {
  await unwrap(browserApi.DELETE(FILE_PATH, { params: { path: { id: productId, fileId } } }));
}

/** Adds keys to the product's pool; repeated keys and ones already in a pool are skipped. */
export async function importLicenseKeys(productId: string, keys: string[]): Promise<KeyImport> {
  const { data } = await unwrap(
    browserApi.POST('/api/v1/admin/products/{id}/license-keys', {
      params: { path: { id: productId } },
      body: { keys },
    }),
  );
  return data;
}

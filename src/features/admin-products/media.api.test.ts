// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { setAccessTokenProvider } from '@/lib/api/browser';

import {
  addProductImage,
  deleteProductImage,
  reorderProductImages,
  updateImageAlt,
  uploadImage,
} from './media.api';
import { buildProduct, uuid } from './products.fixtures';

const fetch = vi.fn<(request: Request) => Promise<Response>>();
const product = buildProduct();
const imageId = uuid();
const imagesPath = `/api/v1/admin/products/${product.id}/images`;

beforeEach(() => {
  vi.stubGlobal('fetch', fetch);
  setAccessTokenProvider(() => 'admin-token');
});

afterEach(() => {
  fetch.mockReset();
  vi.unstubAllGlobals();
  setAccessTokenProvider(undefined);
});

function lastRequest(): Request {
  const request = fetch.mock.calls.at(-1)?.[0];
  if (!request) throw new Error('No request was sent');
  return request;
}

describe('media.api', () => {
  it('uploads an image as multipart form data', async () => {
    const uploaded = { kind: 'image', id: uuid(), url: 'https://images.example.com/uploads/x' };
    fetch.mockResolvedValue(Response.json({ data: uploaded }, { status: 201 }));
    const photo = new File(['jpeg bytes'], 'kopi.jpg', { type: 'image/jpeg' });

    await expect(uploadImage(photo)).resolves.toEqual(uploaded);
    const request = lastRequest();
    expect(new URL(request.url).pathname).toBe('/api/v1/admin/uploads');
    expect(request.headers.get('content-type')).toMatch(/^multipart\/form-data; boundary=/);
    const form = await request.formData();
    expect(form.get('kind')).toBe('image');
    expect(form.get('file')).toBeInstanceOf(File);
  });

  it('refuses an upload stored as another kind', async () => {
    fetch.mockResolvedValue(
      Response.json({ data: { kind: 'digital-file', storageKey: 'files/x' } }, { status: 201 }),
    );

    await expect(uploadImage(new File(['x'], 'x.jpg'))).rejects.toThrow('another kind');
  });

  it('adds, reorders, describes and removes product images', async () => {
    fetch.mockImplementation(() => Promise.resolve(Response.json({ data: product })));

    await addProductImage(product.id, imageId);
    expect(new URL(lastRequest().url).pathname).toBe(imagesPath);
    expect(await lastRequest().json()).toEqual({ uploadId: imageId });

    await reorderProductImages(product.id, [imageId]);
    expect(new URL(lastRequest().url).pathname).toBe(`${imagesPath}/order`);
    expect(await lastRequest().json()).toEqual({ ids: [imageId] });

    await updateImageAlt(product.id, imageId, { id: 'Kopi', en: 'Coffee' });
    expect(lastRequest().method).toBe('PATCH');
    expect(await lastRequest().json()).toEqual({ alt: { id: 'Kopi', en: 'Coffee' } });

    fetch.mockResolvedValue(new Response(null, { status: 204 }));
    await expect(deleteProductImage(product.id, imageId)).resolves.toBeUndefined();
    expect(lastRequest().method).toBe('DELETE');
    expect(new URL(lastRequest().url).pathname).toBe(`${imagesPath}/${imageId}`);
  });
});

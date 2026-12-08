import { unwrap } from '@/lib/api/api-error';
import { browserApi } from '@/lib/api/browser';
import type { components, paths } from '@/types/api';

export type AdminProduct = components['schemas']['AdminProduct'];
export type AdminProductListItem = components['schemas']['AdminProductListItem'];
export type AdminVariant = components['schemas']['AdminVariant'];
export type ProductListQuery = NonNullable<
  paths['/api/v1/admin/products']['get']['parameters']['query']
>;
export type ProductPage = {
  data: AdminProductListItem[];
  meta: components['schemas']['PageMeta'];
};

const PATH = '/api/v1/admin/products';
const ID_PATH = '/api/v1/admin/products/{id}';
const VARIANT_PATH = '/api/v1/admin/products/{id}/variants/{variantId}';

export type VariantRef = { productId: string; variantId: string };

type JsonBody<Path extends keyof paths, Method extends 'post' | 'patch' | 'put'> =
  NonNullable<paths[Path][Method] extends { requestBody?: infer Body } ? Body : never> extends {
    content: { 'application/json': infer Json };
  }
    ? Json
    : never;

export type CreateProductBody = JsonBody<'/api/v1/admin/products', 'post'>;
export type UpdateProductBody = JsonBody<'/api/v1/admin/products/{id}', 'patch'>;
export type UpdateVariantBody = JsonBody<
  '/api/v1/admin/products/{id}/variants/{variantId}',
  'patch'
>;
type SetOptionsBody = JsonBody<'/api/v1/admin/products/{id}/options', 'put'>;

export async function fetchProducts(query: ProductListQuery): Promise<ProductPage> {
  return unwrap(browserApi.GET(PATH, { params: { query } }));
}

export async function fetchProduct(id: string): Promise<AdminProduct> {
  const { data } = await unwrap(browserApi.GET(ID_PATH, { params: { path: { id } } }));
  return data;
}

export async function createProduct(body: CreateProductBody): Promise<AdminProduct> {
  const { data } = await unwrap(browserApi.POST(PATH, { body }));
  return data;
}

export async function updateProduct(id: string, body: UpdateProductBody): Promise<AdminProduct> {
  const { data } = await unwrap(browserApi.PATCH(ID_PATH, { params: { path: { id } }, body }));
  return data;
}

const variantParams = ({ productId, variantId }: VariantRef) => ({
  path: { id: productId, variantId },
});

/** Sets a variant's price and compare-at price (null for none); returns the product. */
export async function setVariantPrice(
  ref: VariantRef,
  body: { price: number; compareAtPrice: number | null },
): Promise<AdminProduct> {
  const { data } = await unwrap(
    browserApi.PUT(`${VARIANT_PATH}/price`, { params: variantParams(ref), body }),
  );
  return data;
}

/**
 * Sets a physical variant's stock, if it is still `expectedStock`; otherwise the API refuses with
 * STOCK_CHANGED and `details.stock`. Returns the product.
 */
export async function setVariantStock(
  ref: VariantRef,
  body: { stock: number; expectedStock: number },
): Promise<AdminProduct> {
  const { data } = await unwrap(
    browserApi.PUT(`${VARIANT_PATH}/stock`, { params: variantParams(ref), body }),
  );
  return data;
}

/**
 * Replaces the product's options; the API makes one variant per combination, keeping the SKU,
 * price and stock of variants whose combination remains. Returns the product.
 */
export async function setProductOptions(
  productId: string,
  options: SetOptionsBody['options'],
): Promise<AdminProduct> {
  const { data } = await unwrap(
    browserApi.PUT(`${ID_PATH}/options`, {
      params: { path: { id: productId } },
      body: { options },
    }),
  );
  return data;
}

/** Changes a variant's SKU, weight, size or on-sale switch; returns the product. */
export async function updateVariant(
  ref: VariantRef,
  body: UpdateVariantBody,
): Promise<AdminProduct> {
  const { data } = await unwrap(
    browserApi.PATCH(VARIANT_PATH, { params: variantParams(ref), body }),
  );
  return data;
}

/** Hides the product from the store and from the default list; returns it. */
export async function archiveProduct(id: string): Promise<AdminProduct> {
  const { data } = await unwrap(
    browserApi.POST(`${ID_PATH}/archive`, { params: { path: { id } } }),
  );
  return data;
}

/**
 * Makes a draft copy with the options, variants and images (stock 0, no files or license keys);
 * returns the copy.
 */
export async function duplicateProduct(id: string): Promise<AdminProduct> {
  const { data } = await unwrap(
    browserApi.POST(`${ID_PATH}/duplicate`, { params: { path: { id } } }),
  );
  return data;
}

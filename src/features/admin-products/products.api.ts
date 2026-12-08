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

export async function fetchProducts(query: ProductListQuery): Promise<ProductPage> {
  return unwrap(browserApi.GET(PATH, { params: { query } }));
}

export async function fetchProduct(id: string): Promise<AdminProduct> {
  const { data } = await unwrap(browserApi.GET(ID_PATH, { params: { path: { id } } }));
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

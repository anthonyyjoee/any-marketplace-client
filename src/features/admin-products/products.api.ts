import { unwrap } from '@/lib/api/api-error';
import { browserApi } from '@/lib/api/browser';
import type { components, paths } from '@/types/api';

export type AdminProduct = components['schemas']['AdminProduct'];
export type AdminProductListItem = components['schemas']['AdminProductListItem'];
export type AdminVariant = components['schemas']['AdminVariant'];
export type ProductListQuery = NonNullable<
  paths['/api/v1/admin/products']['get']['parameters']['query']
>;
export type ArchiveResult = components['schemas']['ArchiveProductsResult']['results'][number];

export type ProductPage = {
  data: AdminProductListItem[];
  meta: components['schemas']['PageMeta'];
};

const PATH = '/api/v1/admin/products';
const ID_PATH = '/api/v1/admin/products/{id}';

type JsonBody<Path extends keyof paths, Method extends 'post' | 'patch' | 'put'> =
  NonNullable<paths[Path][Method] extends { requestBody?: infer Body } ? Body : never> extends {
    content: { 'application/json': infer Json };
  }
    ? Json
    : never;

export type CreateProductBody = JsonBody<'/api/v1/admin/products', 'post'>;
export type UpdateProductBody = JsonBody<'/api/v1/admin/products/{id}', 'patch'>;
/** One entry of `PUT …/variants`: a variant's id and the fields that change. */
export type VariantChange = JsonBody<
  '/api/v1/admin/products/{id}/variants',
  'put'
>['variants'][number];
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

/**
 * Saves many variants at once: each entry names a variant and the fields that change. Stock is
 * saved only where it is still `expectedStock`; otherwise the API refuses with STOCK_CHANGED and
 * `details.variants` = `[{ id, stock }]`. Returns the product.
 */
export async function saveVariants(
  productId: string,
  variants: VariantChange[],
): Promise<AdminProduct> {
  const { data } = await unwrap(
    browserApi.PUT(`${ID_PATH}/variants`, {
      params: { path: { id: productId } },
      body: { variants },
    }),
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

/** Hides the product from the store and from the default list; returns it. */
export async function archiveProduct(id: string): Promise<AdminProduct> {
  const { data } = await unwrap(
    browserApi.POST(`${ID_PATH}/archive`, { params: { path: { id } } }),
  );
  return data;
}

/** Archives each product given, on its own; says what happened to each, in the same order. */
export async function archiveProducts(ids: readonly string[]): Promise<ArchiveResult[]> {
  const { data } = await unwrap(browserApi.POST(`${PATH}/archive`, { body: { ids: [...ids] } }));
  return data.results;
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

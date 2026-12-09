import type { AdminProduct, AdminProductListItem, AdminVariant } from './products.api';

let nextId = 0;

/** A UUID that is unique per call, like the API's ids. */
export function uuid(): string {
  nextId += 1;
  return `00000000-0000-4000-8000-${String(nextId).padStart(12, '0')}`;
}

const TIMESTAMP = '2026-12-01T03:00:00.000Z';

/** A variant with its own stock pool unless `stockPoolId` says otherwise. */
export function buildVariant(overrides: Partial<AdminVariant> = {}): AdminVariant {
  const id = overrides.id ?? uuid();
  return {
    id,
    sku: `SKU-${nextId}`,
    optionValues: {},
    price: 150_000,
    compareAtPrice: null,
    stock: 12,
    stockPoolId: id,
    weightG: 250,
    lengthCm: null,
    widthCm: null,
    heightCm: null,
    isActive: true,
    sort: 0,
    ...overrides,
  };
}

/** A physical product with one variant, as `GET /admin/products/{id}` returns it. */
export function buildProduct(overrides: Partial<AdminProduct> = {}): AdminProduct {
  return {
    id: uuid(),
    type: 'physical',
    status: 'active',
    digitalDelivery: null,
    categoryId: null,
    name: { id: 'Kopi Gayo', en: 'Gayo Coffee' },
    slug: { id: 'kopi-gayo', en: 'gayo-coffee' },
    description: { id: '', en: '' },
    seo: { title: { id: null, en: null }, description: { id: null, en: null } },
    images: [],
    options: [],
    variants: [buildVariant()],
    digitalFiles: [],
    licenseKeys: null,
    createdAt: TIMESTAMP,
    updatedAt: TIMESTAMP,
    ...overrides,
  };
}

export function buildListItem(overrides: Partial<AdminProductListItem> = {}): AdminProductListItem {
  return {
    id: uuid(),
    type: 'physical',
    status: 'active',
    categoryId: null,
    name: { id: 'Kopi Gayo', en: 'Gayo Coffee' },
    imageUrl: null,
    priceMin: 150_000,
    priceMax: 150_000,
    totalStock: 12,
    variantCount: 1,
    updatedAt: TIMESTAMP,
    ...overrides,
  };
}

import type { ProductListItem } from './products.types';

/** A product as the store's product list returns it. */
export function productListItem(overrides: Partial<ProductListItem> = {}): ProductListItem {
  return {
    id: '7d1e4c55-3f0a-4b9e-9a51-0c6f3e2b8a01',
    type: 'physical',
    slug: 'kopi-gayo',
    name: 'Kopi Gayo',
    categoryId: null,
    image: { url: 'https://images.example.com/uploads/kopi', alt: 'Kopi Gayo' },
    price: 85000,
    priceMax: 85000,
    compareAtPrice: null,
    soldOut: false,
    ...overrides,
  };
}

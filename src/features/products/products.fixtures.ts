import type { Product, ProductListItem } from './products.types';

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

/** A product as the store's product page receives it: Size × Grind, one combination sold out. */
export function product(overrides: Partial<Product> = {}): Product {
  return {
    id: '7d1e4c55-3f0a-4b9e-9a51-0c6f3e2b8a01',
    type: 'physical',
    digitalDelivery: null,
    categoryId: null,
    slug: 'kopi-gayo',
    slugs: { id: 'kopi-gayo', en: 'gayo-coffee' },
    name: 'Kopi Gayo',
    description: 'Arabika dari dataran tinggi Gayo.\nCatatan cokelat dan rempah.',
    seo: { title: null, description: null },
    images: [
      { url: 'https://images.example.com/uploads/a', alt: 'Kopi Gayo depan', option: null },
      { url: 'https://images.example.com/uploads/b', alt: 'Kopi Gayo belakang', option: null },
    ],
    options: [
      {
        key: 'size',
        name: 'Size',
        values: [
          { key: '250g', label: '250 g' },
          { key: '1kg', label: '1 kg' },
        ],
      },
      {
        key: 'grind',
        name: 'Grind',
        values: [
          { key: 'whole', label: 'Whole beans' },
          { key: 'ground', label: 'Ground' },
        ],
      },
    ],
    variants: [
      {
        id: 'v1',
        optionValues: { size: '250g', grind: 'whole' },
        price: 85000,
        compareAtPrice: null,
        soldOut: false,
      },
      {
        id: 'v2',
        optionValues: { size: '250g', grind: 'ground' },
        price: 85000,
        compareAtPrice: null,
        soldOut: true,
      },
      {
        id: 'v3',
        optionValues: { size: '1kg', grind: 'whole' },
        price: 300000,
        compareAtPrice: 320000,
        soldOut: false,
      },
    ],
    price: 85000,
    priceMax: 300000,
    compareAtPrice: null,
    soldOut: false,
    ...overrides,
  };
}

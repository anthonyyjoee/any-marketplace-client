import type { Cart, CartLine } from './cart.types';

export function cartLine(overrides: Partial<CartLine> = {}): CartLine {
  return {
    id: '0b6c9f43-8f0a-4f43-9c43-1f0f6c1a2b01',
    variantId: 'v1',
    productId: '7d1e4c55-3f0a-4b9e-9a51-0c6f3e2b8a01',
    type: 'physical',
    slug: 'gayo-coffee',
    name: 'Gayo Coffee',
    options: [
      { name: 'Size', value: '250 g' },
      { name: 'Grind', value: 'Whole beans' },
    ],
    sku: 'GAYO-250-W',
    image: { url: 'https://images.example.com/uploads/a', alt: 'Gayo Coffee' },
    price: 85000,
    compareAtPrice: null,
    weightG: 250,
    quantity: 2,
    maxQuantity: 10,
    lineTotal: 170000,
    issue: null,
    ...overrides,
  };
}

export function cart(items: CartLine[] = [cartLine()], overrides: Partial<Cart> = {}): Cart {
  const buyable = items.filter((item) => !item.issue);
  return {
    items,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: buyable.reduce((sum, item) => sum + item.lineTotal, 0),
    weightG: buyable.reduce((sum, item) => sum + (item.weightG ?? 0) * item.quantity, 0),
    hasPhysical: items.some((item) => item.type === 'physical'),
    canCheckout: items.length > 0 && buyable.length === items.length,
    ...overrides,
  };
}

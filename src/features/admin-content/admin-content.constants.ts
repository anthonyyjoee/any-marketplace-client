/** The API's limits for the landing page, per language. */
export const MAX_VALUE_POINTS = 6;
export const MAX_FEATURED_PRODUCTS = 12;
export const MAX_TESTIMONIALS = 10;
export const MAX_FAQ_ITEMS = 20;

export const LIMITS = {
  heroTitle: 120,
  heroSubtitle: 300,
  ctaLabel: 40,
  link: 500,
  imageAlt: 200,
  valueTitle: 80,
  valueText: 300,
  quote: 500,
  author: 80,
  role: 80,
  question: 200,
  answer: 800,
} as const;

/** Images the API turns into WebP, up to 10 MB; HEIC covers iPhone photos. */
export const IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/heic',
  'image/heif',
] as const;
export const MAX_IMAGE_MB = 10;
export const MAX_IMAGE_BYTES = MAX_IMAGE_MB * 1024 * 1024;

/** How long the product search waits after the last keystroke. */
export const SEARCH_DELAY_MS = 300;

/** Products offered while searching for one to feature. */
export const PRODUCT_SEARCH_SIZE = 8;

/** TanStack Query keys. */
export const contentKeys = {
  landing: ['admin', 'content', 'landing'] as const,
  productSearch: (q: string) => ['admin', 'content', 'product-search', q] as const,
  featured: (ids: readonly string[]) => ['admin', 'content', 'featured', ids] as const,
};

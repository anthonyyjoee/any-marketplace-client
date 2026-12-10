import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['id', 'en'],
  // Indonesian is the default and the fallback; every URL carries its locale (/id/..., /en/...).
  defaultLocale: 'id',
  localePrefix: 'always',
  // Each route's path in each language. Add new routes here (docs/how-to/add-page.md).
  pathnames: {
    '/': '/',
    '/products': { id: '/produk', en: '/products' },
    '/products/[slug]': { id: '/produk/[slug]', en: '/products/[slug]' },
    '/categories/[slug]': { id: '/kategori/[slug]', en: '/categories/[slug]' },
    '/cart': { id: '/keranjang', en: '/cart' },
    '/checkout': { id: '/checkout', en: '/checkout' },
    '/checkout/complete': { id: '/checkout/selesai', en: '/checkout/complete' },
    '/terms': { id: '/syarat-ketentuan', en: '/terms' },
    '/privacy': { id: '/kebijakan-privasi', en: '/privacy' },
    '/refund-policy': { id: '/kebijakan-pengembalian', en: '/refund-policy' },
    '/shipping-policy': { id: '/kebijakan-pengiriman', en: '/shipping-policy' },
    '/login': { id: '/masuk', en: '/login' },
    '/register': { id: '/daftar', en: '/register' },
    '/forgot-password': { id: '/lupa-kata-sandi', en: '/forgot-password' },
    '/reset-password': { id: '/atur-ulang-kata-sandi', en: '/reset-password' },
    // Order emails link to these paths in both languages, so they stay the same in each.
    '/account': '/account',
    '/account/orders': '/account/orders',
    '/account/orders/[number]': '/account/orders/[number]',
    '/account/addresses': '/account/addresses',
    '/account/library': '/account/library',
    '/account/settings': '/account/settings',
    '/orders/lookup': '/orders/lookup',
  },
});

export type Locale = (typeof routing.locales)[number];

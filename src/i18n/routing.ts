import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['id', 'en'],
  // Indonesian is the default and the fallback; every URL carries its locale (/id/..., /en/...).
  defaultLocale: 'id',
  localePrefix: 'always',
  // Each route's path in each language. Add new routes here (docs/how-to/add-page.md).
  pathnames: {
    '/': '/',
  },
});

export type Locale = (typeof routing.locales)[number];

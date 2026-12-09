import type { MetadataRoute } from 'next';

import { PUBLIC_PAGES, sitemapEntries } from '@/lib/sitemap';

/** /sitemap.xml: every public page in both languages. */
export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapEntries(PUBLIC_PAGES);
}

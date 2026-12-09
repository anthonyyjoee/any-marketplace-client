import type { MetadataRoute } from 'next';

import { env } from '@/env';
import { absoluteUrl } from '@/lib/seo';

// Rendered per request so the staging check uses the runtime environment, not the build's.
export const dynamic = 'force-dynamic';

/** Areas that are never useful in search results; their pages also set `noindex`. */
const DISALLOWED_PATHS = ['/admin', '/api/', '/auth/', '/dev'];

/**
 * /robots.txt. Production lets crawlers in except for private areas and points them at the
 * sitemap; development and staging turn every crawler away so test sites never get indexed.
 */
export default function robots(): MetadataRoute.Robots {
  if (env.APP_ENV !== 'production') {
    return { rules: { userAgent: '*', disallow: '/' } };
  }
  return {
    rules: { userAgent: '*', allow: '/', disallow: DISALLOWED_PATHS },
    sitemap: absoluteUrl('/sitemap.xml'),
  };
}

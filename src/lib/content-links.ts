import { getPathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import type { Locale } from '@/i18n/routing';

import type { Href } from './seo';

type Route = { pattern: RegExp; pathname: string; params: string[] };

/** Each route in `routing.pathnames` as a regex over its internal path, e.g. /products/[slug]. */
const ROUTES: Route[] = Object.keys(routing.pathnames).map((pathname) => {
  const params: string[] = [];
  const source = pathname.replace(/\[([^\]]+)\]/g, (_, name: string) => {
    params.push(name);
    return '([^/]+)';
  });
  return { pattern: new RegExp(`^${source}$`), pathname, params };
});

/**
 * Where a link saved by the admin (landing page CTA) should point in this language. The API keeps
 * paths without the language (`/products`), so a known route gets its localized path
 * (`/id/produk`) and any other path just gets the language prefix. https URLs stay as they are.
 */
export function contentHref(href: string, locale: Locale): string {
  if (!href.startsWith('/')) return href;
  const end = href.search(/[?#]/);
  const path = end === -1 ? href : href.slice(0, end);
  const rest = end === -1 ? '' : href.slice(end);
  const normalized = path.length > 1 ? path.replace(/\/+$/, '') : path;
  for (const route of ROUTES) {
    const match = route.pattern.exec(normalized);
    if (!match) continue;
    const params = Object.fromEntries(route.params.map((name, i) => [name, match[i + 1]]));
    const target = (
      route.params.length ? { pathname: route.pathname, params } : route.pathname
    ) as Href;
    return getPathname({ href: target, locale }) + rest;
  }
  return `/${locale}${normalized === '/' ? '' : normalized}${rest}`;
}

/** Whether a content link leaves the site (opened with rel="noopener"). */
export function isExternalHref(href: string): boolean {
  return /^https?:\/\//.test(href);
}

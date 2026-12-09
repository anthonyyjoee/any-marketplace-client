import type { Href } from '@/lib/seo';

/** A link to a list page (all products or a category) with the given URL query. */
export function withQuery(base: Href, query: Record<string, string>): Href {
  return typeof base === 'string' ? { pathname: base, query } : { ...base, query };
}

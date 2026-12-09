import type { Href } from '@/lib/seo';

/** The route of a category page. */
export function categoryHref(slug: string): Href {
  return { pathname: '/categories/[slug]', params: { slug } };
}

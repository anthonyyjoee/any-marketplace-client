/**
 * The store's legal pages, linked from the footer and listed in the sitemap. Their text is in
 * the `legal.<key>` messages; change LEGAL_UPDATED whenever that text changes.
 */
export const LEGAL_PAGES = [
  { key: 'terms', href: '/terms' },
  { key: 'privacy', href: '/privacy' },
  { key: 'refund', href: '/refund-policy' },
  { key: 'shipping', href: '/shipping-policy' },
] as const;

export type LegalPageKey = (typeof LEGAL_PAGES)[number]['key'];

/** When the legal text last changed (YYYY-MM-DD), shown on every legal page. */
export const LEGAL_UPDATED = '2026-12-09';

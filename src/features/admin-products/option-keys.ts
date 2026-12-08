import { slugify } from '@/lib/slug';

import { OPTION_NAME_MAX_LENGTH } from './admin-products.constants';

/** Names every JavaScript object has; the API refuses them as keys. */
const RESERVED_KEYS = new Set(['constructor', 'prototype']);

/**
 * A key for a new option or value, made from its Indonesian label ("Biji Utuh" → "biji-utuh")
 * and unlike every key in `taken`. Keys stay the same when labels change, so the API can tell a
 * renamed value from a new one; `fallback` is used when the label has no letters or digits.
 */
export function newOptionKey(label: string, taken: ReadonlySet<string>, fallback: string): string {
  const base =
    slugify(label)
      .slice(0, OPTION_NAME_MAX_LENGTH - 3)
      .replace(/-$/, '') || fallback;
  const isFree = (key: string) => !taken.has(key) && !RESERVED_KEYS.has(key);
  if (isFree(base)) return base;
  let suffix = 2;
  while (!isFree(`${base}-${suffix}`)) suffix += 1;
  return `${base}-${suffix}`;
}

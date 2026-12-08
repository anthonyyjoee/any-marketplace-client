import type { AdminProduct, AdminProductListItem, AdminVariant } from './products.api';

/**
 * A variant's option values in Indonesian, e.g. "500 g / Biji utuh"; null for a product without
 * options, whose one variant is the product itself.
 */
export function variantLabel(product: AdminProduct, variant: AdminVariant): string | null {
  const labels = product.options.flatMap((option) => {
    const valueKey = Object.hasOwn(variant.optionValues, option.key)
      ? variant.optionValues[option.key]
      : undefined;
    const value = option.values.find(({ key }) => key === valueKey);
    return value ? [value.label.id] : [];
  });
  return labels.length > 0 ? labels.join(' / ') : null;
}

/** Whether the list shows one price or a range. */
export function hasPriceRange({ priceMin, priceMax }: AdminProductListItem): boolean {
  return priceMin !== priceMax;
}

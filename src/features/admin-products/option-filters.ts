import type { AdminProduct } from './products.api';

/* Narrowing "apply to all" to the variants of some option values, e.g. every "Pro" variant. */

/** One option to filter by: its name and the labels of its values, in order. */
export type OptionFilter = { name: string; values: readonly string[] };

/** Each variant's value per option, as the value's position in that option (-1 when unset). */
export function variantPositions(product: AdminProduct): number[][] {
  return product.variants.map((variant) =>
    product.options.map((option) =>
      option.values.findIndex(
        ({ key }) =>
          Object.hasOwn(variant.optionValues, option.key) &&
          variant.optionValues[option.key] === key,
      ),
    ),
  );
}

/**
 * The rows whose values match every chosen one; `null` means any value of that option, so with
 * nothing chosen every row matches.
 */
export function matchingRows(
  positions: readonly (readonly number[])[],
  chosen: readonly (number | null)[],
): number[] {
  return positions.flatMap((row, index) =>
    chosen.every((position, option) => position === null || row[option] === position)
      ? [index]
      : [],
  );
}

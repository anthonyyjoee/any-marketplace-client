import type { StoreOption, StoreVariant } from './products.types';

/** The chosen value key per option key. */
export type Selection = Record<string, string>;

/** How a value looks given the other choices: buyable, every match sold out, or no such variant. */
export type ValueState = 'available' | 'soldOut' | 'unavailable';

function matches(variant: StoreVariant, selection: Selection, except?: string): boolean {
  return Object.entries(selection).every(
    ([key, value]) => key === except || variant.optionValues[key] === value,
  );
}

/** The variant for a full selection, if one is on sale. */
export function findVariant(
  options: StoreOption[],
  variants: StoreVariant[],
  selection: Selection,
): StoreVariant | undefined {
  if (options.some((option) => !selection[option.key])) return undefined;
  return variants.find((variant) => matches(variant, selection));
}

/** Whether picking `value` for `optionKey`, keeping the other choices, leads to a buyable variant. */
export function valueState(
  variants: StoreVariant[],
  selection: Selection,
  optionKey: string,
  value: string,
): ValueState {
  const candidates = variants.filter(
    (variant) =>
      variant.optionValues[optionKey] === value && matches(variant, selection, optionKey),
  );
  if (candidates.length === 0) return 'unavailable';
  return candidates.some((variant) => !variant.soldOut) ? 'available' : 'soldOut';
}

/** Starts on the first variant that can be bought (the admin's order), else the first one. */
export function initialSelection(variants: StoreVariant[]): Selection {
  const variant = variants.find((item) => !item.soldOut) ?? variants[0];
  return { ...variant?.optionValues };
}

/**
 * The selection after picking a value. When that value doesn't exist with the other choices, the
 * others move to the closest variant that has it, preferring one that can be bought.
 */
export function selectValue(
  variants: StoreVariant[],
  selection: Selection,
  optionKey: string,
  value: string,
): Selection {
  const next = { ...selection, [optionKey]: value };
  if (variants.some((variant) => matches(variant, next))) return next;
  const withValue = variants.filter((variant) => variant.optionValues[optionKey] === value);
  const score = (variant: StoreVariant) =>
    Object.entries(selection).filter(([key, chosen]) => variant.optionValues[key] === chosen)
      .length + (variant.soldOut ? 0 : 100);
  const best = withValue.reduce<StoreVariant | undefined>(
    (top, variant) => (!top || score(variant) > score(top) ? variant : top),
    undefined,
  );
  return best ? { ...best.optionValues } : next;
}

/**
 * How much more (or less, below 0) picking `value` costs than the chosen variant, comparing with
 * the variant that picking it leads to. Null when nothing is chosen yet or it leads nowhere.
 */
export function priceDifference(
  options: StoreOption[],
  variants: StoreVariant[],
  selection: Selection,
  optionKey: string,
  value: string,
): number | null {
  const current = findVariant(options, variants, selection);
  if (!current) return null;
  const next = findVariant(options, variants, selectValue(variants, selection, optionKey, value));
  return next ? next.price - current.price : null;
}

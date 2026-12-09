import type { OptionsFormValues } from './options-form';
import type { VariantRowValues } from './variant-rows';

/* The variants of a new product with options: one table row per combination of values. */

type FormOption = Pick<OptionsFormValues['options'][number], 'values'>;
type LabelledOption = OptionsFormValues['options'][number];

/**
 * Every combination of values as the position of each option's value, the first option's values
 * outermost: size 250 g with each grind, then 1 kg with each grind.
 */
export function optionCombinations(options: readonly FormOption[]): number[][] {
  return options.reduce<number[][]>(
    (combinations, option) =>
      combinations.flatMap((combination) =>
        option.values.map((_, position) => [...combination, position]),
      ),
    [[]],
  );
}

/** The Indonesian label of each value in every combination, e.g. ["250 g", "Bubuk"]. */
export function combinationLabels(options: readonly LabelledOption[]): string[][] {
  if (options.length === 0) return [];
  return optionCombinations(options).map((combination) =>
    combination.map((position, index) => options[index]?.values[position]?.label.id.trim() ?? ''),
  );
}

const startsWith = (labels: readonly string[], start: readonly string[]) =>
  start.every((label, index) => labels[index] === label);

const related = (a: readonly string[], b: readonly string[]) =>
  a.length <= b.length ? startsWith(b, a) : startsWith(a, b);

/**
 * The rows for `next` combinations, keeping what was typed for `before`. Each new combination
 * takes the row whose values are the same, or one it extends or shortens (an option added or
 * removed at the end); others start from `fresh`. A row copied twice leaves the SKU to the first,
 * as SKUs are unique.
 */
export function matchRows(
  before: readonly (readonly string[])[],
  rows: readonly VariantRowValues[],
  next: readonly (readonly string[])[],
  fresh: () => VariantRowValues,
): VariantRowValues[] {
  const used = new Set<number>();
  return next.map((labels) => {
    let match = before.findIndex((old) => old.join('\u0000') === labels.join('\u0000'));
    if (match === -1) match = before.findIndex((old) => related(old, labels));
    const row = rows[match];
    if (match === -1 || !row) return fresh();
    const copy = used.has(match) ? { ...row, sku: '' } : { ...row };
    used.add(match);
    return copy;
  });
}

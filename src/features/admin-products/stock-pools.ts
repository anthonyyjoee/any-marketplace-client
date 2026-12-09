import { optionCombinations } from './new-variants';

/*
 * Options that don't split stock: every value of such an option draws from one stock, e.g. grind
 * sizes ground from the same beans. Variants that differ only in those options share a pool.
 */

/** For each row, the first row with the same key: the one whose stock the others show. */
export function poolLeads(keys: readonly string[]): number[] {
  const first = new Map<string, number>();
  return keys.map((key, row) => {
    const lead = first.get(key);
    if (lead !== undefined) return lead;
    first.set(key, row);
    return row;
  });
}

/** A saved product's variants, grouped by the pool the API says each one draws from. */
export function savedPoolLeads(variants: readonly { stockPoolId: string }[]): number[] {
  return poolLeads(variants.map(({ stockPoolId }) => stockPoolId));
}

type FormOption = Parameters<typeof optionCombinations>[0][number] & { splitsStock?: boolean };

/** A new product's rows, one per combination, grouped by the values of options that split stock. */
export function newPoolLeads(options: readonly FormOption[]): number[] {
  const splits = options.map(({ splitsStock }) => splitsStock !== false);
  return poolLeads(
    optionCombinations(options).map((positions) =>
      JSON.stringify(positions.filter((_, option) => splits[option])),
    ),
  );
}

/** Each pool once: its lead row, for rows that change stock together. */
export function leadRows(rows: readonly number[], leads: readonly number[]): number[] {
  return [...new Set(rows.map((row) => leads[row] ?? row))];
}

import type { TextRowField } from './variant-rows';

/* How "fill in at once" changes a column: set it, or add to or take from what each row has. */

export const CHANGE_MODES = ['set', 'increase', 'decrease'] as const;
export type ChangeMode = (typeof CHANGE_MODES)[number];

export const CHANGE_UNITS = ['amount', 'percent'] as const;
export type ChangeUnit = (typeof CHANGE_UNITS)[number];

export type Change = { mode: ChangeMode; unit: ChangeUnit };

/** The columns a percentage can change; other numbers only change by an amount. */
const PRICE_FIELDS: readonly TextRowField[] = ['price', 'compareAtPrice'];

/** Prices changed by a percentage round to this, so 10% off Rp 85.000 is Rp 76.500. */
export const PERCENT_ROUNDING = 100;

// Admins type rupiah the Indonesian way ("150.000"); dots and spaces only separate thousands.
const SEPARATORS = /[.\s]/g;
const DIGITS = /^\d+$/;
const PERCENT = /^\d+([.,]\d+)?$/;

function wholeNumber(text: string): number | null {
  const digits = text.replace(SEPARATORS, '');
  return DIGITS.test(digits) ? Number(digits) : null;
}

/** The columns this change can fill: every one to set, the numbers to add to or take from. */
export function changeableFields(
  fields: readonly TextRowField[],
  { mode, unit }: Change,
): TextRowField[] {
  if (mode === 'set') return [...fields];
  if (unit === 'percent') return fields.filter((field) => PRICE_FIELDS.includes(field));
  return fields.filter((field) => field !== 'sku');
}

/** Whether `input` is something this change can apply: any text to set, otherwise a number. */
export function isValidInput(input: string, { mode, unit }: Change): boolean {
  const text = input.trim();
  if (mode === 'set') return text !== '';
  if (unit === 'percent') return PERCENT.test(text);
  return wholeNumber(text) !== null;
}

/**
 * A row's new text for a column, or null to leave it as it is: an empty or mistyped cell has
 * nothing to add to. Results never go below 0; the table's own checks catch the rest.
 */
export function changedValue(
  current: string,
  input: string,
  field: TextRowField,
  change: Change,
): string | null {
  const text = input.trim();
  if (change.mode === 'set') return text;
  const value = wholeNumber(current);
  if (value === null) return null;
  let next: number;
  if (change.unit === 'percent') {
    const percent = Number(text.replace(',', '.'));
    const delta = (value * percent) / 100;
    const raw = change.mode === 'increase' ? value + delta : value - delta;
    next = PRICE_FIELDS.includes(field)
      ? Math.round(raw / PERCENT_ROUNDING) * PERCENT_ROUNDING
      : Math.round(raw);
  } else {
    const amount = wholeNumber(text) ?? 0;
    next = change.mode === 'increase' ? value + amount : value - amount;
  }
  return String(Math.max(0, next));
}

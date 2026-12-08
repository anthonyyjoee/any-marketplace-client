import { z } from 'zod';

import { SLUG_MAX_LENGTH, SLUG_PATTERN } from '@/lib/slug';

/*
 * Fields shared by admin form schemas, mirroring the API's rules. Messages are keys under
 * `admin.form.validation` (see useFormErrors).
 */

/** Required text, trimmed, up to `max` characters. */
export function requiredText(max: number) {
  return z.string().trim().min(1, 'required').max(max, 'tooLong');
}

/** Text that may stay empty, trimmed, up to `max` characters. */
export function optionalText(max: number) {
  return z.string().trim().max(max, 'tooLong');
}

/** A URL segment, lowercased as the API does. */
export const slugField = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, 'required')
  .max(SLUG_MAX_LENGTH, 'tooLong')
  .regex(SLUG_PATTERN, 'slugFormat');

// Admins type rupiah the Indonesian way ("150.000"); dots and spaces are only thousands separators.
const SEPARATORS = /[.\s]/g;
const DIGITS = /^\d+$/;

type NumberProblem = 'wholeNumber' | 'tooLarge' | 'positive';
type ParseResult = { value: number | null } | { problem: NumberProblem };

function parseWholeNumber(text: string, max: number, isPositive: boolean): ParseResult {
  const digits = text.replace(SEPARATORS, '');
  if (digits === '') return { value: null };
  if (!DIGITS.test(digits)) return { problem: 'wholeNumber' };
  const value = Number(digits);
  if (value > max) return { problem: 'tooLarge' };
  return isPositive && value === 0 ? { problem: 'positive' } : { value };
}

type NumberFieldOptions = { isOptional: boolean; isPositive: boolean };

function numberField(max: number, { isOptional, isPositive }: NumberFieldOptions) {
  return z.string().transform((text, context) => {
    const result = parseWholeNumber(text, max, isPositive);
    if ('problem' in result) {
      context.addIssue({ code: 'custom', message: result.problem });
      return z.NEVER;
    }
    if (result.value === null && !isOptional) {
      context.addIssue({ code: 'custom', message: 'required' });
      return z.NEVER;
    }
    return result.value;
  });
}

/**
 * A whole number typed into a text field, from 0 (or 1 when `positive`) up to `max`; empty is
 * `required`.
 */
export function wholeNumber(max: number, { positive = false } = {}): z.ZodType<number, string> {
  return numberField(max, { isOptional: false, isPositive: positive }) as z.ZodType<number, string>;
}

/** Like `wholeNumber`, but empty means null. */
export function optionalWholeNumber(
  max: number,
  { positive = false } = {},
): z.ZodType<number | null, string> {
  return numberField(max, { isOptional: true, isPositive: positive });
}

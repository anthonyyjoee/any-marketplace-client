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

type ParseResult = { value: number | null } | { problem: 'wholeNumber' | 'tooLarge' };

function parseWholeNumber(text: string, max: number): ParseResult {
  const digits = text.replace(SEPARATORS, '');
  if (digits === '') return { value: null };
  if (!DIGITS.test(digits)) return { problem: 'wholeNumber' };
  const value = Number(digits);
  return value > max ? { problem: 'tooLarge' } : { value };
}

function numberField(max: number, isOptional: boolean) {
  return z.string().transform((text, context) => {
    const result = parseWholeNumber(text, max);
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
 * A whole number typed into a text field, up to `max`; empty is `required`. Messages are
 * `admin.form.validation` keys.
 */
export function wholeNumber(max: number): z.ZodType<number, string> {
  return numberField(max, false) as z.ZodType<number, string>;
}

/** Like `wholeNumber`, but empty means null. */
export function optionalWholeNumber(max: number): z.ZodType<number | null, string> {
  return numberField(max, true);
}

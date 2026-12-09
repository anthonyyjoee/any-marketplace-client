import { z } from 'zod';

import { optionalWholeNumber, wholeNumber } from '@/features/admin-shell';

import {
  MAX_DIMENSION_CM,
  MAX_WEIGHT_G,
  SKU_MAX_LENGTH,
  SKU_PATTERN,
} from './admin-products.constants';

/* Rules shared by the first variant and the variant table. Messages are `admin.form.validation` keys. */

export const skuField = z
  .string()
  .trim()
  .toUpperCase()
  .min(1, 'required')
  .max(SKU_MAX_LENGTH, 'tooLong')
  .regex(SKU_PATTERN, 'skuFormat');

export const centimetres = optionalWholeNumber(MAX_DIMENSION_CM, { positive: true });
export const grams = wholeNumber(MAX_WEIGHT_G, { positive: true });

/** A field that doesn't count, such as the stock of a digital product. */
export const skip = z.string().transform(() => null);

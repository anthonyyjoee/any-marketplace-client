import { zodResolver } from '@hookform/resolvers/zod';
import type { Resolver } from 'react-hook-form';
import { z } from 'zod';

import { optionalWholeNumber, wholeNumber } from '@/features/admin-shell';
import { ApiError } from '@/lib/api/api-error';

import {
  MAX_DIMENSION_CM,
  MAX_PRICE,
  MAX_STOCK,
  MAX_WEIGHT_G,
  SKU_MAX_LENGTH,
} from './admin-products.constants';
import type { ProductType } from './admin-products.constants';
import { centimetres, grams, skuField } from './product-form';
import type { AdminProduct, AdminVariant, VariantChange } from './products.api';

/* The variant table: one row per variant, every field typed as text until it is validated. */

export const DIMENSIONS = ['lengthCm', 'widthCm', 'heightCm'] as const;
/** What shipping rates are worked out from; the same for every variant unless switched off. */
export const SHIPPING_FIELDS = ['weightG', ...DIMENSIONS] as const;
export type ShippingField = (typeof SHIPPING_FIELDS)[number];

/** The columns a row can have, in the table's order. */
export const ROW_FIELDS = [
  'sku',
  'price',
  'compareAtPrice',
  'stock',
  'weightG',
  ...DIMENSIONS,
  'isActive',
] as const;

export type RowField = (typeof ROW_FIELDS)[number];
export type TextRowField = Exclude<RowField, 'isActive'>;

/** The largest value (or length, for the SKU) each text column takes; fills in error messages. */
export const ROW_FIELD_MAX: Record<TextRowField, number> = {
  sku: SKU_MAX_LENGTH,
  price: MAX_PRICE,
  compareAtPrice: MAX_PRICE,
  stock: MAX_STOCK,
  weightG: MAX_WEIGHT_G,
  lengthCm: MAX_DIMENSION_CM,
  widthCm: MAX_DIMENSION_CM,
  heightCm: MAX_DIMENSION_CM,
};

const skip = z.string().transform(() => null);

/** Physical variants need a weight for shipping rates; digital ones skip weight and size. */
function shippingShape(type: ProductType) {
  const isPhysical = type === 'physical';
  return {
    weightG: isPhysical ? grams : skip,
    lengthCm: isPhysical ? centimetres : skip,
    widthCm: isPhysical ? centimetres : skip,
    heightCm: isPhysical ? centimetres : skip,
  };
}

/**
 * One row's rules. Physical variants have stock and, unless `shipping` is false because the
 * table shares one weight and size, their own weight and size. A compare-at price is the price
 * before a discount, so it must be above the price.
 */
export function variantRowSchema(type: ProductType, { shipping = true } = {}) {
  return z
    .object({
      sku: skuField,
      price: wholeNumber(MAX_PRICE),
      compareAtPrice: optionalWholeNumber(MAX_PRICE),
      stock: type === 'physical' ? wholeNumber(MAX_STOCK) : skip,
      ...shippingShape(shipping ? type : 'digital'),
      isActive: z.boolean(),
    })
    .refine(({ price, compareAtPrice }) => compareAtPrice === null || compareAtPrice > price, {
      message: 'compareAtTooLow',
      path: ['compareAtPrice'],
    });
}

export type VariantRowValues = z.input<ReturnType<typeof variantRowSchema>>;
export type VariantRowOutput = z.output<ReturnType<typeof variantRowSchema>>;

/**
 * The whole table. With `sameShipping`, the `shared` weight and size are checked once and copied
 * into every row; without it each row's own are checked and `shared` is ignored.
 */
export function variantTableSchema(type: ProductType, sameShipping: boolean) {
  return z
    .object({
      sameShipping: z.boolean(),
      shared: z.object(shippingShape(sameShipping ? type : 'digital')),
      variants: z.array(variantRowSchema(type, { shipping: !sameShipping })),
    })
    .transform(({ shared, variants }): { variants: VariantRowOutput[] } => ({
      variants: sameShipping ? variants.map((row) => ({ ...row, ...shared })) : variants,
    }));
}

export type VariantTableValues = z.input<ReturnType<typeof variantTableSchema>>;
export type VariantTableOutput = z.output<ReturnType<typeof variantTableSchema>>;

/** Checks the table with the rules its `sameShipping` switch picks. */
export function variantTableResolver(
  type: ProductType,
): Resolver<VariantTableValues, unknown, VariantTableOutput> {
  const shared = zodResolver(variantTableSchema(type, true));
  const perVariant = zodResolver(variantTableSchema(type, false));
  return (values, context, options) =>
    values.sameShipping ? shared(values, context, options) : perVariant(values, context, options);
}

const text = (value: number | null) => (value === null ? '' : String(value));

export function toVariantRow(variant: AdminVariant): VariantRowValues {
  return {
    sku: variant.sku,
    price: String(variant.price),
    compareAtPrice: text(variant.compareAtPrice),
    stock: String(variant.stock),
    weightG: text(variant.weightG),
    lengthCm: text(variant.lengthCm),
    widthCm: text(variant.widthCm),
    heightCm: text(variant.heightCm),
    isActive: variant.isActive,
  };
}

/** Physical variants that all weigh and measure the same share one weight and size. */
export function toVariantTableValues(product: AdminProduct): VariantTableValues {
  const variants = product.variants.map(toVariantRow);
  const [first] = variants;
  const shared = {
    weightG: first?.weightG ?? '',
    lengthCm: first?.lengthCm ?? '',
    widthCm: first?.widthCm ?? '',
    heightCm: first?.heightCm ?? '',
  };
  const sameShipping =
    product.type === 'physical' &&
    variants.length > 1 &&
    variants.every((row) => SHIPPING_FIELDS.every((field) => row[field] === shared[field]));
  return { sameShipping, shared, variants };
}

/** The form paths an API error can name as `body.variants.<row>.<field>`. */
export function variantTableFields(rowCount: number) {
  return Array.from({ length: rowCount }, (_, row) =>
    ROW_FIELDS.map((field) => `variants.${row}.${field}` as const),
  ).flat();
}

/**
 * The body of `PUT …/variants`: every variant in table order, so the API's error paths name table
 * rows, each with only the fields that changed. Stock is compared with `expectedStocks`, the stock
 * the admin last saw of each variant, and sent with it.
 */
export function toVariantChanges(
  product: AdminProduct,
  rows: readonly VariantRowOutput[],
  expectedStocks: ReadonlyMap<string, number>,
): VariantChange[] {
  const isPhysical = product.type === 'physical';
  return product.variants.map((variant, index) => {
    const change: VariantChange = { id: variant.id };
    const row = rows[index];
    if (!row) return change;
    if (row.sku !== variant.sku) change.sku = row.sku;
    if (row.isActive !== variant.isActive) change.isActive = row.isActive;
    if (row.price !== variant.price || row.compareAtPrice !== variant.compareAtPrice) {
      change.price = row.price;
      change.compareAtPrice = row.compareAtPrice;
    }
    if (!isPhysical) return change;
    if (row.weightG !== null && row.weightG !== variant.weightG) change.weightG = row.weightG;
    for (const dimension of DIMENSIONS) {
      if (row[dimension] !== variant[dimension]) change[dimension] = row[dimension];
    }
    const expected = expectedStocks.get(variant.id) ?? variant.stock;
    if (row.stock !== null && row.stock !== expected) {
      change.stock = row.stock;
      change.expectedStock = expected;
    }
    return change;
  });
}

export function hasChanges(changes: readonly VariantChange[]): boolean {
  return changes.some((change) => Object.keys(change).length > 1);
}

type MovedStock = { id: string; stock: number };

function isMovedStock(item: unknown): item is MovedStock {
  return (
    typeof item === 'object' &&
    item !== null &&
    'id' in item &&
    typeof item.id === 'string' &&
    'stock' in item &&
    typeof item.stock === 'number'
  );
}

/**
 * The stock of each variant a STOCK_CHANGED refusal lists (an order changed it meanwhile), by
 * variant id; null for other errors.
 */
export function movedStocks(error: unknown): Map<string, number> | null {
  if (!(error instanceof ApiError) || error.code !== 'STOCK_CHANGED') return null;
  const { details } = error;
  if (typeof details !== 'object' || details === null || !('variants' in details)) return null;
  const { variants } = details;
  if (!Array.isArray(variants) || !variants.every(isMovedStock)) return null;
  return new Map(variants.map(({ id, stock }) => [id, stock]));
}

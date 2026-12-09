import { z } from 'zod';

import {
  optionalText,
  optionalWholeNumber,
  requiredText,
  slugField,
  wholeNumber,
} from '@/features/admin-shell';

import {
  DIGITAL_DELIVERIES,
  EDITABLE_STATUSES,
  MAX_PRICE,
  MAX_STOCK,
  PRODUCT_DESCRIPTION_MAX_LENGTH,
  PRODUCT_NAME_MAX_LENGTH,
  PRODUCT_STATUSES,
  PRODUCT_TYPES,
  SEO_DESCRIPTION_MAX_LENGTH,
  SEO_TITLE_MAX_LENGTH,
} from './admin-products.constants';
import type { ProductType } from './admin-products.constants';
import { optionCombinations } from './new-variants';
import { optionsFormSchema, toOptionsBody } from './options-form';
import type { AdminProduct, CreateProductBody, UpdateProductBody } from './products.api';
import { centimetres, grams, skip, skuField } from './variant-fields';
import { shippingShape, variantRowSchema } from './variant-rows';
import type { VariantRowOutput } from './variant-rows';

/* Mirrors the API's create and edit bodies. Messages are `admin.form.validation` keys. */

const localized = <T extends z.ZodType<string, string>>(field: T) =>
  z.object({ id: field, en: field });

/** The first variant, created with the product; physical ones need a weight for shipping. */
function firstVariant(type: ProductType) {
  const isPhysical = type === 'physical';
  return z
    .object({
      sku: skuField,
      price: wholeNumber(MAX_PRICE),
      compareAtPrice: optionalWholeNumber(MAX_PRICE),
      stock: isPhysical ? wholeNumber(MAX_STOCK) : z.string().transform(() => 0),
      weightG: isPhysical ? grams : skip,
      lengthCm: isPhysical ? centimetres : skip,
      widthCm: isPhysical ? centimetres : skip,
      heightCm: isPhysical ? centimetres : skip,
    })
    .refine(({ price, compareAtPrice }) => compareAtPrice === null || compareAtPrice > price, {
      message: 'compareAtTooLow',
      path: ['compareAtPrice'],
    });
}

const unusedVariant = z
  .object({
    sku: z.string(),
    price: z.string(),
    compareAtPrice: z.string(),
    stock: z.string(),
    weightG: z.string(),
    lengthCm: z.string(),
    widthCm: z.string(),
    heightCm: z.string(),
  })
  .transform(() => null);

type TableChoices = { hasOptions?: boolean; sameShipping?: boolean };

/**
 * The product form's schema. Creating also sets the type and either the single variant or, with
 * options, one variant per combination of values in a table. The type and those choices decide
 * which fields count, so the schema is built from what is chosen.
 */
export function productFormSchema(
  type: ProductType,
  isCreating: boolean,
  { hasOptions = false, sameShipping = false }: TableChoices = {},
) {
  const isTable = isCreating && hasOptions;
  return z.object({
    type: z.enum(PRODUCT_TYPES),
    digitalDelivery:
      type === 'digital'
        ? z.enum(DIGITAL_DELIVERIES, { error: 'required' })
        : z.string().transform(() => null),
    status: z.enum(PRODUCT_STATUSES),
    categoryId: z.string(),
    name: localized(requiredText(PRODUCT_NAME_MAX_LENGTH)),
    slug: localized(slugField),
    description: localized(optionalText(PRODUCT_DESCRIPTION_MAX_LENGTH)),
    seo: z.object({
      title: localized(optionalText(SEO_TITLE_MAX_LENGTH)),
      description: localized(optionalText(SEO_DESCRIPTION_MAX_LENGTH)),
    }),
    // Editing keeps the same fields so the form's shape never changes; variants are edited apart.
    variant: isCreating && !hasOptions ? firstVariant(type) : unusedVariant,
    // Empty unless creating with options; the table's rows follow the combinations of values.
    options: optionsFormSchema.shape.options,
    sameShipping: z.boolean(),
    shared: z.object(shippingShape(isTable && sameShipping ? type : 'digital')),
    variants: z.array(variantRowSchema(type, { shipping: !sameShipping })),
  });
}

type Schema = ReturnType<typeof productFormSchema>;
export type ProductFormValues = z.input<Schema>;
export type ProductFormOutput = z.output<Schema>;

/** The fields an API error can point at, as `body.<path>`. */
export const PRODUCT_FORM_FIELDS = [
  'digitalDelivery',
  'status',
  'categoryId',
  'name.id',
  'name.en',
  'slug.id',
  'slug.en',
  'description.id',
  'description.en',
  'seo.title.id',
  'seo.title.en',
  'seo.description.id',
  'seo.description.en',
  'variant.sku',
  'variant.price',
  'variant.compareAtPrice',
  'variant.stock',
  'variant.weightG',
  'variant.lengthCm',
  'variant.widthCm',
  'variant.heightCm',
] as const;

const both = (id: string | null, en: string | null) => ({ id: id ?? '', en: en ?? '' });
const EMPTY_VARIANT = {
  sku: '',
  price: '',
  compareAtPrice: '',
  stock: '',
  weightG: '',
  lengthCm: '',
  widthCm: '',
  heightCm: '',
};

const NO_TABLE = {
  options: [],
  sameShipping: true,
  shared: { weightG: '', lengthCm: '', widthCm: '', heightCm: '' },
  variants: [],
};

export function toProductFormValues(product?: AdminProduct): ProductFormValues {
  if (!product) {
    return {
      type: 'physical',
      digitalDelivery: '',
      status: 'draft',
      categoryId: '',
      name: both('', ''),
      slug: both('', ''),
      description: both('', ''),
      seo: { title: both('', ''), description: both('', '') },
      variant: EMPTY_VARIANT,
      ...NO_TABLE,
    };
  }
  return {
    type: product.type,
    digitalDelivery: product.digitalDelivery ?? '',
    status: product.status,
    categoryId: product.categoryId ?? '',
    name: { ...product.name },
    slug: { ...product.slug },
    description: { ...product.description },
    seo: {
      title: both(product.seo.title.id, product.seo.title.en),
      description: both(product.seo.description.id, product.seo.description.en),
    },
    variant: EMPTY_VARIANT,
    ...NO_TABLE,
  };
}

/** An archived product keeps its status until the admin picks draft or active. */
const editableStatus = (status: ProductFormOutput['status']) =>
  EDITABLE_STATUSES.find((editable) => editable === status);

function sharedFields(values: ProductFormOutput) {
  return {
    categoryId: values.categoryId || null,
    name: values.name,
    slug: values.slug,
    description: values.description,
    seo: values.seo,
  };
}

type CreateVariant = NonNullable<CreateProductBody['variants']>[number];

/** Each row of the table as a variant of its combination, with the shared weight and size. */
function tableVariants(values: ProductFormOutput, options: CreateProductBody['options']) {
  const combinations = optionCombinations(values.options);
  return values.variants.map((row: VariantRowOutput, index): CreateVariant => {
    const shipping = values.sameShipping ? values.shared : row;
    const combination = combinations[index] ?? [];
    return {
      sku: row.sku,
      price: row.price,
      compareAtPrice: row.compareAtPrice,
      stock: row.stock ?? 0,
      weightG: shipping.weightG,
      lengthCm: shipping.lengthCm,
      widthCm: shipping.widthCm,
      heightCm: shipping.heightCm,
      isActive: row.isActive,
      optionValues: Object.fromEntries(
        (options ?? []).map((option, position) => [
          option.key,
          option.values[combination[position] ?? 0]?.key ?? '',
        ]),
      ),
    };
  });
}

export function toCreateBody(values: ProductFormOutput): CreateProductBody {
  const base = {
    type: values.type,
    digitalDelivery: values.digitalDelivery,
    status: editableStatus(values.status) ?? 'draft',
    ...sharedFields(values),
  };
  if (values.options.length > 0) {
    const options = toOptionsBody({ options: values.options });
    return { ...base, options, variants: tableVariants(values, options) };
  }
  const { variant } = values;
  if (!variant) throw new Error('A new product needs its first variant');
  return { ...base, variant };
}

export function toUpdateBody(values: ProductFormOutput): UpdateProductBody {
  const status = editableStatus(values.status);
  return {
    ...sharedFields(values),
    ...(values.digitalDelivery && { digitalDelivery: values.digitalDelivery }),
    ...(status && { status }),
  };
}

import { describe, expect, it } from 'vitest';

import { productFormSchema, toCreateBody, toProductFormValues, toUpdateBody } from './product-form';
import type { ProductFormValues } from './product-form';
import { buildProduct } from './products.fixtures';

function newProduct(changes: Partial<ProductFormValues> = {}): ProductFormValues {
  const empty = toProductFormValues();
  return {
    ...empty,
    name: { id: 'Kopi Gayo', en: 'Gayo Coffee' },
    slug: { id: 'kopi-gayo', en: 'gayo-coffee' },
    variant: { ...empty.variant, sku: 'kopi-250', price: '150.000', stock: '10', weightG: '250' },
    ...changes,
  };
}

const issuesOf = (type: 'physical' | 'digital', values: ProductFormValues, isCreating = true) => {
  const result = productFormSchema(type, isCreating).safeParse(values);
  return Object.fromEntries(
    (result.error?.issues ?? []).map((issue) => [issue.path.join('.'), issue.message]),
  );
};

describe('productFormSchema', () => {
  it('needs a weight for a physical product and a delivery for a digital one', () => {
    const physical = newProduct();
    expect(
      issuesOf('physical', { ...physical, variant: { ...physical.variant, weightG: '' } }),
    ).toEqual({ 'variant.weightG': 'required' });
    expect(issuesOf('digital', newProduct({ type: 'digital' }))).toEqual({
      digitalDelivery: 'required',
    });
  });

  it('checks the SKU’s form', () => {
    const values = newProduct();
    expect(
      issuesOf('physical', { ...values, variant: { ...values.variant, sku: 'KOPI 250' } }),
    ).toEqual({ 'variant.sku': 'skuFormat' });
  });

  it('leaves the variant out when editing', () => {
    const values = toProductFormValues(buildProduct());
    expect(productFormSchema('physical', false).parse(values).variant).toBeNull();
  });
});

describe('toCreateBody', () => {
  it('sends a physical product with its first variant', () => {
    const body = toCreateBody(productFormSchema('physical', true).parse(newProduct()));

    expect(body).toEqual({
      type: 'physical',
      digitalDelivery: null,
      status: 'draft',
      categoryId: null,
      name: { id: 'Kopi Gayo', en: 'Gayo Coffee' },
      slug: { id: 'kopi-gayo', en: 'gayo-coffee' },
      description: { id: '', en: '' },
      seo: { title: { id: '', en: '' }, description: { id: '', en: '' } },
      variant: {
        sku: 'KOPI-250',
        price: 150_000,
        compareAtPrice: null,
        stock: 10,
        weightG: 250,
        lengthCm: null,
        widthCm: null,
        heightCm: null,
      },
    });
  });

  it('sends a digital product without stock, weight or size', () => {
    const values = newProduct({ type: 'digital', digitalDelivery: 'license_key' });
    const body = toCreateBody(productFormSchema('digital', true).parse(values));

    expect(body.digitalDelivery).toBe('license_key');
    expect(body.variant).toMatchObject({ stock: 0, weightG: null, lengthCm: null });
  });

  it('refuses values without a first variant', () => {
    const values = productFormSchema('physical', false).parse(toProductFormValues(buildProduct()));
    expect(() => toCreateBody(values)).toThrow('first variant');
  });
});

describe('toUpdateBody', () => {
  it('round-trips a product’s texts and settings', () => {
    const product = buildProduct({
      type: 'digital',
      digitalDelivery: 'file',
      categoryId: '00000000-0000-4000-8000-000000000999',
      seo: { title: { id: 'Judul', en: null }, description: { id: null, en: null } },
    });
    const values = productFormSchema('digital', false).parse(toProductFormValues(product));

    expect(toUpdateBody(values)).toEqual({
      categoryId: product.categoryId,
      name: product.name,
      slug: product.slug,
      description: product.description,
      seo: { title: { id: 'Judul', en: '' }, description: { id: '', en: '' } },
      digitalDelivery: 'file',
      status: 'active',
    });
  });

  it('keeps an archived product archived until another status is chosen', () => {
    const values = productFormSchema('physical', false).parse(
      toProductFormValues(buildProduct({ status: 'archived' })),
    );

    expect(toUpdateBody(values)).not.toHaveProperty('status');
    expect(toUpdateBody({ ...values, status: 'draft' }).status).toBe('draft');
  });
});

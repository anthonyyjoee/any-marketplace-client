'use client';

import { useTranslations } from 'next-intl';

import { FormSection } from '@/features/admin-shell';

import type { AdminProduct } from '../products.api';
import { VariantDetailsForm } from './VariantDetailsForm';
import { VariantInventoryForm } from './VariantInventoryForm';

type VariantSectionsProps = { product: AdminProduct };

/** Every variant twice: its SKU, size and switch, then its price and stock (audited apart). */
export function VariantSections({ product }: VariantSectionsProps) {
  const t = useTranslations('admin.products');
  return (
    <>
      <FormSection
        title={t('variants.title')}
        description={t('variants.description', { count: product.variants.length })}
      >
        {product.variants.map((variant) => (
          <VariantDetailsForm key={variant.id} product={product} variant={variant} />
        ))}
      </FormSection>
      <FormSection title={t('inventory.title')} description={t('inventory.sectionDescription')}>
        {product.variants.map((variant) => (
          <VariantInventoryForm key={variant.id} product={product} variant={variant} />
        ))}
      </FormSection>
    </>
  );
}

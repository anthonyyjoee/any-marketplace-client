'use client';

import { useTranslations } from 'next-intl';

import { FormAlert } from '@/components/ui/form-alert';
import { ADMIN_LOCALE } from '@/config/admin';
import { FormSection, PageHeader } from '@/features/admin-shell';
import { errorMessageKey } from '@/lib/api/error-messages';
import { formatDate } from '@/lib/format';

import { useProduct } from '../hooks/useProducts';
import { BackToProducts } from './BackToProducts';
import { DigitalFilesEditor } from './DigitalFilesEditor';
import { ImagesEditor } from './ImagesEditor';
import { LicenseKeysEditor } from './LicenseKeysEditor';
import { OptionsEditor } from './OptionsEditor';
import { ProductForm } from './ProductForm';
import { ProductStatusBadge } from './ProductStatusBadge';
import { VariantTable } from './VariantTable';

type ProductEditorProps = { id: string };

/** A product's page: its details, and the sections for its variants, images and files. */
export function ProductEditor({ id }: ProductEditorProps) {
  const t = useTranslations('admin.products.editor');
  const variants = useTranslations('admin.products.variants');
  const messages = useTranslations();
  const { data: product, error } = useProduct(id);

  if (!product) {
    return (
      <div className="flex flex-col gap-6">
        <BackToProducts />
        {error ? (
          <FormAlert>{messages(errorMessageKey(error))}</FormAlert>
        ) : (
          <p className="text-muted-foreground">{t('loading')}</p>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <BackToProducts />
      <PageHeader
        title={product.name.id}
        description={t('updated', { date: formatDate(product.updatedAt, ADMIN_LOCALE) })}
        actions={<ProductStatusBadge status={product.status} />}
      />
      <ProductForm key={product.id} product={product} />
      <ImagesEditor product={product} />
      <OptionsEditor key={`options-${product.id}`} product={product} />
      <FormSection
        title={variants('title')}
        description={variants('description', { count: product.variants.length })}
      >
        {/* New options mean new variants: the table starts again from them. */}
        <VariantTable key={product.variants.map(({ id }) => id).join()} product={product} />
      </FormSection>
      {product.digitalDelivery === 'file' ? <DigitalFilesEditor product={product} /> : null}
      {product.digitalDelivery === 'license_key' ? <LicenseKeysEditor product={product} /> : null}
    </div>
  );
}

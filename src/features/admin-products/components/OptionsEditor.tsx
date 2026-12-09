'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { FormProvider, useForm, useWatch } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { FormSection, useFormErrors } from '@/features/admin-shell';

import { MAX_VARIANTS } from '../admin-products.constants';
import { useSetProductOptions } from '../hooks/useVariantMutations';
import {
  combinationCount,
  optionsFormSchema,
  toOptionsBody,
  toOptionsFormValues,
} from '../options-form';
import type { AdminProduct } from '../products.api';
import { OptionList } from './OptionList';

type OptionsEditorProps = { product: AdminProduct };

/**
 * A product's options, such as size and grind (CAT-4). Saving makes one variant per combination
 * of values; variants whose combination remains keep their SKU, price and stock.
 */
export function OptionsEditor({ product }: OptionsEditorProps) {
  const t = useTranslations('admin.products.options');
  const save = useSetProductOptions(product.id);
  const [isSaved, setIsSaved] = useState(false);
  const form = useForm({
    resolver: zodResolver(optionsFormSchema),
    defaultValues: toOptionsFormValues(product),
  });
  const watched = useWatch({ control: form.control, name: 'options' });
  const { formError, clearFormError, showApiError } = useFormErrors(form.setError, []);
  const isTooMany = combinationCount(watched) > MAX_VARIANTS;
  const { isSubmitting, isDirty } = form.formState;

  const submit = form.handleSubmit(async (values) => {
    clearFormError();
    setIsSaved(false);
    try {
      const saved = await save.mutateAsync(toOptionsBody(values));
      form.reset(toOptionsFormValues(saved));
      setIsSaved(true);
    } catch (error) {
      showApiError(error);
    }
  });

  return (
    <FormSection title={t('title')} description={t('description')}>
      <FormProvider {...form}>
        <form
          aria-label={t('title')}
          noValidate
          onSubmit={(event) => void submit(event)}
          className="flex flex-col gap-4"
        >
          {formError ? <FormAlert>{formError}</FormAlert> : null}
          <OptionList stockChoice={product.type === 'physical' ? 'saved' : undefined} />
          <div className="flex items-center justify-end gap-3">
            <p role="status" className="text-sm text-muted-foreground">
              {isSaved ? t('saved') : null}
            </p>
            <Button type="submit" disabled={isSubmitting || isTooMany || !isDirty}>
              {isSubmitting ? t('saving') : t('save')}
            </Button>
          </div>
        </form>
      </FormProvider>
    </FormSection>
  );
}

'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { FormProvider, useFieldArray, useForm, useWatch } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { FormSection, useFormErrors } from '@/features/admin-shell';
import { cn } from '@/lib/utils';

import { MAX_OPTIONS, MAX_VARIANTS } from '../admin-products.constants';
import { useSetProductOptions } from '../hooks/useVariantMutations';
import {
  combinationCount,
  emptyOption,
  optionsFormSchema,
  toOptionsBody,
  toOptionsFormValues,
} from '../options-form';
import type { AdminProduct } from '../products.api';
import { OptionFields } from './OptionFields';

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
  const options = useFieldArray({ control: form.control, name: 'options' });
  const watched = useWatch({ control: form.control, name: 'options' });
  const { formError, clearFormError, showApiError } = useFormErrors(form.setError, []);
  const count = combinationCount(watched);
  const isTooMany = count > MAX_VARIANTS;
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
          {options.fields.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t('none')}</p>
          ) : null}
          {options.fields.map((field, index) => (
            <OptionFields key={field.id} index={index} onRemove={() => options.remove(index)} />
          ))}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={options.fields.length >= MAX_OPTIONS}
              onClick={() => options.append(emptyOption())}
            >
              <Plus aria-hidden />
              {t('addOption')}
            </Button>
            <p
              className={cn('text-sm', isTooMany ? 'text-destructive' : 'text-muted-foreground')}
              aria-live="polite"
            >
              {isTooMany
                ? t('tooManyVariants', { count, max: MAX_VARIANTS })
                : t('variantCount', { count })}
            </p>
          </div>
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

'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { useFormErrors } from '@/features/admin-shell';

import {
  CONTENT_FORM_FIELDS,
  contentFormSchema,
  toContentBody,
  toContentFormValues,
} from '../content-form';
import type { AdminContent } from '../content.api';
import { useSaveLandingContent } from '../hooks/useLandingContent';
import { FaqFields } from './FaqFields';
import { FeaturedProductsField } from './FeaturedProductsField';
import { HeroFields } from './HeroFields';
import { TestimonialsFields } from './TestimonialsFields';
import { ValuePointsFields } from './ValuePointsFields';

type LandingContentFormProps = { content: AdminContent };

/** The whole landing page in both languages, saved at once. */
export function LandingContentForm({ content }: LandingContentFormProps) {
  const t = useTranslations('admin.content');
  const save = useSaveLandingContent();
  const [isSaved, setIsSaved] = useState(false);
  const form = useForm({
    resolver: zodResolver(contentFormSchema),
    defaultValues: toContentFormValues(content),
  });
  const { formError, clearFormError, showApiError } = useFormErrors(
    form.setError,
    CONTENT_FORM_FIELDS,
  );
  const { isSubmitting, isDirty } = form.formState;

  const submit = form.handleSubmit(async (values) => {
    clearFormError();
    setIsSaved(false);
    try {
      form.reset(toContentFormValues(await save.mutateAsync(toContentBody(values))));
      setIsSaved(true);
    } catch (error) {
      showApiError(error);
    }
  });

  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-6">
        {formError ? <FormAlert>{formError}</FormAlert> : null}
        <HeroFields />
        <ValuePointsFields />
        <FeaturedProductsField />
        <TestimonialsFields />
        <FaqFields />
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? t('saving') : t('save')}
          </Button>
          {isSaved && !isDirty ? (
            <p role="status" className="text-sm text-muted-foreground">
              {t('saved')}
            </p>
          ) : null}
        </div>
      </form>
    </FormProvider>
  );
}

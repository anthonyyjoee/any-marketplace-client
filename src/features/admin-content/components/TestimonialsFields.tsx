'use client';

import { useTranslations } from 'next-intl';
import { useFieldArray, useFormContext } from 'react-hook-form';

import { FormField } from '@/components/ui/form-field';
import { FormSection, LocalizedField, useFieldError } from '@/features/admin-shell';

import { LIMITS, MAX_TESTIMONIALS } from '../admin-content.constants';
import type { ContentFormValues } from '../content-form';
import { AddItemButton } from './AddItemButton';
import { ItemCard } from './ItemCard';

const EMPTY_TESTIMONIAL = { quote: { id: '', en: '' }, author: '', role: { id: '', en: '' } };

/** What customers say; the author's name is the same in both languages. */
export function TestimonialsFields() {
  const t = useTranslations('admin.content.testimonials');
  const fieldError = useFieldError();
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<ContentFormValues>();
  const { fields, append, remove, move } = useFieldArray({ control, name: 'testimonials' });

  return (
    <FormSection title={t('title')} description={t('description')}>
      {fields.map((field, index) => {
        const error = errors.testimonials?.[index];
        return (
          <ItemCard
            key={field.id}
            title={t('item', { number: index + 1 })}
            index={index}
            count={fields.length}
            onMove={move}
            onRemove={remove}
          >
            <LocalizedField
              id={`testimonial-${index}-quote`}
              label={t('quote')}
              multiline
              inputs={{
                id: register(`testimonials.${index}.quote.id`),
                en: register(`testimonials.${index}.quote.en`),
              }}
              errors={{
                id: fieldError(error?.quote?.id, LIMITS.quote),
                en: fieldError(error?.quote?.en, LIMITS.quote),
              }}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                id={`testimonial-${index}-author`}
                label={t('author')}
                error={fieldError(error?.author, LIMITS.author)}
                {...register(`testimonials.${index}.author`)}
              />
              <LocalizedField
                id={`testimonial-${index}-role`}
                label={t('role')}
                hint={t('roleHint')}
                inputs={{
                  id: register(`testimonials.${index}.role.id`),
                  en: register(`testimonials.${index}.role.en`),
                }}
                errors={{
                  id: fieldError(error?.role?.id, LIMITS.role),
                  en: fieldError(error?.role?.en, LIMITS.role),
                }}
              />
            </div>
          </ItemCard>
        );
      })}
      <AddItemButton
        label={t('add')}
        count={fields.length}
        max={MAX_TESTIMONIALS}
        onAdd={() => append(EMPTY_TESTIMONIAL)}
      />
    </FormSection>
  );
}

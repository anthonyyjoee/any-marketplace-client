'use client';

import { useTranslations } from 'next-intl';
import { useFieldArray, useFormContext } from 'react-hook-form';

import { FormSection, LocalizedField, useFieldError } from '@/features/admin-shell';

import { LIMITS, MAX_VALUE_POINTS } from '../admin-content.constants';
import type { ContentFormValues } from '../content-form';
import { AddItemButton } from './AddItemButton';
import { ItemCard } from './ItemCard';

const EMPTY_POINT = { title: { id: '', en: '' }, text: { id: '', en: '' } };

/** Short reasons to buy, shown under the hero. */
export function ValuePointsFields() {
  const t = useTranslations('admin.content.values');
  const fieldError = useFieldError();
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<ContentFormValues>();
  const { fields, append, remove, move } = useFieldArray({ control, name: 'values' });

  return (
    <FormSection title={t('title')} description={t('description')}>
      {fields.map((field, index) => {
        const error = errors.values?.[index];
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
              id={`value-${index}-title`}
              label={t('pointTitle')}
              inputs={{
                id: register(`values.${index}.title.id`),
                en: register(`values.${index}.title.en`),
              }}
              errors={{
                id: fieldError(error?.title?.id, LIMITS.valueTitle),
                en: fieldError(error?.title?.en, LIMITS.valueTitle),
              }}
            />
            <LocalizedField
              id={`value-${index}-text`}
              label={t('text')}
              multiline
              inputs={{
                id: register(`values.${index}.text.id`),
                en: register(`values.${index}.text.en`),
              }}
              errors={{
                id: fieldError(error?.text?.id, LIMITS.valueText),
                en: fieldError(error?.text?.en, LIMITS.valueText),
              }}
            />
          </ItemCard>
        );
      })}
      <AddItemButton
        label={t('add')}
        count={fields.length}
        max={MAX_VALUE_POINTS}
        onAdd={() => append(EMPTY_POINT)}
      />
    </FormSection>
  );
}

'use client';

import { useTranslations } from 'next-intl';
import { useFieldArray, useFormContext } from 'react-hook-form';

import { FormSection, LocalizedField, useFieldError } from '@/features/admin-shell';

import { LIMITS, MAX_FAQ_ITEMS } from '../admin-content.constants';
import type { ContentFormValues } from '../content-form';
import { AddItemButton } from './AddItemButton';
import { ItemCard } from './ItemCard';

const EMPTY_QUESTION = { question: { id: '', en: '' }, answer: { id: '', en: '' } };

/** Questions and answers at the bottom of the landing page. */
export function FaqFields() {
  const t = useTranslations('admin.content.faq');
  const fieldError = useFieldError();
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<ContentFormValues>();
  const { fields, append, remove, move } = useFieldArray({ control, name: 'faq' });

  return (
    <FormSection title={t('title')} description={t('description')}>
      {fields.map((field, index) => {
        const error = errors.faq?.[index];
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
              id={`faq-${index}-question`}
              label={t('question')}
              inputs={{
                id: register(`faq.${index}.question.id`),
                en: register(`faq.${index}.question.en`),
              }}
              errors={{
                id: fieldError(error?.question?.id, LIMITS.question),
                en: fieldError(error?.question?.en, LIMITS.question),
              }}
            />
            <LocalizedField
              id={`faq-${index}-answer`}
              label={t('answer')}
              multiline
              inputs={{
                id: register(`faq.${index}.answer.id`),
                en: register(`faq.${index}.answer.en`),
              }}
              errors={{
                id: fieldError(error?.answer?.id, LIMITS.answer),
                en: fieldError(error?.answer?.en, LIMITS.answer),
              }}
            />
          </ItemCard>
        );
      })}
      <AddItemButton
        label={t('add')}
        count={fields.length}
        max={MAX_FAQ_ITEMS}
        onAdd={() => append(EMPTY_QUESTION)}
      />
    </FormSection>
  );
}

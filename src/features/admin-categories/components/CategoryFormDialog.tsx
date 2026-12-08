'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import type { UseFormRegisterReturn } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { FormAlert } from '@/components/ui/form-alert';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { LocalizedField, useFormErrors } from '@/features/admin-shell';
import type { routing } from '@/i18n/routing';
import { SLUG_MAX_LENGTH, slugify } from '@/lib/slug';

import { CATEGORY_NAME_MAX_LENGTH } from '../admin-categories.constants';
import type { AdminCategory } from '../categories.api';
import { parentChoices } from '../category-tree';
import { useSaveCategory } from '../hooks/useCategoryMutations';
import {
  CATEGORY_FORM_FIELDS,
  categoryFormSchema,
  toCategoryInput,
  toFormValues,
} from '../schemas';
import type { CategoryFormValues } from '../schemas';

type Locale = (typeof routing.locales)[number];

type CategoryFormDialogProps = {
  /** The category to edit; none to create one. */
  category?: AdminCategory;
  /** Every category, for the parent choices. */
  categories: readonly AdminCategory[];
  onClose: () => void;
};

const FORM_ID = 'category-form';

/** Creates or edits a category: names and slugs in both languages, and its parent. */
export function CategoryFormDialog({ category, categories, onClose }: CategoryFormDialogProps) {
  const t = useTranslations('admin.categories.form');
  const common = useTranslations('admin.form');
  const save = useSaveCategory();
  const isEditing = category !== undefined;
  const parents = parentChoices(categories, category);
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    getFieldState,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(categoryFormSchema), defaultValues: toFormValues(category) });
  const { formError, clearFormError, showApiError, fieldError } = useFormErrors<CategoryFormValues>(
    setError,
    CATEGORY_FORM_FIELDS,
  );

  // A new category's slug follows its name until the admin types a slug of their own; an existing
  // one keeps its slug, because changing it changes the page's address.
  const nameInput = (locale: Locale) =>
    register(`name.${locale}`, {
      onChange: (event: { target: { value: string } }) => {
        if (isEditing || getFieldState(`slug.${locale}`).isDirty) return;
        setValue(`slug.${locale}`, slugify(event.target.value));
      },
    });

  const submit = handleSubmit(async (values) => {
    clearFormError();
    try {
      await save.mutateAsync({ id: category?.id, input: toCategoryInput(values) });
      onClose();
    } catch (error) {
      showApiError(error);
    }
  });

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent closeLabel={common('close')} className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? t('editTitle') : t('createTitle')}</DialogTitle>
          <DialogDescription>{t('description')}</DialogDescription>
        </DialogHeader>
        <form
          id={FORM_ID}
          noValidate
          onSubmit={(event) => void submit(event)}
          className="flex flex-col gap-4"
        >
          {formError ? <FormAlert>{formError}</FormAlert> : null}
          <LocalizedField
            id="category-name"
            label={t('name')}
            inputs={{ id: nameInput('id'), en: nameInput('en') }}
            errors={{
              id: fieldError(errors.name?.id, CATEGORY_NAME_MAX_LENGTH),
              en: fieldError(errors.name?.en, CATEGORY_NAME_MAX_LENGTH),
            }}
          />
          <LocalizedField
            id="category-slug"
            label={t('slug')}
            hint={t('slugHint')}
            inputs={{ id: register('slug.id'), en: register('slug.en') }}
            errors={{
              id: fieldError(errors.slug?.id, SLUG_MAX_LENGTH),
              en: fieldError(errors.slug?.en, SLUG_MAX_LENGTH),
            }}
          />
          <ParentSelect
            label={t('parent')}
            topLevelLabel={t('topLevel')}
            hint={parents.length === 0 && isEditing ? t('parentLocked') : undefined}
            error={fieldError(errors.parentId)}
            parents={parents}
            {...register('parentId')}
          />
        </form>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">{common('cancel')}</Button>
          </DialogClose>
          <Button type="submit" form={FORM_ID} disabled={isSubmitting}>
            {isSubmitting ? t('saving') : isEditing ? t('save') : t('create')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

type ParentSelectProps = UseFormRegisterReturn<'parentId'> & {
  label: string;
  topLevelLabel: string;
  hint?: string;
  error?: string;
  parents: readonly AdminCategory[];
};

function ParentSelect({ label, topLevelLabel, hint, error, parents, ...field }: ParentSelectProps) {
  const id = 'category-parent';
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ');
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <NativeSelect
        id={id}
        disabled={Boolean(hint)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        {...field}
      >
        <option value="">{topLevelLabel}</option>
        {parents.map((parent) => (
          <option key={parent.id} value={parent.id}>
            {parent.name.id}
          </option>
        ))}
      </NativeSelect>
      {hint ? (
        <p id={`${id}-hint`} className="text-sm text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

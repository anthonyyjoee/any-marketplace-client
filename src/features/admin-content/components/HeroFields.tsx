'use client';

import { useTranslations } from 'next-intl';
import { useFormContext } from 'react-hook-form';

import { FormField } from '@/components/ui/form-field';
import { FormSection, LocalizedField, useFieldError } from '@/features/admin-shell';

import { LIMITS } from '../admin-content.constants';
import type { ContentFormValues } from '../content-form';
import { HeroImageField } from './HeroImageField';

/** The top of the landing page: headline, subtitle, button and image. */
export function HeroFields() {
  const t = useTranslations('admin.content.hero');
  const fieldError = useFieldError();
  const {
    register,
    formState: { errors },
  } = useFormContext<ContentFormValues>();
  const hero = errors.hero;
  const localized = (name: 'title' | 'subtitle' | 'ctaLabel' | 'imageAlt', max: number) => ({
    inputs: { id: register(`hero.${name}.id`), en: register(`hero.${name}.en`) },
    errors: { id: fieldError(hero?.[name]?.id, max), en: fieldError(hero?.[name]?.en, max) },
  });

  return (
    <FormSection title={t('title')} description={t('description')}>
      <LocalizedField
        id="hero-title"
        label={t('heading')}
        {...localized('title', LIMITS.heroTitle)}
      />
      <LocalizedField
        id="hero-subtitle"
        label={t('subtitle')}
        multiline
        {...localized('subtitle', LIMITS.heroSubtitle)}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <LocalizedField
          id="hero-cta-label"
          label={t('ctaLabel')}
          hint={t('ctaHint')}
          {...localized('ctaLabel', LIMITS.ctaLabel)}
        />
        <FormField
          id="hero-cta-href"
          label={t('ctaHref')}
          hint={t('ctaHrefHint')}
          error={fieldError(hero?.ctaHref, LIMITS.link)}
          {...register('hero.ctaHref')}
        />
      </div>
      <HeroImageField />
      <LocalizedField
        id="hero-image-alt"
        label={t('imageAlt')}
        hint={t('imageAltHint')}
        {...localized('imageAlt', LIMITS.imageAlt)}
      />
    </FormSection>
  );
}

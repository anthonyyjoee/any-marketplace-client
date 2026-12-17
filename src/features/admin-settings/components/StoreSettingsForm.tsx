'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { FormField } from '@/components/ui/form-field';
import { FormSection, useFormErrors } from '@/features/admin-shell';

import {
  EMAIL_MAX_LENGTH,
  SOCIAL_LINK_MAX_LENGTH,
  SOCIAL_NETWORKS,
  STORE_ADDRESS_MAX_LENGTH,
  STORE_NAME_MAX_LENGTH,
} from '../admin-settings.constants';
import { useSaveStoreSettings } from '../hooks/useSettings';
import type { AdminStoreSettings } from '../settings.api';
import { STORE_FORM_FIELDS, storeFormSchema, toStoreBody, toStoreFormValues } from '../store-form';

type StoreSettingsFormProps = { settings: AdminStoreSettings };

/**
 * Edits the store profile shown on the store, in emails and on invoices, the social profiles the
 * store links to, and who emails come from.
 */
export function StoreSettingsForm({ settings }: StoreSettingsFormProps) {
  const t = useTranslations('admin.storeSettings');
  const save = useSaveStoreSettings();
  const [isSaved, setIsSaved] = useState(false);
  const form = useForm({
    resolver: zodResolver(storeFormSchema),
    defaultValues: toStoreFormValues(settings),
  });
  const { formError, clearFormError, showApiError, fieldError } = useFormErrors(
    form.setError,
    STORE_FORM_FIELDS,
  );
  const { errors, isSubmitting } = form.formState;

  const submit = form.handleSubmit(async (values) => {
    clearFormError();
    setIsSaved(false);
    try {
      form.reset(toStoreFormValues(await save.mutateAsync(toStoreBody(values))));
      setIsSaved(true);
    } catch (error) {
      showApiError(error);
    }
  });

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-6">
      {formError ? <FormAlert>{formError}</FormAlert> : null}
      <FormSection title={t('profile.title')} description={t('profile.description')}>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="store-name"
            label={t('profile.name')}
            error={fieldError(errors.profile?.name, STORE_NAME_MAX_LENGTH)}
            {...form.register('profile.name')}
          />
          <FormField
            id="store-email"
            type="email"
            label={t('profile.email')}
            error={fieldError(errors.profile?.email, EMAIL_MAX_LENGTH)}
            {...form.register('profile.email')}
          />
          <FormField
            id="store-whatsapp"
            type="tel"
            label={t('profile.whatsapp')}
            hint={t('profile.whatsappHint')}
            error={fieldError(errors.profile?.whatsapp)}
            {...form.register('profile.whatsapp')}
          />
          <FormField
            id="store-address"
            label={t('profile.address')}
            hint={t('profile.addressHint')}
            error={fieldError(errors.profile?.address, STORE_ADDRESS_MAX_LENGTH)}
            {...form.register('profile.address')}
          />
        </div>
      </FormSection>
      <FormSection title={t('social.title')} description={t('social.description')}>
        <div className="grid gap-4 sm:grid-cols-2">
          {SOCIAL_NETWORKS.map((network) => (
            <FormField
              key={network}
              id={`store-social-${network}`}
              type="url"
              inputMode="url"
              label={t(`social.${network}`)}
              placeholder={t(`social.${network}Placeholder`)}
              error={fieldError(errors.social?.[network], SOCIAL_LINK_MAX_LENGTH)}
              {...form.register(`social.${network}`)}
            />
          ))}
        </div>
      </FormSection>
      <FormSection
        title={t('sender.title')}
        description={
          settings.senderAddress
            ? t('sender.description', { address: settings.senderAddress })
            : t('sender.notSending')
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="sender-name"
            label={t('sender.name')}
            hint={t('sender.nameHint')}
            error={fieldError(errors.emailSender?.name, STORE_NAME_MAX_LENGTH)}
            {...form.register('emailSender.name')}
          />
          <FormField
            id="sender-reply-to"
            type="email"
            label={t('sender.replyTo')}
            hint={t('sender.replyToHint')}
            error={fieldError(errors.emailSender?.replyTo, EMAIL_MAX_LENGTH)}
            {...form.register('emailSender.replyTo')}
          />
        </div>
      </FormSection>
      <div className="flex items-center justify-end gap-3">
        <p role="status" className="text-sm text-muted-foreground">
          {isSaved ? t('saved') : null}
        </p>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? t('saving') : t('save')}
        </Button>
      </div>
    </form>
  );
}

'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { FormField } from '@/components/ui/form-field';
import { FormSelectField } from '@/components/ui/select-field';
import { PROFILE_QUERY_KEY, useProfile, useValidationMessage } from '@/features/checkout';
import type { Profile } from '@/features/checkout';
import { errorMessageKey } from '@/lib/api/error-messages';

import { updateProfile } from '../account.api';
import type { UpdateProfileRequest } from '../account.types';
import { profileSchema, toProfileRequest, toProfileValues } from '../profile-form';
import { DataRequests } from './DataRequests';
import { QueryState } from './QueryState';

/** The customer's name, phone and email language, and their data rights (UU PDP). */
export function ProfileSettings() {
  const profile = useProfile();
  if (!profile.data) {
    return (
      <QueryState
        isPending={profile.isPending}
        error={profile.error}
        onRetry={() => void profile.refetch()}
      />
    );
  }
  return (
    <div className="flex flex-col gap-10">
      <ProfileForm profile={profile.data} />
      <DataRequests email={profile.data.email} />
    </div>
  );
}

function ProfileForm({ profile }: { profile: Profile }) {
  const t = useTranslations('account.settings');
  const messages = useTranslations();
  const message = useValidationMessage();
  const queryClient = useQueryClient();
  const save = useMutation({
    mutationFn: (body: UpdateProfileRequest) => updateProfile(body),
    onSuccess: (updated) => queryClient.setQueryData(PROFILE_QUERY_KEY, updated),
  });
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(profileSchema), defaultValues: toProfileValues(profile) });

  const submit = handleSubmit((values) => save.mutate(toProfileRequest(values)));

  return (
    <form
      noValidate
      onSubmit={(event) => void submit(event)}
      className="flex max-w-md flex-col gap-4"
      aria-labelledby="profile-heading"
    >
      <h2 id="profile-heading" className="text-lg">
        {t('profile')}
      </h2>
      {save.isError ? <FormAlert>{messages(errorMessageKey(save.error))}</FormAlert> : null}
      {save.isSuccess ? <FormAlert variant="success">{t('saved')}</FormAlert> : null}
      <FormField id="profile-email" label={t('email')} value={profile.email ?? ''} readOnly />
      <FormField
        id="profile-name"
        autoComplete="name"
        label={t('name')}
        error={message(errors.name)}
        {...register('name')}
      />
      <FormField
        id="profile-phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        label={t('phone')}
        hint={t('phoneHint')}
        error={message(errors.phone)}
        {...register('phone')}
      />
      <FormSelectField
        id="profile-locale"
        label={t('locale')}
        hint={t('localeHint')}
        control={control}
        name="locale"
        options={[
          { value: 'id', label: t('locales.id') },
          { value: 'en', label: t('locales.en') },
        ]}
      />
      <Button type="submit" className="self-start" disabled={save.isPending}>
        {save.isPending ? t('saving') : t('save')}
      </Button>
    </form>
  );
}

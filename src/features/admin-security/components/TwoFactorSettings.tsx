'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { ConfirmDialog, FormSection, PageHeader } from '@/features/admin-shell';
import { formatDate } from '@/lib/format';

import {
  listAuthenticators,
  mfaErrorKey,
  removeAuthenticator,
  startEnrolment,
  verifyCode,
} from '../mfa';
import type { Authenticator, Enrolment } from '../mfa';
import { CodeForm } from './CodeForm';

const MFA_KEY = ['admin', 'mfa'] as const;

/** The security page: turning two-step sign-in with an authenticator app on and off. */
export function TwoFactorSettings() {
  const t = useTranslations('admin.security');
  const authenticators = useQuery({ queryKey: MFA_KEY, queryFn: listAuthenticators });
  const [active] = authenticators.data ?? [];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('title')} description={t('description')} />
      <FormSection title={t('twoFactor.title')}>
        {authenticators.error ? (
          <FormAlert>{t(`errors.${mfaErrorKey(authenticators.error)}`)}</FormAlert>
        ) : null}
        {authenticators.isPending ? (
          <p className="text-sm text-muted-foreground">{t('loading')}</p>
        ) : active ? (
          <ActiveAuthenticator authenticator={active} />
        ) : authenticators.data ? (
          <AddAuthenticator />
        ) : null}
      </FormSection>
    </div>
  );
}

function ActiveAuthenticator({ authenticator }: { authenticator: Authenticator }) {
  const t = useTranslations('admin.security.twoFactor');
  const errors = useTranslations('admin.security.errors');
  const locale = useLocale();
  const queryClient = useQueryClient();
  const [isRemoving, setIsRemoving] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [failure, setFailure] = useState<unknown>(null);

  async function remove() {
    setIsPending(true);
    setFailure(null);
    try {
      await removeAuthenticator(authenticator.id);
      setIsRemoving(false);
      await queryClient.invalidateQueries({ queryKey: MFA_KEY });
    } catch (error) {
      setFailure(error);
      setIsRemoving(false);
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-3">
      {failure ? <FormAlert>{errors(mfaErrorKey(failure))}</FormAlert> : null}
      <p role="status" className="text-sm">
        {t('on', { date: formatDate(authenticator.addedAt, locale) })}
      </p>
      <Button
        variant="outline"
        onClick={() => {
          setFailure(null);
          setIsRemoving(true);
        }}
      >
        {t('turnOff')}
      </Button>
      {isRemoving ? (
        <ConfirmDialog
          title={t('turnOffDialog.title')}
          description={t('turnOffDialog.description')}
          confirmLabel={t('turnOff')}
          pendingLabel={t('turningOff')}
          isPending={isPending}
          error={null}
          onConfirm={() => void remove()}
          onClose={() => setIsRemoving(false)}
        />
      ) : null}
    </div>
  );
}

function AddAuthenticator() {
  const t = useTranslations('admin.security.twoFactor');
  const errors = useTranslations('admin.security.errors');
  const queryClient = useQueryClient();
  const router = useRouter();
  const [enrolment, setEnrolment] = useState<Enrolment | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const [failure, setFailure] = useState<unknown>(null);

  async function start() {
    setIsStarting(true);
    setFailure(null);
    try {
      setEnrolment(await startEnrolment());
    } catch (error) {
      setFailure(error);
    } finally {
      setIsStarting(false);
    }
  }

  async function confirm(code: string) {
    if (!enrolment) return;
    await verifyCode(enrolment.factorId, code);
    await queryClient.invalidateQueries({ queryKey: MFA_KEY });
    // The session is two-step now: pages rendered before see it too.
    router.refresh();
  }

  if (!enrolment) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-sm text-muted-foreground">{t('off')}</p>
        {failure ? <FormAlert>{errors(mfaErrorKey(failure))}</FormAlert> : null}
        <Button disabled={isStarting} onClick={() => void start()}>
          {isStarting ? t('starting') : t('turnOn')}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <ol className="flex list-decimal flex-col gap-2 ps-5 text-sm">
        <li>{t('steps.install')}</li>
        <li>{t('steps.scan')}</li>
        <li>{t('steps.code')}</li>
      </ol>
      {/* A data URL made by Supabase, not a remote image: next/image has nothing to optimise. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={enrolment.qrCode}
        alt={t('qrAlt')}
        width={180}
        height={180}
        className="rounded-md border border-border bg-background p-2"
      />
      <p className="text-sm">
        {t('secret')}{' '}
        <code className="rounded-sm bg-muted px-1 font-mono break-all">{enrolment.secret}</code>
      </p>
      <CodeForm submitLabel={t('confirm')} onCode={confirm} />
    </div>
  );
}

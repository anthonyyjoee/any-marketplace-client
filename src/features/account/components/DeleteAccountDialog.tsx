'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { FormAlert } from '@/components/ui/form-alert';
import { Link, useRouter } from '@/i18n/navigation';
import { ApiError } from '@/lib/api/api-error';
import { errorMessageKey } from '@/lib/api/error-messages';

import { useDeleteAccount } from '../hooks/useAccountData';

/**
 * Deletes the account after saying what goes and what stays. An order still in progress blocks it
 * (ACCOUNT_HAS_OPEN_ORDERS), so the dialog then points to the orders. Once deleted, closing the
 * dialog leaves for the home page, signed out.
 */
export function DeleteAccountDialog() {
  const t = useTranslations('account.settings.data.deleteDialog');
  const data = useTranslations('account.settings.data');
  const messages = useTranslations();
  const router = useRouter();
  const remove = useDeleteAccount();
  const [isOpen, setIsOpen] = useState(false);
  const hasOpenOrders =
    remove.error instanceof ApiError && remove.error.code === 'ACCOUNT_HAS_OPEN_ORDERS';

  function leave() {
    router.replace('/');
    router.refresh();
  }

  function handleOpenChange(open: boolean) {
    if (!open && remove.isSuccess) {
      leave();
      return;
    }
    if (!open) remove.reset();
    setIsOpen(open);
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline">{data('delete')}</Button>
      </DialogTrigger>
      <DialogContent closeLabel={t('close')}>
        {remove.isSuccess ? (
          <>
            <DialogHeader>
              <DialogTitle>{t('doneTitle')}</DialogTitle>
              <DialogDescription>{t('doneBody')}</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button onClick={leave}>{t('home')}</Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>{t('title')}</DialogTitle>
              <DialogDescription>{t('description')}</DialogDescription>
            </DialogHeader>
            <ul className="list-disc space-y-1 pl-5 text-sm">
              <li>{t('removed')}</li>
              <li>{t('library')}</li>
              <li>{t('kept')}</li>
              <li>{t('openOrders')}</li>
            </ul>
            {remove.error ? (
              <FormAlert>
                {messages(errorMessageKey(remove.error))}
                {hasOpenOrders ? (
                  <>
                    {' '}
                    <Link href="/account/orders" className="underline underline-offset-4">
                      {t('seeOrders')}
                    </Link>
                  </>
                ) : null}
              </FormAlert>
            ) : null}
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">{t('cancel')}</Button>
              </DialogClose>
              <Button
                variant="destructive"
                disabled={remove.isPending || hasOpenOrders}
                onClick={() => remove.mutate()}
              >
                {remove.isPending ? t('deleting') : t('confirm')}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

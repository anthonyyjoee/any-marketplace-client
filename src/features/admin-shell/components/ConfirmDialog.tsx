'use client';

import { useTranslations } from 'next-intl';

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
import { errorMessageKey } from '@/lib/api/error-messages';

type ConfirmDialogProps = {
  /** Already translated, like the labels. */
  title: string;
  description: string;
  confirmLabel: string;
  /** Shown on the button while the action runs. */
  pendingLabel: string;
  isPending: boolean;
  /** `default` for an action that moves things on rather than removes them. */
  confirmVariant?: 'destructive' | 'default';
  /** The action's failure, if it failed; shown in the dialog, which stays open. */
  error: unknown;
  onConfirm: () => void;
  onClose: () => void;
};

/** Asks before an action that can't be undone, such as deleting or archiving. */
export function ConfirmDialog({
  title,
  description,
  confirmLabel,
  pendingLabel,
  isPending,
  confirmVariant = 'destructive',
  error,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const common = useTranslations('admin.form');
  const messages = useTranslations();
  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent closeLabel={common('close')}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {error ? <FormAlert>{messages(errorMessageKey(error))}</FormAlert> : null}
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">{common('cancel')}</Button>
          </DialogClose>
          <Button variant={confirmVariant} disabled={isPending} onClick={onConfirm}>
            {isPending ? pendingLabel : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

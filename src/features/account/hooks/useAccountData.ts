'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { getSupabaseBrowserClient } from '@/lib/supabase/browser';

import { deleteAccount, fetchAccountExport } from '../account.api';
import type { AccountExport } from '../account.types';
import { saveFile } from '../save-file';

/** `account-data-YYYY-MM-DD.json`, dated in store time (Jakarta) like the server names it. */
export function exportFilename(data: Pick<AccountExport, 'exportedAt'>): string {
  const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(
    new Date(data.exportedAt),
  );
  return `account-data-${day}.json`;
}

/** Saves everything the store holds about the customer as a readable JSON file. */
export function useDownloadMyData() {
  return useMutation({
    mutationFn: async () => {
      const data = await fetchAccountExport();
      const json = JSON.stringify(data, null, 2);
      saveFile(new Blob([json], { type: 'application/json' }), exportFilename(data));
    },
  });
}

/**
 * Deletes the account, then signs out: the session's token would keep working until it expires,
 * and nothing it reaches exists any more. Cached account data goes too.
 */
export function useDeleteAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await deleteAccount();
      await getSupabaseBrowserClient().auth.signOut();
      queryClient.clear();
    },
  });
}

'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { CATEGORIES_QUERY_KEY } from '../admin-categories.constants';
import {
  createCategory,
  deleteCategory,
  reorderCategories,
  updateCategory,
} from '../categories.api';
import type { CategoryInput } from '../categories.api';

type SaveVariables = { id?: string; input: CategoryInput };
type ReorderVariables = { parentId: string | null; ids: string[] };

/**
 * Creates a category, or edits the one with `id`. Settles once the list is fresh again, so a
 * dialog that closes on success never shows the old list.
 */
export function useSaveCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: SaveVariables) =>
      id ? updateCategory(id, input) : createCategory(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY }),
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteCategory,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY }),
  });
}

/** Saves a new order; the API answers with every category, which replaces the cached list. */
export function useReorderCategories() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ parentId, ids }: ReorderVariables) => reorderCategories(parentId, ids),
    onSuccess: (categories) => queryClient.setQueryData(CATEGORIES_QUERY_KEY, categories),
  });
}

'use client';

import { useQuery } from '@tanstack/react-query';

import { CATEGORIES_QUERY_KEY } from '../admin-categories.constants';
import { fetchCategories } from '../categories.api';

/** Every category, with product and subcategory counts. */
export function useCategories() {
  return useQuery({ queryKey: CATEGORIES_QUERY_KEY, queryFn: fetchCategories });
}

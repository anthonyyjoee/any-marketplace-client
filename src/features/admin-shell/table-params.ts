/** URL keys every admin list uses; each list adds its own filters. */
export const PAGE_PARAM = 'page';
export const SORT_PARAM = 'sort';
export const SEARCH_PARAM = 'q';

export type SortState = 'ascending' | 'descending' | 'none';

/**
 * The sort after a column header is pressed. A column lists the API's sort values it supports
 * (`['createdAt:desc', 'createdAt:asc']`); each press moves to the next one.
 */
export function nextSort(current: string | undefined, columnSorts: readonly string[]) {
  const index = current === undefined ? -1 : columnSorts.indexOf(current);
  return columnSorts[(index + 1) % columnSorts.length];
}

/** How a column is sorted, for `aria-sort`: by the direction at the end of the API's value. */
export function sortState(current: string | undefined, columnSorts: readonly string[]): SortState {
  if (current === undefined || !columnSorts.includes(current)) return 'none';
  return current.endsWith(':desc') ? 'descending' : 'ascending';
}

/** The page in the URL: a whole number from 1; anything else is the first page. */
export function parsePage(value: string | null): number {
  const page = Number(value);
  return Number.isInteger(page) && page >= 1 ? page : 1;
}

/**
 * The search params after some changes. An empty value removes its key, and any change but the
 * page goes back to the first page, which always exists.
 */
export function withChanges(
  current: URLSearchParams,
  changes: Record<string, string | null>,
): URLSearchParams {
  const next = new URLSearchParams(current);
  for (const [key, value] of Object.entries(changes)) {
    if (value) next.set(key, value);
    else next.delete(key);
  }
  if (!Object.hasOwn(changes, PAGE_PARAM) || next.get(PAGE_PARAM) === '1') {
    next.delete(PAGE_PARAM);
  }
  return next;
}

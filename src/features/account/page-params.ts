/** The `page` search parameter as a page number; 1 when missing or not a positive whole number. */
export function pageParam(value: string | string[] | undefined): number {
  const page = Number(typeof value === 'string' ? value : undefined);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

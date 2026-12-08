import { describe, expect, it } from 'vitest';

import { nextSort, parsePage, sortState, withChanges } from './table-params';

const DATE_SORTS = ['createdAt:desc', 'createdAt:asc'];

describe('nextSort', () => {
  it('starts with the first order a column offers, then moves through the others', () => {
    expect(nextSort(undefined, DATE_SORTS)).toBe('createdAt:desc');
    expect(nextSort('name:asc', DATE_SORTS)).toBe('createdAt:desc');
    expect(nextSort('createdAt:desc', DATE_SORTS)).toBe('createdAt:asc');
    expect(nextSort('createdAt:asc', DATE_SORTS)).toBe('createdAt:desc');
  });

  it('stays on the only order of a column with one', () => {
    expect(nextSort('name:asc', ['name:asc'])).toBe('name:asc');
  });
});

describe('sortState', () => {
  it('reads the direction of the sort when it is the column’s', () => {
    expect(sortState('createdAt:desc', DATE_SORTS)).toBe('descending');
    expect(sortState('createdAt:asc', DATE_SORTS)).toBe('ascending');
    expect(sortState('name:asc', DATE_SORTS)).toBe('none');
    expect(sortState(undefined, DATE_SORTS)).toBe('none');
  });
});

describe('parsePage', () => {
  it('takes whole numbers from 1 and treats anything else as the first page', () => {
    expect(parsePage('3')).toBe(3);
    for (const value of [null, '', '0', '-2', '1.5', 'two']) expect(parsePage(value)).toBe(1);
  });
});

describe('withChanges', () => {
  const current = new URLSearchParams('q=kopi&status=active&page=3');

  it('sets and removes filters, going back to the first page', () => {
    expect(withChanges(current, { status: null, q: 'teh' }).toString()).toBe('q=teh');
    expect(withChanges(current, { q: '' }).toString()).toBe('status=active');
  });

  it('keeps the filters when only the page changes, leaving page 1 out of the URL', () => {
    expect(withChanges(current, { page: '4' }).toString()).toBe('q=kopi&status=active&page=4');
    expect(withChanges(current, { page: '1' }).toString()).toBe('q=kopi&status=active');
  });
});

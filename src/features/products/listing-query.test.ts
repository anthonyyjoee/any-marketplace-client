import { describe, expect, it } from 'vitest';

import { listingSearch, parseListingQuery } from './listing-query';

describe('parseListingQuery', () => {
  it('reads the search, category, sort and page', () => {
    expect(
      parseListingQuery({ q: ' kopi ', category: 'teh', sort: 'price:asc', page: '2' }),
    ).toEqual({ q: 'kopi', category: 'teh', sort: 'price:asc', page: 2 });
  });

  it('falls back to the defaults on missing or invalid values', () => {
    expect(parseListingQuery({})).toEqual({ sort: 'createdAt:desc', page: 1 });
    expect(parseListingQuery({ q: '  ', sort: 'name', page: '-3' })).toEqual({
      sort: 'createdAt:desc',
      page: 1,
    });
    expect(parseListingQuery({ page: 'abc', q: 'x'.repeat(101) })).toEqual({
      sort: 'createdAt:desc',
      page: 1,
    });
  });

  it('takes the first of repeated parameters', () => {
    expect(parseListingQuery({ q: ['teh', 'kopi'] })).toMatchObject({ q: 'teh' });
  });
});

describe('listingSearch', () => {
  it('leaves out the defaults', () => {
    expect(listingSearch({ sort: 'createdAt:desc', page: 1 })).toEqual({});
    expect(listingSearch({ q: 'kopi', sort: 'price:desc', page: 3 })).toEqual({
      q: 'kopi',
      sort: 'price:desc',
      page: '3',
    });
  });
});

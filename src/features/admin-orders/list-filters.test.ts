import { describe, expect, it } from 'vitest';

import { toOrderListQuery } from './list-filters';

const empty = {
  page: 1,
  sort: undefined,
  q: '',
  status: '',
  type: '',
  from: '',
  to: '',
  customerId: '',
};

describe('toOrderListQuery', () => {
  it('asks for the newest orders first without filters', () => {
    expect(toOrderListQuery(empty)).toEqual({ page: 1, pageSize: 20, sort: 'createdAt:desc' });
  });

  it('sends the filters the API takes', () => {
    expect(
      toOrderListQuery({
        ...empty,
        page: 3,
        sort: 'total:desc',
        q: '  INV-2026 ',
        status: 'paid',
        type: 'digital',
        from: '2026-12-01',
        to: '2026-12-10',
        customerId: '7c9e6679-7425-40de-944b-e07fc1f90ae7',
      }),
    ).toEqual({
      page: 3,
      pageSize: 20,
      sort: 'total:desc',
      q: 'INV-2026',
      status: 'paid',
      type: 'digital',
      from: '2026-12-01',
      to: '2026-12-10',
      customerId: '7c9e6679-7425-40de-944b-e07fc1f90ae7',
    });
  });

  it('leaves out values the API would refuse', () => {
    expect(
      toOrderListQuery({
        ...empty,
        status: 'lost',
        type: 'boxes',
        from: '10-12-2026',
        to: 'tomorrow',
        customerId: '42',
      }),
    ).toEqual({ page: 1, pageSize: 20, sort: 'createdAt:desc' });
  });
});

import { describe, expect, it } from 'vitest';

import { toAuditQuery } from './audit-filters';

describe('toAuditQuery', () => {
  it('sends the filters the API knows', () => {
    expect(
      toAuditQuery({
        page: 2,
        entity: 'order',
        action: 'refund.create',
        from: '2026-12-01',
        to: '2026-12-09',
      }),
    ).toEqual({
      page: 2,
      pageSize: 20,
      entity: 'order',
      action: 'refund.create',
      from: '2026-12-01',
      to: '2026-12-09',
    });
  });

  it('leaves out values the API would refuse', () => {
    expect(
      toAuditQuery({ page: 1, entity: 'user', action: 'drop', from: '1 Dec', to: '' }),
    ).toEqual({ page: 1, pageSize: 20 });
  });
});

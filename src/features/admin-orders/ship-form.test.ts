import { describe, expect, it } from 'vitest';

import { shipFormSchema, toShipBody } from './ship-form';

const parse = (values: { trackingNo: string; courier?: string; service?: string }) =>
  shipFormSchema.safeParse({ courier: '', service: '', ...values });

describe('shipFormSchema', () => {
  it('takes a tracking number of letters, digits and dashes', () => {
    expect(parse({ trackingNo: ' JNE-0123 ' }).data?.trackingNo).toBe('JNE-0123');
    expect(parse({ trackingNo: '' }).error?.issues[0]?.message).toBe('required');
    expect(parse({ trackingNo: 'JNE 0123' }).error?.issues[0]?.message).toBe('trackingNoFormat');
    expect(parse({ trackingNo: 'A'.repeat(51) }).error?.issues[0]?.message).toBe('tooLong');
  });
});

describe('toShipBody', () => {
  it('sends only the tracking number when the parcel went as chosen', () => {
    expect(toShipBody({ trackingNo: 'JNE1', courier: '', service: 'YES' })).toEqual({
      trackingNo: 'JNE1',
    });
  });

  it('sends the courier and service the parcel went with instead', () => {
    expect(toShipBody({ trackingNo: 'SC1', courier: 'sicepat', service: 'BEST' })).toEqual({
      trackingNo: 'SC1',
      courier: 'sicepat',
      service: 'BEST',
    });
    expect(toShipBody({ trackingNo: 'SC1', courier: 'sicepat', service: '' })).toEqual({
      trackingNo: 'SC1',
      courier: 'sicepat',
    });
  });
});

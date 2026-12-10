import { describe, expect, it } from 'vitest';

import { refundFormSchema, toRefundBody, toRefundFormValues } from './refund-form';

describe('refundFormSchema', () => {
  const schema = refundFormSchema(170_000);

  it('takes up to what is left to refund, typed the Indonesian way', () => {
    const parsed = schema.parse({
      ...toRefundFormValues(170_000),
      amount: '50.000',
      reason: ' Rusak ',
    });
    expect(parsed).toMatchObject({ amount: 50_000, reason: 'Rusak' });
  });

  it('refuses more than is left, nothing, and no reason', () => {
    const issues = (amount: string, reason = 'x') =>
      schema.safeParse({ ...toRefundFormValues(170_000), amount, reason }).error?.issues[0]
        ?.message;
    expect(issues('170.001')).toBe('tooLarge');
    expect(issues('0')).toBe('positive');
    expect(issues('170000', '')).toBe('required');
  });
});

describe('toRefundBody', () => {
  it('sends a transfer reference only with a bank transfer', () => {
    expect(
      toRefundBody({ method: 'provider', amount: 1, reason: 'x', transferRef: 'BCA 1' }),
    ).toEqual({ method: 'provider', amount: 1, reason: 'x' });
    expect(
      toRefundBody({
        method: 'manual_bank_transfer',
        amount: 1,
        reason: 'x',
        transferRef: 'BCA 1',
      }),
    ).toEqual({ method: 'manual_bank_transfer', amount: 1, reason: 'x', transferRef: 'BCA 1' });
  });
});

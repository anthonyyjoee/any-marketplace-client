import { describe, expect, it } from 'vitest';

import { optionalWholeNumber, wholeNumber } from './number-field';

const firstMessage = (result: { error?: { issues: { message: string }[] } }) =>
  result.error?.issues[0]?.message;

describe('wholeNumber', () => {
  it('reads rupiah typed with thousands separators', () => {
    expect(wholeNumber(1_000_000).parse('150.000')).toBe(150_000);
    expect(wholeNumber(1_000_000).parse(' 150 000 ')).toBe(150_000);
  });

  it('names what is wrong', () => {
    const field = wholeNumber(1000);

    expect(firstMessage(field.safeParse(''))).toBe('required');
    expect(firstMessage(field.safeParse('12,5'))).toBe('wholeNumber');
    expect(firstMessage(field.safeParse('-3'))).toBe('wholeNumber');
    expect(firstMessage(field.safeParse('1001'))).toBe('tooLarge');
  });
});

describe('optionalWholeNumber', () => {
  it('reads empty as null and checks anything else', () => {
    const field = optionalWholeNumber(1000);

    expect(field.parse('  ')).toBeNull();
    expect(field.parse('0')).toBe(0);
    expect(firstMessage(field.safeParse('abc'))).toBe('wholeNumber');
  });
});

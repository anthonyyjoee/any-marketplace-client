import { describe, expect, it } from 'vitest';

import { contactSchema } from './schemas';

const contact = { email: 'budi@example.com', name: 'Budi', phone: '0812-3456-7890' };

describe('contactSchema', () => {
  it('accepts an email, a name and an Indonesian phone number', () => {
    expect(contactSchema.safeParse(contact).success).toBe(true);
  });

  it('names what is wrong with each field', () => {
    const result = contactSchema.safeParse({ email: 'budi', name: ' ', phone: '12' });

    expect(result.error?.issues.map(({ path, message }) => [path.join('.'), message])).toEqual([
      ['email', 'email'],
      ['name', 'required'],
      ['phone', 'phone'],
    ]);
  });
});

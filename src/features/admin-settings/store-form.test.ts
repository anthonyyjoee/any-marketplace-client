import { describe, expect, it } from 'vitest';

import { storeFormSchema, toStoreBody, toStoreFormValues } from './store-form';

const saved = {
  profile: {
    name: 'Toko Kopi',
    email: 'halo@toko.example',
    whatsapp: '+6281234567890',
    address: 'Bandung',
  },
  social: { instagram: null, tiktok: null, facebook: null, youtube: null },
  emailSender: { name: 'Toko Kopi', replyTo: null },
  senderAddress: 'orders@toko.example',
};

const issue = (values: ReturnType<typeof toStoreFormValues>) =>
  storeFormSchema.safeParse(values).error?.issues[0];

describe('store form', () => {
  it('shows the WhatsApp number the Indonesian way and sends it back as E.164', () => {
    const values = toStoreFormValues(saved);
    expect(values.profile.whatsapp).toBe('0812-3456-7890');
    expect(values.emailSender.replyTo).toBe('');
    expect(toStoreBody(storeFormSchema.parse(values))).toEqual({
      profile: { ...saved.profile },
      emailSender: { name: 'Toko Kopi', replyTo: null },
    });
  });

  it('refuses a sender name that would break the From header, and bad emails', () => {
    const values = toStoreFormValues(saved);
    expect(issue({ ...values, emailSender: { name: 'Toko <x@y.z>', replyTo: '' } })?.message).toBe(
      'senderNameFormat',
    );
    expect(issue({ ...values, emailSender: { name: 'Toko', replyTo: 'cs@' } })?.message).toBe(
      'email',
    );
    expect(issue({ ...values, profile: { ...values.profile, email: 'halo' } })?.message).toBe(
      'email',
    );
    expect(issue({ ...values, profile: { ...values.profile, whatsapp: '12' } })?.message).toBe(
      'phone',
    );
  });
});

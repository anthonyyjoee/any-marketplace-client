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
      social: saved.social,
      emailSender: { name: 'Toko Kopi', replyTo: null },
    });
  });

  it('shows missing social links as empty fields and sends empty fields as null', () => {
    const values = toStoreFormValues({
      ...saved,
      social: { ...saved.social, instagram: 'https://www.instagram.com/tokokopi' },
    });
    expect(values.social).toEqual({
      instagram: 'https://www.instagram.com/tokokopi',
      tiktok: '',
      facebook: '',
      youtube: '',
    });
    expect(toStoreBody(storeFormSchema.parse(values)).social).toEqual({
      instagram: 'https://www.instagram.com/tokokopi',
      tiktok: null,
      facebook: null,
      youtube: null,
    });
  });

  it('takes only full https links to social profiles', () => {
    const values = toStoreFormValues(saved);
    const withLink = (link: string) => ({ ...values, social: { ...values.social, tiktok: link } });

    expect(issue(withLink('instagram.com/toko'))?.message).toBe('socialLinkFormat');
    expect(issue(withLink('http://www.tiktok.com/@toko'))?.message).toBe('socialLinkFormat');
    expect(issue(withLink('javascript:alert(1)'))?.message).toBe('socialLinkFormat');
    expect(issue(withLink('https://www.tiktok.com/@toko'))).toBeUndefined();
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

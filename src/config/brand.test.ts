import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { brand } from './brand';

describe('brand', () => {
  it('points every asset at a file that exists in public/', () => {
    const missing = Object.values(brand.assets).filter(
      (path) => !existsSync(join(process.cwd(), 'public', path)),
    );

    expect(missing).toEqual([]);
  });

  it('has a title template with a %s placeholder', () => {
    expect(brand.seo.titleTemplate).toContain('%s');
  });

  it('has a WhatsApp number in E.164 format', () => {
    expect(brand.contact.whatsapp).toMatch(/^\+62\d{8,13}$/);
  });

  it('uses full https URLs for social links', () => {
    const links = Object.values(brand.social).filter((link) => link !== null);

    for (const link of links) expect(link).toMatch(/^https:\/\//);
  });
});

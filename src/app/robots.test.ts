import { afterEach, describe, expect, it, vi } from 'vitest';

const env = vi.hoisted((): { APP_ENV: string; NEXT_PUBLIC_SITE_URL: string } => ({
  APP_ENV: 'production',
  NEXT_PUBLIC_SITE_URL: 'https://store.example.com',
}));
vi.mock('@/env', () => ({ env }));

const { default: robots } = await import('./robots');

describe('robots', () => {
  afterEach(() => {
    env.APP_ENV = 'production';
  });

  it('lets crawlers into the store in production and points them at the sitemap', () => {
    expect(robots()).toEqual({
      rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/auth/', '/dev'] },
      sitemap: 'https://store.example.com/sitemap.xml',
    });
  });

  it('turns every crawler away on staging', () => {
    env.APP_ENV = 'staging';
    expect(robots()).toEqual({ rules: { userAgent: '*', disallow: '/' } });
  });
});

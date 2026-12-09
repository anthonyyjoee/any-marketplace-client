import { describe, expect, it } from 'vitest';

import { parseEnv } from './env';

describe('parseEnv', () => {
  it('uses local defaults when running in development', () => {
    const env = parseEnv({});

    expect(env).toEqual({
      APP_ENV: 'development',
      NEXT_PUBLIC_SITE_URL: 'http://localhost:3000',
      NEXT_PUBLIC_API_URL: 'http://localhost:4000',
      NEXT_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:54321',
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: expect.stringMatching(/^sb_publishable_/) as string,
      NEXT_PUBLIC_AUTH_GOOGLE: false,
    });
  });

  it('requires every URL when the app is deployed', () => {
    expect(() => parseEnv({ APP_ENV: 'production' })).toThrow(
      /NEXT_PUBLIC_SITE_URL: required on production[\s\S]*NEXT_PUBLIC_API_URL/,
    );
  });

  it('accepts explicit values on staging', () => {
    const env = parseEnv({
      APP_ENV: 'staging',
      NEXT_PUBLIC_SITE_URL: 'https://staging.example.com',
      NEXT_PUBLIC_API_URL: 'https://api.staging.example.com',
      NEXT_PUBLIC_SUPABASE_URL: 'https://staging-project.supabase.co',
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_staging',
    });

    expect(env.NEXT_PUBLIC_SITE_URL).toBe('https://staging.example.com');
  });

  it('rejects an unknown APP_ENV and invalid URLs together', () => {
    expect(() => parseEnv({ APP_ENV: 'prod', NEXT_PUBLIC_API_URL: 'nope' })).toThrow(
      /APP_ENV[\s\S]*NEXT_PUBLIC_API_URL/,
    );
  });

  it('keeps the analytics token optional', () => {
    expect(parseEnv({}).NEXT_PUBLIC_CF_ANALYTICS_TOKEN).toBeUndefined();
    expect(
      parseEnv({ NEXT_PUBLIC_CF_ANALYTICS_TOKEN: 'abc123' }).NEXT_PUBLIC_CF_ANALYTICS_TOKEN,
    ).toBe('abc123');
  });
});

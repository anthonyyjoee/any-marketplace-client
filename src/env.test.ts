import { describe, expect, it } from 'vitest';

import { parseEnv } from './env';

describe('parseEnv', () => {
  it('uses local defaults when running in development', () => {
    const env = parseEnv({});

    expect(env).toEqual({
      APP_ENV: 'development',
      NEXT_PUBLIC_SITE_URL: 'http://localhost:3000',
      NEXT_PUBLIC_API_URL: 'http://localhost:4000/api/v1',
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
      NEXT_PUBLIC_API_URL: 'https://api.staging.example.com/api/v1',
    });

    expect(env.NEXT_PUBLIC_SITE_URL).toBe('https://staging.example.com');
  });

  it('rejects an unknown APP_ENV and invalid URLs together', () => {
    expect(() => parseEnv({ APP_ENV: 'prod', NEXT_PUBLIC_API_URL: 'nope' })).toThrow(
      /APP_ENV[\s\S]*NEXT_PUBLIC_API_URL/,
    );
  });
});

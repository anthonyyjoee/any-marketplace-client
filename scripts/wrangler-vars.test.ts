// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { toEnvLines } from './wrangler-vars';

describe('toEnvLines', () => {
  it('prints string vars as KEY=value lines and skips other values', () => {
    const vars = {
      APP_ENV: 'staging',
      NEXT_PUBLIC_SITE_URL: 'https://staging.example.com',
      FLAGS: { a: 1 },
    };

    expect(toEnvLines(vars)).toBe(
      'APP_ENV=staging\nNEXT_PUBLIC_SITE_URL=https://staging.example.com',
    );
  });
});

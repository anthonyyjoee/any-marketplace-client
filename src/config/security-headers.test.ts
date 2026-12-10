import { describe, expect, it } from 'vitest';

import { contentSecurityPolicy, securityHeaders } from './security-headers';

const production = {
  apiUrl: 'https://api.example.com/',
  supabaseUrl: 'https://abc.supabase.co',
  development: false,
};

function directives(policy: string): Map<string, string[]> {
  return new Map(
    policy.split('; ').map((directive) => {
      const [name = '', ...values] = directive.split(' ');
      return [name, values];
    }),
  );
}

describe('contentSecurityPolicy', () => {
  it('lets pages call the API and Supabase, and nothing frame them', () => {
    const policy = directives(contentSecurityPolicy(production));

    expect(policy.get('connect-src')).toEqual([
      "'self'",
      'https://api.example.com',
      'https://abc.supabase.co',
      'https://cloudflareinsights.com',
    ]);
    expect(policy.get('script-src')).toEqual([
      "'self'",
      "'unsafe-inline'",
      'https://static.cloudflareinsights.com',
    ]);
    expect(policy.get('frame-ancestors')).toEqual(["'none'"]);
    expect(policy.get('object-src')).toEqual(["'none'"]);
    expect(policy.has('upgrade-insecure-requests')).toBe(true);
  });

  it('lets pages report errors to Sentry only when it is on', () => {
    const policy = directives(
      contentSecurityPolicy({
        ...production,
        sentryDsn: 'https://public-key@o123.ingest.sentry.io/456',
      }),
    );

    expect(policy.get('connect-src')).toContain('https://o123.ingest.sentry.io');
  });

  it('allows what next dev needs only in development', () => {
    const policy = directives(
      contentSecurityPolicy({
        apiUrl: 'http://localhost:4000',
        supabaseUrl: 'http://127.0.0.1:54321',
        development: true,
      }),
    );

    expect(policy.get('script-src')).toContain("'unsafe-eval'");
    expect(policy.get('connect-src')).toContain('ws:');
    expect(policy.get('img-src')).toContain('http:');
    expect(policy.has('upgrade-insecure-requests')).toBe(false);
  });
});

describe('securityHeaders', () => {
  it('sends the policy with transport, framing, sniffing and referrer rules', () => {
    const headers = new Map(securityHeaders(production).map(({ key, value }) => [key, value]));

    expect(headers.get('Content-Security-Policy')).toBe(contentSecurityPolicy(production));
    expect(headers.get('Strict-Transport-Security')).toContain('max-age=');
    expect(headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(headers.get('X-Frame-Options')).toBe('DENY');
    expect(headers.get('Referrer-Policy')).toBe('strict-origin-when-cross-origin');
    expect(headers.get('Permissions-Policy')).toContain('camera=()');
  });
});

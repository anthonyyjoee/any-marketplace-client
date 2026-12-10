export type SecurityHeaderOptions = {
  /** The REST API's origin; the browser calls it for the cart, checkout and admin. */
  apiUrl: string;
  /** Supabase, for sign-in. */
  supabaseUrl: string;
  /** Where browser errors are reported, when Sentry is on. */
  sentryDsn?: string;
  /** `next dev` needs eval and a websocket for hot reload. */
  development: boolean;
};

export type Header = { key: string; value: string };

const ANALYTICS_SCRIPT = 'https://static.cloudflareinsights.com';
const ANALYTICS_BEACON = 'https://cloudflareinsights.com';

function origin(url: string): string {
  return new URL(url).origin;
}

/**
 * What pages may load and send. Scripts are this site's own plus the analytics beacon; Next's
 * inline bootstrap scripts need 'unsafe-inline', since nonces would stop pages being static.
 * Product images come from the storage bucket the API names, so any https image is allowed.
 */
export function contentSecurityPolicy(options: SecurityHeaderOptions): string {
  const { development } = options;
  const directives: Record<string, string[]> = {
    'default-src': ["'self'"],
    'script-src': [
      "'self'",
      "'unsafe-inline'",
      ANALYTICS_SCRIPT,
      ...(development ? ["'unsafe-eval'"] : []),
    ],
    'style-src': ["'self'", "'unsafe-inline'"],
    'img-src': ["'self'", 'data:', 'blob:', 'https:', ...(development ? ['http:'] : [])],
    'font-src': ["'self'", 'data:'],
    'connect-src': [
      "'self'",
      origin(options.apiUrl),
      origin(options.supabaseUrl),
      ANALYTICS_BEACON,
      ...(options.sentryDsn ? [origin(options.sentryDsn)] : []),
      ...(development ? ['ws:'] : []),
    ],
    'frame-src': ["'none'"],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'none'"],
  };
  const policy = Object.entries(directives).map(([name, values]) => `${name} ${values.join(' ')}`);
  if (!development) policy.push('upgrade-insecure-requests');
  return policy.join('; ');
}

/** Headers sent with every page. */
export function securityHeaders(options: SecurityHeaderOptions): Header[] {
  return [
    { key: 'Content-Security-Policy', value: contentSecurityPolicy(options) },
    { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'X-Frame-Options', value: 'DENY' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    {
      key: 'Permissions-Policy',
      value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    },
    { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  ];
}

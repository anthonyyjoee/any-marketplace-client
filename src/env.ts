import { z } from 'zod';

const APP_ENVS = ['development', 'staging', 'production'] as const;

const LOCAL_DEFAULTS = {
  NEXT_PUBLIC_SITE_URL: 'http://localhost:3000',
  NEXT_PUBLIC_API_URL: 'http://localhost:4000',
  // The Supabase CLI's local stack (`npm run db:start` in the server repo); its key is public.
  NEXT_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:54321',
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH',
};

const envSchema = z.object({
  /** Which deployment this is; staging and production must set every variable explicitly. */
  APP_ENV: z.enum(APP_ENVS).default('development'),
  /** Public origin of this site, for canonical URLs and Open Graph. */
  NEXT_PUBLIC_SITE_URL: z.url().optional(),
  /** Origin of the REST API; the paths in src/types/api.ts already start with /api/v1. */
  NEXT_PUBLIC_API_URL: z.url().optional(),
  /** Supabase project URL, for sign-in only (the client never reads tables). */
  NEXT_PUBLIC_SUPABASE_URL: z.url().optional(),
  /** Supabase publishable key; public by design. */
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1).optional(),
  /** Shows "Continue with Google" once the Google provider is set up in Supabase. */
  NEXT_PUBLIC_AUTH_GOOGLE: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
  /** Cloudflare Web Analytics site token; the beacon loads only when it is set (production). */
  NEXT_PUBLIC_CF_ANALYTICS_TOKEN: z.string().min(1).optional(),
  /** Sentry project DSN for browser errors; unset loads no Sentry code at all. */
  NEXT_PUBLIC_SENTRY_DSN: z.url({ protocol: /^https$/ }).optional(),
  /** Which deployment browser errors come from, e.g. `staging`. */
  NEXT_PUBLIC_SENTRY_ENVIRONMENT: z.string().min(1).max(64).optional(),
});

export type Env = {
  APP_ENV: (typeof APP_ENVS)[number];
  NEXT_PUBLIC_SITE_URL: string;
  NEXT_PUBLIC_API_URL: string;
  NEXT_PUBLIC_SUPABASE_URL: string;
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: string;
  NEXT_PUBLIC_AUTH_GOOGLE: boolean;
  NEXT_PUBLIC_CF_ANALYTICS_TOKEN?: string;
  NEXT_PUBLIC_SENTRY_DSN?: string;
  NEXT_PUBLIC_SENTRY_ENVIRONMENT?: string;
};

/** Validates the environment; throws one error listing every missing or invalid variable. */
export function parseEnv(source: Record<string, string | undefined>): Env {
  const result = envSchema.safeParse(source);
  const problems = result.success
    ? []
    : result.error.issues.map((issue) => `  ${issue.path.join('.')}: ${issue.message}`);

  if (result.success && result.data.APP_ENV !== 'development') {
    for (const key of Object.keys(LOCAL_DEFAULTS) as (keyof typeof LOCAL_DEFAULTS)[]) {
      if (!result.data[key]) problems.push(`  ${key}: required on ${result.data.APP_ENV}`);
    }
  }
  if (!result.success || problems.length > 0) {
    throw new Error(`Invalid environment variables:\n${problems.join('\n')}`);
  }
  return { ...LOCAL_DEFAULTS, ...stripUndefined(result.data) } as Env;
}

function stripUndefined<T extends object>(value: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(value).filter(([, item]) => item !== undefined),
  ) as Partial<T>;
}

// NEXT_PUBLIC_* must be read by their literal names so Next.js can inline them for the browser.
export const env = parseEnv({
  APP_ENV: process.env.APP_ENV,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  NEXT_PUBLIC_AUTH_GOOGLE: process.env.NEXT_PUBLIC_AUTH_GOOGLE,
  NEXT_PUBLIC_CF_ANALYTICS_TOKEN: process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN,
  NEXT_PUBLIC_SENTRY_DSN: process.env.NEXT_PUBLIC_SENTRY_DSN,
  NEXT_PUBLIC_SENTRY_ENVIRONMENT: process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT,
});

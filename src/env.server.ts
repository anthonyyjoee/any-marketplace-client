import 'server-only';

/** Secrets the server reads; they never reach the browser (see .dev.vars.example). */
type SecretName = 'REVALIDATE_SECRET';

/**
 * A server-only secret. Read per request, not at module load, because the Worker receives secrets
 * at runtime (`wrangler secret put`, or `.dev.vars` locally); empty counts as unset.
 */
export function readSecret(name: SecretName): string | undefined {
  return process.env[name] || undefined;
}

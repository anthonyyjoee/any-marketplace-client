/**
 * Prints an environment's `vars` from wrangler.jsonc as KEY=value lines, so CI builds with the
 * same NEXT_PUBLIC_* values the Worker gets at runtime (wrangler.jsonc stays the only source).
 * Usage: node scripts/wrangler-vars.ts staging >> "$GITHUB_ENV"
 */
import { unstable_readConfig } from 'wrangler';

export function toEnvLines(vars: Record<string, unknown>): string {
  return Object.entries(vars)
    .filter((entry): entry is [string, string] => typeof entry[1] === 'string')
    .map(([key, value]) => `${key}=${value}`)
    .join('\n');
}

if (import.meta.main) {
  const environment = process.argv[2];
  if (!environment) {
    console.error('Usage: node scripts/wrangler-vars.ts <staging|production>');
    process.exit(1);
  }
  const config = unstable_readConfig({ env: environment }, { hideWarnings: true });
  console.log(toEnvLines(config.vars));
}

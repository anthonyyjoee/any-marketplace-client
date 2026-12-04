/**
 * size:check: fails when the compressed Worker exceeds Cloudflare's free-plan limit.
 * Run after `opennextjs-cloudflare build`.
 */
import { execFileSync } from 'node:child_process';

/** Cloudflare Workers free plan: 3 MiB after compression. */
const LIMIT_KIB = 3 * 1024;

export function parseGzipKib(wranglerOutput: string): number | undefined {
  const match = /gzip:\s*([\d.]+)\s*KiB/.exec(wranglerOutput);
  return match?.[1] === undefined ? undefined : Number(match[1]);
}

if (import.meta.main) {
  const output = execFileSync(
    'npx',
    ['wrangler', 'deploy', '--dry-run', '--outdir', '.wrangler/dry-run'],
    { encoding: 'utf8' },
  );
  const sizeKib = parseGzipKib(output);
  if (sizeKib === undefined) {
    console.error('size:check could not read the bundle size from wrangler:\n' + output);
    process.exit(1);
  }
  const summary = `Worker size: ${sizeKib.toFixed(0)} KiB gzipped (limit ${LIMIT_KIB} KiB)`;
  if (sizeKib > LIMIT_KIB) {
    console.error(`${summary}. Remove or lazy-load a large dependency.`);
    process.exit(1);
  }
  console.log(summary);
}

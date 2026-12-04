/**
 * Where to go after signing in: the `next` parameter when it is a path on this site, otherwise the
 * fallback. Anything else (`//evil.example`, `https://…`, `/\evil`) could send users off-site.
 */
export function safeNextPath(next: string | null | undefined, fallback: string): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) {
    return fallback;
  }
  return next;
}

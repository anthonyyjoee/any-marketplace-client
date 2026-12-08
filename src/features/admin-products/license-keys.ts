import { LICENSE_KEY_MAX_LENGTH, MAX_KEYS_PER_IMPORT } from './admin-products.constants';

export type KeyListProblem = 'none' | 'tooMany' | 'tooLong';

/** The keys pasted into the import box: one per line, blank lines ignored. */
export function parseKeys(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

/** What stops a list of keys from being imported at once; null when it can be. */
export function keyListProblem(keys: readonly string[]): KeyListProblem | null {
  if (keys.length === 0) return 'none';
  if (keys.length > MAX_KEYS_PER_IMPORT) return 'tooMany';
  return keys.some((key) => key.length > LICENSE_KEY_MAX_LENGTH) ? 'tooLong' : null;
}

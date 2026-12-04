/**
 * theme:check: fails when styling bypasses the design tokens, so the site stays re-brandable
 * by editing src/theme/ and src/config/brand.ts only (see docs/theming.md).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

export type Violation = { file: string; line: number; match: string; reason: string };

/** The only places allowed to hold raw design values. */
const EXEMPT_PATHS = ['src/theme/', 'src/config/brand.ts'];
const SCANNED_EXTENSIONS = ['.ts', '.tsx', '.css'];

const PALETTE =
  'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|black|white';
const COLOR_UTILITIES =
  'bg|text|border|border-[trblxy]|ring|ring-offset|outline|fill|stroke|from|via|to|divide|decoration|placeholder|caret|accent|shadow';

const RULES: { pattern: RegExp; reason: string }[] = [
  {
    pattern: new RegExp(
      `\\b(?:${COLOR_UTILITIES})-(?:${PALETTE})(?:-\\d{2,3})?(?:\\/\\d+)?\\b`,
      'g',
    ),
    reason: 'Tailwind palette colour; use a theme token class such as bg-primary',
  },
  {
    // An arbitrary value like p-[13px] or text-[#333]. Arbitrary variants (data-[state=open]:) end in ":" and are fine.
    pattern: /\b[a-z][\w-]*-\[[^\]\s]+\](?!:|[\w-]*\])/g,
    reason: 'arbitrary value; add a token to src/theme/theme.css instead',
  },
  {
    pattern: /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b(?![\w-])/g,
    reason: 'hex colour; colours live in src/theme/theme.css',
  },
  {
    pattern: /\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\(/g,
    reason: 'colour function; colours live in src/theme/theme.css',
  },
];

export function findViolations(file: string, text: string): Violation[] {
  const violations: Violation[] = [];
  text.split('\n').forEach((content, index) => {
    for (const { pattern, reason } of RULES) {
      for (const match of content.matchAll(pattern)) {
        violations.push({ file, line: index + 1, match: match[0], reason });
      }
    }
  });
  return violations;
}

function listFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name));
}

export function checkProject(root: string): Violation[] {
  return listFiles(join(root, 'src'))
    .map((path) => relative(root, path))
    .filter((file) => SCANNED_EXTENSIONS.some((extension) => file.endsWith(extension)))
    .filter((file) => !/\.test\.tsx?$/.test(file))
    .filter((file) => !EXEMPT_PATHS.some((exempt) => file.startsWith(exempt)))
    .flatMap((file) => findViolations(file, readFileSync(join(root, file), 'utf8')));
}

if (import.meta.main) {
  const violations = checkProject(process.cwd());
  for (const { file, line, match, reason } of violations) {
    console.error(`${file}:${line}  ${match}  ${reason}`);
  }
  if (violations.length > 0) {
    console.error(`\ntheme:check found ${violations.length} problem(s). See docs/theming.md.`);
    process.exit(1);
  }
  console.log('theme:check passed');
}

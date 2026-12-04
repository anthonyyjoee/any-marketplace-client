/**
 * i18n:check: fails when messages/id.json and messages/en.json don't have the same keys, or a
 * message uses different {placeholders} in the two languages.
 */
import { readFileSync } from 'node:fs';

type Messages = { [key: string]: string | Messages };

const LOCALES = ['id', 'en'] as const;

export function flatten(messages: Messages, prefix = ''): Map<string, string> {
  const entries = new Map<string, string>();
  for (const [key, value] of Object.entries(messages)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') entries.set(path, value);
    else for (const [nested, text] of flatten(value, path)) entries.set(nested, text);
  }
  return entries;
}

function placeholders(text: string): string {
  return [...text.matchAll(/\{(\w+)/g)]
    .map((match) => match[1])
    .sort()
    .join(',');
}

export function compareMessages(reference: Messages, other: Messages, otherName: string): string[] {
  const expected = flatten(reference);
  const actual = flatten(other);
  const problems: string[] = [];
  for (const [key, text] of expected) {
    const translated = actual.get(key);
    if (translated === undefined) problems.push(`${otherName}: missing "${key}"`);
    else if (placeholders(text) !== placeholders(translated)) {
      problems.push(`${otherName}: "${key}" has different placeholders`);
    }
  }
  for (const key of actual.keys()) {
    if (!expected.has(key)) problems.push(`${otherName}: extra "${key}" (not in id.json)`);
  }
  return problems;
}

if (import.meta.main) {
  const [reference, ...others] = LOCALES.map(
    (locale) => JSON.parse(readFileSync(`messages/${locale}.json`, 'utf8')) as Messages,
  );
  const problems = others.flatMap((messages, index) =>
    compareMessages(reference ?? {}, messages, `${LOCALES[index + 1]}.json`),
  );
  for (const problem of problems) console.error(problem);
  if (problems.length > 0) process.exit(1);
  console.log('i18n:check passed');
}

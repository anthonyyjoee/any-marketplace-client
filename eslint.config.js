import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import prettier from 'eslint-config-prettier';
import i18next from 'eslint-plugin-i18next';
import { importX } from 'eslint-plugin-import-x';
import { configs as tsConfigs } from 'typescript-eslint';

/** Files Next.js (and next-intl) require to have a default export. */
const FRAMEWORK_DEFAULT_EXPORTS = [
  'src/app/**/{page,layout,template,default,loading,error,global-error,not-found}.tsx',
  'src/app/**/{route,sitemap,robots,manifest}.ts',
  'src/app/**/{icon,apple-icon,opengraph-image,twitter-image}.tsx',
  'src/i18n/request.ts',
  'src/proxy.ts',
  'src/lib/image-loader.ts',
  '*.config.{js,ts}',
];

export default defineConfig(
  globalIgnores([
    '.next/',
    '.open-next/',
    '.wrangler/',
    'coverage/',
    'next-env.d.ts',
    'cloudflare-env.d.ts',
  ]),
  nextVitals,
  nextTs,
  tsConfigs.recommendedTypeChecked,
  i18next.configs['flat/recommended'],
  {
    plugins: { 'import-x': importX },
    settings: {
      'import-x/resolver': { typescript: true, node: true },
      'import-x/internal-regex': '^@/',
    },
    languageOptions: {
      parserOptions: {
        projectService: { allowDefaultProject: ['*.js'] },
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // eslint-plugin-import (bundled by Next) crashes on ESLint 10 when fixing order; import-x doesn't.
      'import/order': 'off',
      // Named exports only; see FRAMEWORK_DEFAULT_EXPORTS for the exceptions.
      'import-x/no-default-export': 'error',
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { fixStyle: 'separate-type-imports' },
      ],
      'no-restricted-syntax': [
        'error',
        { selector: 'TSEnumDeclaration', message: 'Use a string union or an `as const` object.' },
      ],
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      // The API is called only through the typed clients in src/lib/api/.
      'no-restricted-globals': [
        'error',
        { name: 'fetch', message: 'Call the API through src/lib/api/ (serverApi or browserApi).' },
      ],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/features/*/*'],
              message: 'Import another feature through its public entry: @/features/<name>.',
            },
          ],
        },
      ],
      // Styling goes through Tailwind token classes (see docs/theming.md), never inline styles.
      'react/forbid-dom-props': ['error', { forbid: ['style'] }],
      // Only src/env.ts reads process.env, so every variable is validated in one place.
      'no-restricted-properties': [
        'error',
        { object: 'process', property: 'env', message: 'Import `env` from @/env instead.' },
      ],
      'max-lines': ['error', { max: 300, skipBlankLines: true, skipComments: true }],
      'i18next/no-literal-string': 'error',
      'import-x/order': [
        'error',
        {
          groups: ['builtin', 'external', 'internal', ['parent', 'sibling', 'index']],
          'newlines-between': 'always',
          alphabetize: { order: 'asc', caseInsensitive: true },
        },
      ],
    },
  },
  {
    files: FRAMEWORK_DEFAULT_EXPORTS,
    rules: { 'import-x/no-default-export': 'off' },
  },
  {
    files: ['**/*.test.{ts,tsx}'],
    rules: { '@next/next/no-html-link-for-pages': 'off' },
  },
  {
    files: ['src/env.ts', '*.config.{js,ts}'],
    rules: { 'no-restricted-properties': 'off' },
  },
  {
    files: ['src/lib/api/**'],
    rules: { 'no-restricted-globals': 'off' },
  },
  {
    // Tests, tooling scripts and developer pages aren't user-facing text.
    files: ['**/*.test.{ts,tsx}', 'scripts/**', 'src/app/dev/**'],
    rules: { 'i18next/no-literal-string': 'off' },
  },
  {
    files: ['*.js'],
    extends: [tsConfigs.disableTypeChecked],
  },
  prettier,
);

import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import prettier from 'eslint-config-prettier';
import { importX } from 'eslint-plugin-import-x';
import { configs as tsConfigs } from 'typescript-eslint';

export default defineConfig(
  globalIgnores(['.next/', '.open-next/', '.wrangler/', 'coverage/', 'next-env.d.ts']),
  nextVitals,
  nextTs,
  tsConfigs.recommendedTypeChecked,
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
    files: ['*.js'],
    extends: [tsConfigs.disableTypeChecked],
  },
  prettier,
);

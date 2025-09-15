// ==========================
import tsParser from '@typescript-eslint/parser';
import prettierConfig from 'eslint-config-prettier';
import importPlugin from 'eslint-plugin-import';
import prettierPlugin from 'eslint-plugin-prettier';
import reactPlugin from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import reactNativePlugin from 'eslint-plugin-react-native';
import reactRefresh from 'eslint-plugin-react-refresh';
import securityPlugin from 'eslint-plugin-security';
import globals from 'globals';
import path from 'path';
// ESLint config for monorepo (React, NestJS, React Native)
// ==========================
import tseslint from 'typescript-eslint';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default tseslint.config([
  // ────────────────
  // 1. Global ignores
  // ────────────────
  {
    ignores: ['**/node_modules/**', '**/dist/**', '**/build/**', '**/.idea/**', '**/generated/**', 'eslint.config.mjs'],
  },

  // ────────────────
  // 2. Base rules (common to all packages)
  // ────────────────
  {
    plugins: {
      prettier: prettierPlugin,
      import: importPlugin,
    },

    extends: [...tseslint.configs.recommended, prettierConfig],

    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 2021,
        sourceType: 'module',
        project: [
          './packages/backend/tsconfig.eslint.json',
          // './packages/frontend/tsconfig.eslint.json',
          // './packages/mobile/tsconfig.eslint.json',
        ],
        tsconfigRootDir: path.resolve(__dirname),
        ecmaFeatures: { jsx: true },
      },
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },

    rules: {
      // TS
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'no-unused-vars': 'off',
      '@typescript-eslint/explicit-module-boundary-types': 'off',

      // Imports
      'import/order': ['warn', { groups: [['builtin', 'external', 'internal']], 'newlines-between': 'always' }],
      'import/no-unresolved': 'error',
      'import/no-extraneous-dependencies': 'error',

      // Prettier
      'prettier/prettier': ['warn', { semi: true, singleQuote: true, trailingComma: 'all', endOfLine: 'auto' }],

      // Other
      'no-console': process.env.NODE_ENV === 'production' ? 'error' : 'warn',
      'no-irregular-whitespace': 'error',
      'no-mixed-spaces-and-tabs': 'error',
    },

    settings: {
      'import/resolver': {
        typescript: {
          alwaysTryTypes: true,
          project: ['tsconfig.eslint.json'],
        },
        node: {
          project: [
            './packages/frontend/package.json',
            './packages/backend/package.json',
            './packages/mobile/package.json',
          ],
        },
      },
    },
  },

  // ────────────────
  // 3. Frontend (React + TS)
  // ────────────────
  {
    files: ['packages/frontend/**/*.{ts,tsx,js,jsx}'],
    plugins: { react: reactPlugin },
    extends: [reactHooks.configs['recommended-latest'], reactRefresh.configs.vite],
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      'react/jsx-no-duplicate-props': 'error',
      'react/jsx-no-useless-fragment': 'warn',
      'react/self-closing-comp': 'warn',
      'react/jsx-curly-brace-presence': ['warn', { props: 'never', children: 'never' }],
    },
    settings: { react: { version: 'detect' } },
  },

  // ────────────────
  // 4. Backend (NestJS + TS)
  // ────────────────
  {
    files: ['packages/backend/**/*.{ts,js}'],
    plugins: { security: securityPlugin },
    rules: {
      ...securityPlugin.configs.recommended.rules,
      '@typescript-eslint/no-var-requires': 'off', // allow to require in NestJS configs
      'security/detect-non-literal-fs-filename': 'off', // too strict for NestJS
      '@typescript-eslint/no-floating-promises': 'off',
      '@typescript-eslint/no-unsafe-argument': 'warn',
    },
  },

  // ────────────────
  // 5. Mobile (React Native + TS)
  // ────────────────
  {
    files: ['packages/mobile/**/*.{ts,tsx,js,jsx}'],
    plugins: { 'react-native': reactNativePlugin },
    rules: {
      ...reactNativePlugin.configs.all.rules,
      'react-native/no-inline-styles': 'warn',
      'react-native/no-unused-styles': 'warn',
      'react-native/split-platform-components': 'error',
    },

    settings: { react: { version: 'detect' } },
  },
]);

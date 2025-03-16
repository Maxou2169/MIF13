// @ts-check

import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    files: ["src/**/*.ts"],
    rules: {
      'eqeqeq': ['error', 'always'],
      'indent': ['error', 'tab'],
      '@typescript-eslint/no-unused-vars': ['warn', { 'argsIgnorePattern': "^_" }],

      // '@typescript-eslint/explicit-function-return-type': 'warn',
      // '@typescript-eslint/no-explicit-any': 'warn',
      // '@typescript-eslint/no-unused-vars': 'warn',
      // '@typescript-eslint/type-annotation-spacing': 'error',
    }
  },
  eslint.configs.recommended,
  tseslint.configs.recommended,
);
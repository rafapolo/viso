import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import jest from 'eslint-plugin-jest';
import prettier from 'eslint-config-prettier';

const appGlobals = {
  d3: 'readonly',
  monaco: 'readonly',
  DuckDBDataProtocol: 'readonly',
  DuckDBBundles: 'readonly'
};

export default tseslint.config(
  { ignores: ['dist/**', 'node_modules/**', 'vendor/**', 'coverage/**', 'playwright-report/**', 'test-results/**', '.parcel-cache/**'] },
  js.configs.recommended,
  prettier,
  {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.browser, ...globals.es2021, ...globals.node, ...globals.jest, ...appGlobals }
    },
    plugins: { jest },
    rules: {
      // Rules added to eslint:recommended in ESLint 9/10: kept off to match the previous behavior
      'preserve-caught-error': 'off',
      'no-useless-assignment': 'off',

      // Best Practices
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'no-debugger': 'error',
      'no-alert': 'error',
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-script-url': 'error',
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', caughtErrors: 'none' }],
      'no-undef': 'error',
      'prefer-const': 'error',
      'no-var': 'error',

      // ES6+
      'arrow-spacing': 'error',
      'prefer-arrow-callback': 'error',
      'prefer-template': 'error',
      'template-curly-spacing': 'error',

      // Code Quality
      eqeqeq: ['error', 'always'],
      'no-duplicate-imports': 'error',
      'no-useless-return': 'error',
      'object-shorthand': 'error',
      'prefer-destructuring': ['error', { array: false, object: true }],

      // Security
      'no-new-object': 'error',
      'no-new-wrappers': 'error',
      'no-array-constructor': 'error',

      // Performance
      'no-extend-native': 'error',
      'no-iterator': 'error',
      'no-proto': 'error',

      // Jest specific rules
      'jest/no-disabled-tests': 'warn',
      'jest/no-focused-tests': 'error',
      'jest/no-identical-title': 'error',
      'jest/prefer-to-have-length': 'warn',
      'jest/valid-expect': 'error'
    }
  },
  {
    files: ['**/*.ts'],
    extends: [tseslint.configs.recommended],
    rules: {
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', caughtErrors: 'none' }],
      // Rules added to the recommended sets in ESLint 9/10 / typescript-eslint 8: kept off to match the previous behavior
      '@typescript-eslint/no-unused-expressions': 'off',
      '@typescript-eslint/no-require-imports': 'off',
      'no-unused-vars': 'off',
      'no-undef': 'off'
    }
  },
  {
    files: ['**/*.d.ts'],
    rules: { '@typescript-eslint/no-unused-vars': 'off' }
  },
  {
    files: ['tests/**/*.js', 'tests/**/*.ts'],
    rules: { 'no-console': 'off' }
  },
  {
    files: ['src/shared/**/*.js', 'src/shared/**/*.ts'],
    rules: { 'no-console': ['error', { allow: ['warn', 'error'] }] }
  },
  {
    files: ['*.config.js', 'vite.config.js', 'playwright.config.js'],
    rules: { 'no-console': 'off' }
  }
);

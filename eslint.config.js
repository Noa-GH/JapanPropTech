// ESLint "flat config" (ESLint 9+). One file at the root lints every workspace.
import js from '@eslint/js';
import globals from 'globals';
import prettier from 'eslint-config-prettier';

export default [
  // Never lint installed packages or build output.
  { ignores: ['**/node_modules/', '**/dist/', '**/coverage/'] },

  // ESLint's recommended rules: they catch bugs, not style.
  js.configs.recommended,

  // Every file is a modern ES module.
  {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
    },
  },

  // The server and shared code run in Node, so Node globals (process, etc.) exist there.
  {
    files: ['apps/server/**/*.js', 'packages/shared/**/*.js', '*.js'],
    languageOptions: { globals: globals.node },
  },

  // The web app runs in the browser, so browser globals (window, document, etc.) exist there.
  {
    files: ['apps/web/**/*.{js,jsx}'],
    languageOptions: { globals: globals.browser },
  },

  // Last: turn off any rule that would fight Prettier over formatting.
  prettier,
];

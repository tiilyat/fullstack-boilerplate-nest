//  @ts-check

import { tanstackConfig } from '@tanstack/eslint-config'
import pluginOxlint from 'eslint-plugin-oxlint'

/** @type {import('eslint').ESLint.Plugin} */
const preferEarlyReturnsPlugin = {
  rules: {
    'no-else': {
      meta: {
        type: 'suggestion',
        messages: {
          elseIf: 'Avoid `else if`. Prefer early returns.',
          else: 'Avoid `else`. Prefer early returns.',
        },
      },
      create(context) {
        return {
          'IfStatement > IfStatement.alternate'(node) {
            context.report({ node, messageId: 'elseIf' })
          },
          'IfStatement > :not(IfStatement).alternate'(node) {
            context.report({ node, messageId: 'else' })
          },
        }
      },
    },
  },
}

export default [
  ...tanstackConfig,
  {
    rules: {
      'import/no-cycle': 'off',
      'import/order': 'off',
      'sort-imports': 'off',
      '@typescript-eslint/array-type': 'off',
      '@typescript-eslint/require-await': 'off',
      'pnpm/json-enforce-catalog': 'off',
    },
  },
  {
    name: 'app/typescript-style',
    files: ['src/**/*.{ts,tsx}'],
    plugins: {
      'prefer-early-returns': preferEarlyReturnsPlugin,
    },
    rules: {
      complexity: ['warn', { max: 10 }],
      'no-nested-ternary': 'error',
      'no-restricted-syntax': [
        'error',
        {
          selector: 'TSEnumDeclaration',
          message: 'Use literal unions or `as const` objects instead of enums.',
        },
        {
          selector: "TSAsExpression > TSAsExpression[typeAnnotation.type='TSUnknownKeyword']",
          message: 'Avoid `as unknown as T`. Use type guards or generics.',
        },
      ],
      'prefer-early-returns/no-else': 'warn',
    },
  },
  ...pluginOxlint.buildFromOxlintConfigFile('.oxlintrc.json'),
  {
    ignores: ['eslint.config.js', 'prettier.config.js'],
  },
]

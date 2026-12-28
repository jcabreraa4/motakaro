import { config } from '@workspace/eslint/base';

export default [
  ...config,
  {
    // Raw Mutations Would Forget the Derived Fields
    files: ['convex/**/*.ts'],
    ignores: ['convex/functions.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [{ regex: '_generated/server$', importNames: ['mutation', 'internalMutation'], message: "Import it from './functions'." }] }]
    }
  },
  {
    ignores: ['convex/_generated/**']
  }
];

import { defineEvalConfig } from 'eve/evals';

import { type PersonOptions, type TestPerson, createPerson } from '@workspace/testing/utils/test-person';
import { removeRecords } from '@workspace/testing/utils/test-records';

export type EvalConfig = ReturnType<typeof createEvalConfig>;

// Writes as a Test Person
export function createEvalConfig(options: PersonOptions) {
  let person: TestPerson;

  return defineEvalConfig({
    maxConcurrency: 3,
    timeoutMs: 120_000,
    async setup() {
      person = await createPerson(options);
      return { person };
    },
    async teardown(context) {
      if (!context) return;
      await removeRecords(context.person);
      await context.person.remove();
    },
    targetAuth: ({ kind }) => (kind === 'local' ? { bearer: () => person.getToken() } : undefined) // Never in Production
  });
}

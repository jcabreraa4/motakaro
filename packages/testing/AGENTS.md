# Packages > Testing

What the evals of the agents and the E2E of the apps share. The evals check how an agent behaves with the real model, and the E2E check an app in a real browser. The tests of functions stay in each package, with Vitest.

## Structure

- `src/utils/test-person.ts` creates a real person in the Clerk of development, with a session like the one of a browser, and `test-records.ts` the records they use.
- `src/evals` has the evals that both agents pass. Each agent exports them in its `evals`, next to its own.
- `src/e2e` has the steps that both apps pass. Each app uses them in its `e2e`, next to its own.

## Running

- `bun run eval` and `bun run e2e` in the root, or in one agent or app with a name to run only one, like `bun run e2e tasks`.
- They are run by hand and never in CI, since they need the keys of development. The evals, when the model, the instructions or the tools of an agent change. The E2E, before a large change goes to production.
- E2E use the apps that are already running in their ports, or start them. The first time on a machine they need `bunx playwright install chromium`.
- The model does not always answer the same, so a new eval passes three times with `--repeat 3` before it stays.

## Patterns

- Few and about what matters: what an agent must never do, and the paths that break without an error. What a test of Vitest can check goes there.
- An eval checks what happened, with the tools and the records, and never the exact words of the answer.
- A page is read like a person does, by roles and texts, and waits for what is seen instead of for a time.
- Everything they create has a name from `createName`, which is how it is found and removed at the end, also after a broken run.
- The people of `clients` belong to the organization "Motakaro Tests", which stays in the Clerk of development.
- Nothing is published, sent or bought: what has a cost or reaches people outside is only checked until its approval.

# Packages > Backend

> Convex instance.
> V8 as runtime.
> Bun as package manager.
> Deployed on Convex.

## Rules

- `browse` arrives in parts, with its search, filters and order, for the tables and grids. It always uses `getPage` from `pages.ts`.
- `list` is short and complete, for the other parts of the apps, like the next meetings or the open tasks.
- `adminQuery`, `adminMutation` and `adminAction` already check that an admin calls, and `clientQuery`, `clientMutation` and `clientAction` do the same with clients. The first two of the clients also give their `organization`.
- `sharedQuery`, `sharedMutation` and `sharedAction` are for what both apps do alike, like the CRM. In the first two `ctx.organization` is the one of the client and empty for admins, and records are read with `getSharedRecord` and `verifySharedRecord`.
- Functions of the clients app start with `client`, and the ones only for the server with `internal`.
- Records are read with `records.ts`, where `get` returns null and `verify` fails. The ones of clients check their organization and if they are visible.
- Short processes with AI go in `workflows.ts`, one action each, and combine the steps of `steps.ts`, like reading a page or asking the model for some fields. What a person sees at once is returned, and what takes longer is saved in its record with a status, like `people.enrich`. When the next step is not known before, it is work for the agents.
- Fields that come from other fields, like the words of the search, are declared in `derived.ts` and update by themselves.
- Mutations always come from `functions.ts`. From anywhere else they would leave those fields behind, so ESLint does not allow it.
- A plain `query` is only for what the functions above do not cover, like the public pages of the landing, and checks the access by itself. If it is open to visitors or clients, add it to the list in `authorization.test.ts`.

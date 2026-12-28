# Packages > Backend

> Convex instance.
> V8 as runtime.
> Bun as package manager.
> Deployed on Convex.

## Rules

- `browse` arrives in parts, with its search, filters and order, for the tables and grids. It always uses `getPage` from `pages.ts`.
- `list` is short and complete, for the other parts of the apps, like the next meetings or the open tasks.
- `client` functions only see the organization of the client, `internal` functions are only for the server.
- Fields that come from other fields, like the words of the search, are declared in `derived.ts` and update by themselves.
- Mutations always come from `functions.ts`, it is what keeps those fields up to date.

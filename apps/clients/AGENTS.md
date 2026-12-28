# Apps > Clients

The app of the organizations, where their people follow and share the work with Motakaro.

## Structure

- `app/(private)` has one folder per section. The organization comes from the session, so it is never in the address.
- `components` has one folder per section, with the same names as in `apps/admins`.
- `server` has what runs before the page, and always checks the session.

## Patterns

- Lists load in the browser with `usePages`. Records are preloaded in the server with `runConvex` and `preloadQuery`, and drawn with `RecordPage`.
- Queries are the ones that start with `client`, or the shared ones. They only return what the organization can see.
- A new section goes in `sidebar-links.tsx`, in `agents-records.ts` and in the agent, so the chat can show and open its records.
- What the admins app also shows goes in the package of its topic, and here only what changes, like the menu.

<!-- NEXTJS AGENT RULES START -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

<!-- NEXTJS AGENT RULES END -->

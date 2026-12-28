# Apps > Admins

The app of the Motakaro team, where it works on its own records and on the ones of every organization.

## Structure

- `app/(private)/[slug]` has the sections that exist in Motakaro and in each organization, and `app/(private)/motakaro` the ones that only the agency has.
- `useLocation` gives the `base` of the links, and `useOrganizations` the `organizationId` of the queries, empty in Motakaro.
- `components` has one folder per section, where the page of a record ends in `-page.tsx`.
- `server` has what runs before the page, and always checks the session.

## Patterns

- Lists load in the browser with `usePages`. Records are preloaded in the server with `runConvex` and `preloadQuery`, and drawn with `RecordPage`.
- A new section goes in `sidebar-links.tsx`, in `use-agents-records.ts` and in the agent, so the chat can show and open its records.
- What the clients app also shows goes in the package of its topic, and here only what changes, like the menu or the note.

<!-- NEXTJS AGENT RULES START -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

<!-- NEXTJS AGENT RULES END -->

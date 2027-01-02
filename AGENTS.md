# Motakaro

The platform of a B2B agency. `admins` is for its team, `clients` for the organizations that work with it and `landing` for visitors. `eve-admins` and `eve-clients` are the agents of the first two apps. All of them share one Convex backend.

This file has what applies everywhere. Each app and package adds only its own rules in its `AGENTS.md`, and `CLAUDE.md` only imports it.

## Principles

- **Simple first.** The code that anyone understands at first sight wins, even when it takes more lines.
- **Abstractions are earned.** One is worth it when it removes real repetition, reads well and fails in the typecheck when it is used wrong. Otherwise use the native way of the library.
- **One way for each thing.** Before a new section, read an equivalent one, like Documents or Todolist, and copy its structure. When a pattern changes, change it everywhere at once.
- **Twin apps.** `admins` and `clients` look and work alike, and so do their agents. What is improved in one is improved in the other, unless only the agency needs it.
- **What exists stays.** Removing something that people see or use needs an explicit yes.
- **Few tools, used deeply.** A new service or dependency needs an explicit yes, and a reason why the ones we have are not enough.

## Concepts

- **Admin**: Person of the Motakaro team.
- **Client**: Person of an organization, always "Client" in the interface. All the people of an organization can do the same, except the billing.
- **Prospect**: Person of the CRM who is not a client yet, always "Prospect" in the interface. In the code they are `people`.
- **Organization**: Company that works with the agency. Its records have its `organizationId`, and the ones without it belong to Motakaro itself.
- **Record**: Row of any section, such as a task, a document or a meeting.

## Structure

- `apps` have the pages and what only one app needs. What both apps use goes in a package of its topic, like `packages/meetings`.
- Pieces without a topic go in `packages/ui`, and the ones that need Convex, Clerk or Sentry in `packages/layout`.
- A package never depends on an app, and `ui` and `layout` never depend on a topic. `bun run boundaries` checks it, with the packages that these two can use in their `turbo.json`.
- Apps and packages have the same folders: `components`, `hooks` and `utils`.
- A new package also goes in `transpilePackages` and `tsconfig.json` of its apps, and in the sources of `packages/ui/src/styles/globals.css`.

## Code

- Files are named by section and action: `tasks-table.tsx`, `tasks-update.tsx`, `tasks-remove.tsx`.
- Handlers start with `handle` and props that are called back with `on`. Booleans start with `is`, `has` or `can`, also the functions that return one. Only two kinds keep their name: the ones that shadcn, Next or HTML also have, like `open`, `loading`, `disabled` or `fill`, and the fields of the records, like `starred`.
- Comments have two or three words and go straight to the point. The important words are in Title Case, and the connecting ones stay in lowercase and do not count, `// Shared by Admins`. They name the steps of a function, `// Verify Task`, or say what is not obvious, `// Copy Before Removing`. The code copied from shadcn, pdfcn or Magic UI keeps its own.
- Development is also opened over HTTP from other devices, where the browser APIs that need HTTPS do not exist, like `crypto.randomUUID`.

## Interface

- shadcn components first, with few classes. Each piece has one component:

| Piece             | Component                                                         |
| ----------------- | ----------------------------------------------------------------- |
| Page of a list    | `ListSection` with `usePages`                                     |
| Table or grid     | `DataTable` or `DataGrid`                                         |
| Page of a record  | `RecordPage`, and `RecordSection` when it has details             |
| Field of a record | `DetailField` or `DetailSelect` when it is edited, or `DetailRow` |
| Note              | `RecordNote` in the page and `NoteField` in the sheet             |
| Empty list        | `EmptyText`                                                       |
| Create and update | `RecordSheet` with `MainFields`, `TextField`, `SelectField`, ...  |
| Delete            | `RemoveDialog`                                                    |
| Other actions     | `ActionDialog`, like publishing, cancelling or booking            |
| Expanded media    | `MediaDialog`                                                     |
| Video or audio    | `VideoPlayer` or `AudioPlayer`, never the ones of the browser     |
| Menu of a row     | `ActionsMenu` with `ActionsItem`, `ActionsStar` and `ActionsOpen` |
| Several rows      | `renderSelection` with `SelectionRemove` and `SelectionStatus`    |
| Status            | `StatusBadge`                                                     |
| Tooltip           | `TextTooltip` with one word, never `title`                        |

- Sheets only have fields to edit, in up to two groups with a separator between them: the main ones, which are name, note and starred, and the ones that only that record has. In `admins` the ones about the clients have their own view with `ClientsFields`, always complete: note, starred and visible. On mobile they take the whole width, without the starred of the team, which is also in the menu of the row, and with only the main fields of the second group, marked with `isMain` when there are many, since the rest are edited in the page of the record. Name and surname share a line. Changed fields have a red border.
- The page of a record has its data on the left, always with the name first and the creation date last, then its actions, and on the right the note first, without a title, and its lists below.
- What opens somewhere, like an email or a LinkedIn, has its `link` with `getFieldLink`, so it opens from the page.
- Tables never scroll sideways. Each column that is not the name, the status or the actions appears when the table, not the screen, is wide enough, like `hidden @2xl:table-cell`, and long texts are cut with `truncate`.
- Tables whose records can be deleted from their menu also let several be selected, except on mobile.
- Creating and editing a record is a sheet, and one action on a record that exists is a dialog. Dialogs have three kinds: the default one, for deleting and other simple actions, the medium one with `isMedium`, for what needs space, like booking a call, with the size of the dialogs of Clerk, and `MediaDialog` for images and videos. `ActionDialog` has a title, one sentence, its fields and one button as wide as the dialog with the text of the title. The ones with their own steps, like uploading files, use the `Dialog` of shadcn with the default size.
- Toolbars are only for what is edited or viewed as a file. Other records use `RecordSection`.
- The interface is black, white and grey. The blue of Motakaro is an accent for what is active, unread or public, always with its classes, like `text-motakaro`.
- Statuses go from white to black as they advance: `outline`, `secondary`, `motakaro`, `green` and `default`. Red is for leaving the process for the worse, like cancelled or lost.
- Charts use the same greys, with the main series in `--primary`, and what has no data yet says "No Data".

## Texts

- One name per concept, the same in the code, the interface and the agents.
- Placeholders have four kinds: "Untitled Document" for the name of a record, "Add Phone" for what is edited in the page, "Write a message..." for long texts, and an example for the rest, with `https://example.com` for links.
- An empty list says "There are no invoices." with `EmptyText`. Buttons never have a text below to explain them, it goes in the description of their dialog.
- Toasts have about three words and end with a period: "Document updated successfully." They only inform, and the ones that lead somewhere have a button, like "Open", which is the only part that is pressed. Unexpected errors go through `showError`.
- The reasons of other services, like a balance or a key, are only for admins. Clients and visitors see "Something went wrong.", so they never go in a `ConvexError` or in the error of a tool that they can reach.

## Environment Variables

- Each one is declared in the `env.ts` and the `.env.example` of its app, and in `turbo.json` when an agent reads it.
- `.env.local` has the same variables as `.env.example`, in the same order and with the ones of Vercel at the end. An empty one uses its default.
- Each place has its own keys, different in development and production.
- Production needs them before the push, since a missing one stops the deploy.

## Before a Commit

- `bun run format`, `bun run lint`, `bun run boundaries`, `bun run typecheck` and `bun run test`.
- Before pushing, also `bunx tsc --noEmit` in the three Next apps. A push to `main` goes to production when the tests pass.
- `bun run eval` when the model, the instructions or the tools of an agent change, and `bun run e2e` before a large change. Both are run by hand, see `packages/testing`.

<!-- AGENT SKILLS START -->

## Agent Skills

This project has agent skills installed in `.agents/skills/`. Check them before implementing any changes.

<!-- AGENT SKILLS END -->

# Conventions

How the code of this repo is written. Before a new section, read one that already exists, like Documents or Todolist, and copy its structure.

## Structure

- `apps` have the pages and what only one app needs. What both apps use goes in a package of its topic, like `packages/meetings`.
- Pieces without a topic go in `packages/ui/src/components/custom`, and the ones that need Convex, Clerk or Sentry in `packages/layout`.
- A package never depends on an app, and `ui` and `layout` never depend on a topic.
- A new package also goes in `transpilePackages` and `tsconfig.json` of its apps, and in the sources of `packages/ui/src/styles/globals.css`.
- The rules of the backend are in `packages/backend/README.md`.

## Code

- Short and simple first. Equivalent pages have the same structure.
- Files are named by section and action: `tasks-table.tsx`, `tasks-update.tsx`, `tasks-remove.tsx`.
- Comments are short and in Title Case, `// Undefined Fields Are Not Sent by Convex`. They name the steps of a function, `// Verify Task`, and say why when it is not obvious.
- Handlers start with `handle`, booleans with `is`, `has` or `can`, and props that are called back with `on`.
- Convex functions are one lowercase verb: `browse`, `list`, `get`, `create`, `remove`, `update`.

## Interface

- shadcn components first, with few classes.
- The texts of the landing use `Heading1`, `Heading2`, `Heading3` and `Paragraph`, without their own sizes or weights. A new kind of text gets its own component in `app-heading.tsx`.
- Each piece has one component:

| Piece             | Component                                                         |
| ----------------- | ----------------------------------------------------------------- |
| Page of a list    | `ListSection` with `usePages`                                     |
| Table or grid     | `DataTable` or `DataGrid`                                         |
| Page of a record  | `RecordPage`, and `RecordSection` when it has details             |
| Create and update | `RecordSheet` with `TextField` and `SwitchField`                  |
| Delete            | `RemoveDialog`                                                    |
| Menu of a row     | `ActionsMenu` with `ActionsItem`, `ActionsStar` and `ActionsOpen` |

- Sheets go name, note, starred, a separator and the fields that only that record has. Starred is hidden on mobile, and the note too when there are many fields.
- Changed fields have a red border.
- Toolbars are only for what is edited or viewed as a file. Other records use `RecordSection`.
- Tooltips use `TextTooltip`, never `title`, with one word.

## Texts

- One name per concept. People of the organizations are always "Clients".
- Records without a name are "Untitled Document", other placeholders are examples.
- Toasts have about three words and end with a period: "Document updated successfully." Unexpected errors go through `showError`.

## Before a Commit

- `bun run format`, `bun run lint`, `bun run typecheck` and `bun run test`.
- Before pushing, also `bunx tsc --noEmit` in the three Next apps. A push to `main` goes to production when the tests pass.

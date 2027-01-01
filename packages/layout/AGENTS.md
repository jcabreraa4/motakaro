# Packages > Layout

The pieces of the pages that `admins` and `clients` share, for the ones that need Convex, Clerk or Sentry.

## Structure

- `src/components` has the page of a list, the page of a record, its sheet and its dialogs.
- `src/hooks` has what every page needs, like the lists in parts, the filters in the address or the workflows with AI.

## Patterns

- `SearchDialog` searches in the whole app, with one `SearchResults` for each section that has its own page. A new section goes in the `sidebar-search.tsx` of its apps.
- A section gives its texts, its icon and its fields, and the piece does the rest: loading, empty, not found, errors and toasts.
- A change here changes every section of both apps, which is the way to change all of them at once.
- What only one section needs stays in the section, passed as children or as a prop.
- `RecordSection` has a place for each thing of a record, so no section decides its own order. It uses `packages/tiptap` for the note, which is the only package of texts that `layout` can use.

# Packages > Records

The tools of the agents to work with the records of the app.

## Structure

- `src/workspace.ts` says what a section is, such as meetings or tasks, and what an agent gives to the tools.
- `src/tools` has the same tools for every section.
- `src/sections` has the sections that are the same in both agents. The others are in the `agent/lib/records` of each app.
- `src/utils` has the dates in the time zone of the person, the fields of the inputs and the permission.

## Patterns

- A new section is a `defineSection`, and needs no new tool.
- `toRow` returns only what the agent needs to choose a record, with names instead of ids. Long texts go in `read`.
- Changing and deleting accept several records in one call, with one approval, and say which ones failed. `insert` is for the sections that can create a whole list at once. What `toPrompt` explains is done one by one.
- `isSensitive` says when a change needs the approval of the person, like when it reaches someone else.
- The schema of each input explains itself with `describe`, since the agent reads nothing else before using it.

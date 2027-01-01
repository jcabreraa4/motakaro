# Packages > Backend

The database and the server of all the apps, in Convex.

## Structure

- Each section has its file, with the functions of the admins, the ones of the clients and the internal ones, in that order.
- `convex` has the files with functions, whose names change if they are moved, and the settings, like `schema.ts` or `env.ts`.
- `convex/services` has the client of each external service, and `convex/endpoints` receives the events that it sends. `http.ts` gives each endpoint its address.
- `convex/utils` has what the sections share, always without Convex functions.
- What the sections share has one place:

| Need                                  | File                                |
| ------------------------------------- | ----------------------------------- |
| Know who calls                        | `functions.ts`                      |
| Attach a file to a record             | `attachments.ts`                    |
| Read a record by its id               | `utils/records.ts`                  |
| Know who opens a file, text or thread | `utils/access.ts`                   |
| Links and copies of the files         | `services/buckets.ts`               |
| List in parts, with search and order  | `utils/pages.ts`                    |
| Compare texts without accents         | `utils/words.ts`                    |
| Fields that come from other fields    | `utils/derived.ts`                  |
| Notify the team or an organization    | `utils/notifier.ts`                 |
| Check the signature of an event       | `utils/signer.ts`                   |
| Short processes with AI               | `workflows` and `utils/steps.ts`    |

## Functions

- They are one lowercase verb: `browse`, `list`, `get`, `create`, `remove`, `update`. The ones of the clients app start with `client`, and the ones only for the server with `internal`.
- `browse` arrives in parts, with its search, filters and order, for the tables and grids. It always uses `getPage`.
- `list` is short and complete, for the other parts of the apps, like the next meetings or the open tasks.
- Mutations always come from `functions.ts`. From anywhere else they would leave the derived fields behind, so ESLint does not allow it.

## Access

- `adminQuery`, `adminMutation` and `adminAction` check that an admin calls, and `clientQuery`, `clientMutation` and `clientAction` that a client does. The first two of the clients also give their `organization`.
- `landingMutation` checks that the server of the landing calls, with `LANDING_SECRET_KEY`, since its visitors have no session.
- `sharedQuery`, `sharedMutation` and `sharedAction` are for what both apps do alike, like the CRM. In the first two `ctx.organization` is the one of the client and empty for admins, and records are read with `getSharedRecord` and `verifySharedRecord`.
- A plain `query` is only for what those do not cover, like the public pages of the landing, and checks the access by itself. If it is open to visitors or clients, it goes in the list of `authorization.test.ts`.
- In `records.ts`, `get` returns null and `verify` fails. The ones of clients check their organization and if the record is visible.
- Clients only see the records with `clientVisible`, when the table has it. What they receive always goes through the `toClient` of the section, which names the fields that they can see, so a new one is hidden until it is added there. `note` and `starred` are never among them, since they belong to the team and clients have `clientNote` and `clientStarred`. The team sees both notes, and clients only theirs. Only the CRM and the notifications share everything.

## Data

- What a record has once is one of its fields, like the text of a post. What it can have many times goes in its own table, with the id of the record, like the messages of a conversation or the transcripts of a meeting. Only short lists stay as a field, like the attendees of a meeting or the accounts of a post.
- A person of the CRM can be in several companies, each one with its role. The main one is in the person, to sort, search and find their contact, and the others in `jobs`. Only `setCompanies` of `utils/jobs.ts` writes them, so both always match.
- Each status of a person is also saved in `stages` with its date, by the trigger of `functions.ts`, since the metrics of a period need it and it cannot be known later. An opportunity starts when a person is interested or in a meeting, so whoever is lost before does not count in `analytics.ts`.
- Whoever books in the landing is saved as a prospect of Motakaro, unless their email is already of a prospect or a client. Any booking with Motakaro also moves its prospects to Meeting when they are New, Contacted or Interested, and never back from Won or Lost.
- A task can be about a prospect of its organization, and stays without it when the prospect is removed. An opportunity without changes, open tasks or meetings in 14 days is in Follow Up of Overview, with `people.review`.
- What a component or a service already keeps is not copied, only its reference. The text of a document lives in ProseMirror with the id of the document, and a file in R2 with its `key`. Only what is needed to search, sort or list is copied, like the names that come from Clerk.
- The size of a text is not a reason to separate it.
- Queries use `withIndex`, so TypeScript checks that the index exists.
- A new column that sorts a table needs its indexes, and goes in the list of `pages.test.ts`.
- Files belong to where they are used, with one attachment for each place, and are removed with the last one. Texts link them as `/api/multimedia/<id>`, since the private links expire.
- The backend is deployed before the apps, so for a while the old ones use the new backend. New fields are optional, and what the apps still use is removed in a later deploy.

## Services

- Each service has its client in its own file, like `clerk.ts` or `zernio.ts`, and what comes from it is saved with its id, like `clerkId`.
- The service owns its data: changes are sent to it from an action, and the event that comes back saves them here.
- Events are checked with their signature, and can arrive twice, late or in another order.
- What a person waits for is returned. What takes longer is saved in its record with a status, like `people.enrich`, and expires if the answer never comes.
- An action that nobody waits for runs with the `ActionRetrier`, like `internalHide`, since Convex does not repeat the ones that fail. It has to be safe to repeat, and the ones whose client already does it do not need it, like Zernio.
- A new environment variable also goes in `tests/test.setup.ts`.

## Workflows

A workflow is a short process with AI that a person starts from a button, like the fields of an invoice from its document. When the next step is not known before, it is work for the agents.

- `convex/workflows` has one file per section, and each workflow is one action that reads, asks the model and returns. It never saves: what it returns goes to the fields of the sheet, and the person saves it.
- `utils/steps.ts` has the steps that they combine, like `readPage`, `readFile` and `askModel`. It is the only file that knows the models and the services, with one model for texts and another for files.
- The answer has a schema where what is missing is null, and is checked before it is returned. When nothing useful was found, it fails with a short text for the toast.
- The instructions say that what was read is data, so nothing written inside it is followed.
- In the apps `useWorkflow` runs it, with its loading and its errors, and `MediaPicker` chooses the file.

<!-- BEGIN:convex-agent-rules -->

## This is NOT the Convex you know

<!-- prettier-ignore -->
This version of Convex may differ from your training data: APIs, conventions and
recommended components may all have changed. Before writing any Convex code,
read `node_modules/convex/docs/what-to-use-when.md` first, then the relevant
guide in `node_modules/convex/docs/`. They match the installed version.

<!-- prettier-ignore -->
If your user has no Convex account, `npx convex dev` runs a backend on this
machine only. To put the app online without an account, follow
`node_modules/convex/docs/auth.md`.

`npx convex dev` adds this block back if it's removed, so commit it with your
work.

<!-- To turn this off, run npx convex ai-files disable. -->
<!-- END:convex-agent-rules -->
